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
