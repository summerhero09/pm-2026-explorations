-- Commons reviewers keep their moderation permissions and use a read-only host preview.
alter policy events_host_insert on public.events
  with check (
    not (select public.is_admin())
    and status = 'pending'
    and org_id = (select public.my_org())
    and exists (select 1 from public.orgs o where o.id = events.org_id and o.status = 'verified')
    and created_by = (select auth.uid())
    and going = 0 and views = 0 and demo = false
    and next_step_url is not null and next_step_title is not null
  );

alter policy questions_insert_own on public.event_questions
  with check (
    not (select public.is_admin())
    and user_id = (select auth.uid())
    and status = 'pending'
    and exists (select 1 from public.events e where e.id = event_id and e.status = 'published')
  );

create or replace function public.apply_org(p_name text, p_domain text, p_website text, p_kind text, p_type text)
 returns public.orgs
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  v_email_domain text := split_part(lower(coalesce(auth.jwt()->>'email', '')), '@', 2);
  v_domain text := lower(trim(both from regexp_replace(coalesce(p_domain, ''), '^(https?://)?(www\.)?', '')));
  v_org public.orgs;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if public.is_admin() then
    raise exception 'Commons reviewers use a read-only host preview';
  end if;
  if coalesce((select role from public.profiles where id = auth.uid()), 'student') <> 'host' then
    raise exception 'Student accounts can''t host. Create a separate host account with your work email.';
  end if;
  if (select org_id from public.profiles where id = auth.uid()) is not null then
    raise exception 'Your account already belongs to an organization';
  end if;
  if length(trim(coalesce(p_name, ''))) < 2 then raise exception 'Add your organization name'; end if;
  if v_domain = '' or not (v_email_domain = v_domain or v_email_domain like '%.' || v_domain) then
    raise exception 'Sign in with a work email on % to verify this organization', coalesce(nullif(v_domain, ''), 'your organization''s domain');
  end if;
  insert into public.orgs (name, kind, org_type, website, domain, status, created_by, verify_note, blurb)
  values (trim(p_name), nullif(p_kind, ''), nullif(p_type, ''), nullif(p_website, ''), v_domain, 'pending', auth.uid(),
          'Work email on ' || v_domain || ' · organization reviewed by Commons', '')
  returning * into v_org;
  update public.profiles set org_id = v_org.id where id = auth.uid();
  return v_org;
end $function$;

create or replace function public.suggest_host(p_org text, p_name text, p_email text, p_website text, p_note text)
returns table (id uuid, status text)
language plpgsql security definer set search_path to ''
as $$
declare
  v_email text := lower(trim(coalesce(p_email, '')));
  v_status text := 'queued';
  v_id uuid;
begin
  if auth.uid() is null then raise exception 'Sign in to suggest a host'; end if;
  if public.is_admin() then
    raise exception 'Commons reviewers cannot submit host suggestions';
  end if;
  if coalesce((select p.role from public.profiles p where p.id = auth.uid()), '') <> 'student' then
    raise exception 'Only student accounts can suggest hosts';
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
  insert into public.host_suggestions (suggested_by, org_name, contact_name, contact_email, website, note, status)
  values (auth.uid(), trim(p_org), nullif(trim(coalesce(p_name, '')), ''), v_email,
          nullif(trim(coalesce(p_website, '')), ''), nullif(trim(coalesce(p_note, '')), ''), v_status)
  returning host_suggestions.id into v_id;
  return query select v_id, v_status;
end $$;
revoke execute on function public.suggest_host(text, text, text, text, text) from public, anon;
grant execute on function public.suggest_host(text, text, text, text, text) to authenticated;
