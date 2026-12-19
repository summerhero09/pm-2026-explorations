alter table public.host_suggestions drop constraint host_suggestions_status_check;
alter table public.host_suggestions add constraint host_suggestions_status_check
  check (status in ('queued', 'sending', 'emailed', 'duplicate', 'skipped', 'failed', 'withdrawn'));
alter table public.host_suggestions add column reviewer_send_only boolean not null default false;

-- Manual claim details are visible only to reviewers.
create table public.host_suggestion_manual_claims (
  suggestion_id uuid primary key references public.host_suggestions(id) on delete cascade,
  claim_id uuid not null default gen_random_uuid(),
  claimed_by uuid references auth.users(id) on delete set null,
  reviewer_name text not null,
  claimed_at timestamptz not null default now()
);
alter table public.host_suggestion_manual_claims enable row level security;
create policy host_suggestion_manual_claims_review on public.host_suggestion_manual_claims
  for select to authenticated using ((select public.is_admin()));
revoke all on public.host_suggestion_manual_claims from public, anon, authenticated;
grant select on public.host_suggestion_manual_claims to authenticated;

-- All browser writes go through the status transitions below.
drop policy host_suggestions_admin_update on public.host_suggestions;
revoke update on public.host_suggestions from public, anon, authenticated;
revoke update (status, emailed_at, error) on public.host_suggestions from public, anon, authenticated;

create function public.host_invite_conflicts(p_email text, p_except uuid)
returns boolean
language sql stable set search_path = ''
as $$
  select exists (
    select 1 from public.host_suggestions h
    where lower(h.contact_email) = p_email
      and h.id is distinct from p_except
      and (h.status in ('queued', 'sending', 'emailed') or h.emailed_at is not null)
  )
$$;
revoke all on function public.host_invite_conflicts(text, uuid) from public, anon, authenticated;

create function public.manage_host_suggestion(p_id uuid, p_action text, p_claim_id uuid default null)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_user uuid := auth.uid();
  v_email text;
  v_status text;
  v_suggestion public.host_suggestions%rowtype;
begin
  if p_action is null or p_action not in ('withdraw', 'reopen', 'skip', 'claim', 'emailed', 'release') then
    raise exception 'Unknown suggestion action';
  end if;
  if p_action = 'withdraw' then
    if v_user is null or public.is_admin() or not exists (
      select 1 from public.profiles p where p.id = v_user and p.role = 'student'
    ) then
      raise exception 'Only students can withdraw their own suggestions';
    end if;
  elsif v_user is null or not public.is_admin() then
    raise exception 'Only Commons reviewers can manage the invite queue';
  end if;

  select lower(h.contact_email) into v_email from public.host_suggestions h
    where h.id = p_id and (p_action <> 'withdraw' or (h.suggested_by = v_user and h.referrer_role = 'student'));
  if not found then raise exception 'Suggestion not found'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_email, 19019));

  select * into v_suggestion from public.host_suggestions h where h.id = p_id for update;
  if not found then raise exception 'Suggestion not found'; end if;

  if p_action in ('withdraw', 'skip', 'claim') then
    if v_suggestion.status not in ('queued', 'failed') or v_suggestion.emailed_at is not null then
      raise exception 'This suggestion is no longer waiting to be sent. Refresh the list for its current status.';
    end if;
    if p_action = 'claim' then
      if public.host_invite_conflicts(v_email, p_id) then
        raise exception 'An active suggestion or prior invite already covers this contact.';
      end if;
      insert into public.host_suggestion_manual_claims (suggestion_id, claimed_by, reviewer_name)
      select p_id, v_user, coalesce(nullif(btrim(p.full_name), ''), auth.jwt()->>'email', 'Commons reviewer')
      from public.profiles p where p.id = v_user;
    end if;
    v_status := case p_action when 'withdraw' then 'withdrawn' when 'skip' then 'skipped' else 'sending' end;
  elsif p_action = 'reopen' then
    if v_suggestion.status <> 'skipped' then
      raise exception 'Only skipped suggestions can be reopened.';
    end if;
    if v_suggestion.emailed_at is not null or public.host_invite_conflicts(v_email, p_id) then
      raise exception 'An active suggestion or prior invite already covers this contact.';
    end if;
    v_status := 'queued';
  else
    if v_suggestion.status <> 'sending' then raise exception 'This claim is no longer active.'; end if;
    delete from public.host_suggestion_manual_claims where suggestion_id = p_id and claim_id = p_claim_id;
    if not found then raise exception 'This claim is no longer active.'; end if;
    v_status := case when p_action = 'emailed' then 'emailed' else 'queued' end;
  end if;

  update public.host_suggestions
    set status = v_status, error = null,
        reviewer_send_only = reviewer_send_only or p_action in ('reopen', 'release'),
        emailed_at = case when v_status = 'emailed' then now() else emailed_at end
    where id = p_id;
  return v_status;
