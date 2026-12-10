-- Verified hosts can refer other hosts; each suggestion records who referred it.
alter table public.host_suggestions
  add column referrer_role text not null default 'student' check (referrer_role in ('student','host')),
  add column referrer_org text references public.orgs(id) on delete set null;
comment on column public.host_suggestions.referrer_role is 'student = suggested by a student (never named in the invite); host = referred by a verified host org (named in the invite).';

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