end;
$$;
revoke all on function public.manage_host_suggestion(uuid, text, uuid) from public, anon, authenticated;
grant execute on function public.manage_host_suggestion(uuid, text, uuid) to authenticated;

-- The Edge Function authenticates the caller before passing their user ID.
create function public.claim_automatic_host_invite(p_id uuid, p_actor uuid)
returns text
language plpgsql security definer set search_path = ''
as $$
declare
  v_email text;
  v_suggestion public.host_suggestions%rowtype;
  v_admin boolean := coalesce((select p.is_admin from public.profiles p where p.id = p_actor), false);
begin
  select lower(h.contact_email) into v_email from public.host_suggestions h where h.id = p_id;
  if not found then return 'already_handled'; end if;
  perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(v_email, 19019));
  select * into v_suggestion from public.host_suggestions h where h.id = p_id for update;
  if not found or (not v_admin and v_suggestion.suggested_by is distinct from p_actor) then
    return 'already_handled';
  end if;
  if v_suggestion.reviewer_send_only and not v_admin then return 'already_handled'; end if;
  if v_suggestion.status <> 'queued' and not (v_admin and v_suggestion.status = 'failed') then
    return 'already_handled';
  end if;
  if v_suggestion.emailed_at is not null or public.host_invite_conflicts(v_email, p_id) then
    update public.host_suggestions set status = 'duplicate', error = null where id = p_id;
    return 'duplicate';
  end if;
  update public.host_suggestions set status = 'sending', error = null where id = p_id;
  return 'claimed';
end;
$$;
revoke all on function public.claim_automatic_host_invite(uuid, uuid) from public, anon, authenticated;
grant execute on function public.claim_automatic_host_invite(uuid, uuid) to service_role;

create or replace function public.suggest_host(p_org text, p_name text, p_email text, p_website text, p_note text)
returns table (id uuid, status text)
language plpgsql security definer set search_path to ''
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_status text := 'queued';
  v_id uuid;
  v_role text;
  v_org text;
begin
  if auth.uid() is null then raise exception 'Sign in to suggest a host'; end if;
  if public.is_admin() then
    raise exception 'Commons reviewers cannot submit host suggestions';
  end if;
  select p.role, p.org_id into v_role, v_org from public.profiles p where p.id = auth.uid();
  if v_role = 'host' then
    if v_org is null or not exists (select 1 from public.orgs o where o.id = v_org and o.status = 'verified') then
      raise exception 'Your organization needs to be verified before you can refer other hosts';
    end if;
  elsif coalesce(v_role, '') <> 'student' then
    raise exception 'Only students and verified hosts can suggest hosts';
  else
    v_org := null;
  end if;
  if (select count(*) from public.host_suggestions h where h.suggested_by = auth.uid() and h.created_at > now() - interval '1 day') >= 5 then
    raise exception 'You can suggest up to 5 hosts a day. Thanks for helping!';
  end if;
  if char_length(trim(coalesce(p_org, ''))) < 2 then raise exception 'Add the organization''s name'; end if;
  if v_email !~* '^[^@[:space:]]+@[^@[:space:]]+\.[^@[:space:]]+$' then raise exception 'Add a valid email for the contact'; end if;
  if v_email = lower(coalesce(auth.jwt()->>'email', '')) then raise exception 'Suggest someone else''s contact email, not your own'; end if;
  if exists (select 1 from public.host_suggestions h where lower(h.contact_email) = v_email and h.status in ('queued','sending','emailed')) then
    v_status := 'duplicate';
  end if;
  insert into public.host_suggestions (suggested_by, org_name, contact_name, contact_email, website, note, status, referrer_role, referrer_org)
  values (auth.uid(), trim(p_org), nullif(trim(coalesce(p_name, '')), ''), v_email,
          nullif(trim(coalesce(p_website, '')), ''), nullif(trim(coalesce(p_note, '')), ''), v_status,
          case when v_role = 'host' then 'host' else 'student' end, v_org)
  returning host_suggestions.id into v_id;
  return query select v_id, v_status;
end $$;
revoke execute on function public.suggest_host(text, text, text, text, text) from public, anon;
grant execute on function public.suggest_host(text, text, text, text, text) to authenticated;
