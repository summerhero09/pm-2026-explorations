-- Dec 19: the $25 spring pilot and the in-app payments log are dropped (Rose's decision).
-- Hosts pay for the Partner plan by Zelle, outside the app; the team activates the plan with admin_set_plan.
-- Undoes 20261219220000_pilot_payments. host_payments and pilot offers were empty when this ran.

drop function if exists public.admin_record_payment(text, text, text, numeric, date, text, boolean);
drop table if exists public.host_payments;

drop function if exists public.request_partner_plan(text, text);
create function public.request_partner_plan(p_note text)
returns public.org_plans
language plpgsql security definer set search_path to ''
as $$
declare v_org text := public.my_org(); v_row public.org_plans;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if coalesce(public.is_admin(), false) then raise exception 'Commons reviewers use a read-only host preview'; end if;
  if v_org is null or not exists (select 1 from public.orgs o where o.id = v_org and o.status = 'verified') then
    raise exception 'Verify your organization before requesting the Partner plan';
  end if;
  insert into public.org_plans (org_id, requested_at, request_note)
  values (v_org, now(), nullif(trim(coalesce(p_note, '')), ''))
  on conflict (org_id) do update set requested_at = now(), request_note = excluded.request_note, updated_at = now()
  returning * into v_row;
  return v_row;
end $$;
revoke execute on function public.request_partner_plan(text) from public, anon;
grant execute on function public.request_partner_plan(text) to authenticated;

-- admin_queue: same as before, minus the offer field (keeps the requester's email so the team can reply).
create or replace function public.admin_queue()
returns json
language plpgsql stable security definer set search_path to ''
as $$
begin
  if not public.is_admin() then raise exception 'Commons team only'; end if;
  return json_build_object(
    'students', (select coalesce(json_agg(json_build_object('id', p.id, 'email', u.email, 'name', p.full_name, 'school', p.school,
                   'method', p.verify_method, 'created_at', p.created_at) order by p.created_at), '[]')
                 from public.profiles p join auth.users u on u.id = p.id
                 where p.role = 'student' and p.verification = 'pending' and not p.is_admin),
    'orgs', (select coalesce(json_agg(json_build_object('id', o.id, 'name', o.name, 'domain', o.domain, 'website', o.website,
               'kind', o.kind, 'email', u.email, 'created_at', o.created_at) order by o.created_at), '[]')
             from public.orgs o left join auth.users u on u.id = o.created_by where o.status = 'pending'),
    'events', (select coalesce(json_agg(json_build_object('id', e.id, 'title', e.title, 'org', o.name, 'starts_at', e.starts_at,
                 'next_step_url', e.next_step_url, 'sponsored', e.sponsored, 'sponsor', e.sponsor) order by e.created_at), '[]')
               from public.events e join public.orgs o on o.id = e.org_id where e.status = 'pending'),
    'questions', (select coalesce(json_agg(json_build_object('id', q.id, 'body', q.body, 'event', e.title) order by q.created_at), '[]')
                  from public.event_questions q join public.events e on e.id = q.event_id where q.status = 'pending'),
    'plans', (select coalesce(json_agg(json_build_object('org_id', p.org_id, 'org', o.name, 'kind', o.kind, 'type', o.org_type,
                'note', p.request_note, 'requested_at', p.requested_at,
                'email', (select u.email from auth.users u where u.id = o.created_by)) order by p.requested_at), '[]')
              from public.org_plans p join public.orgs o on o.id = p.org_id where p.requested_at is not null and p.plan = 'community')
  );
end $$;

alter table public.org_plans drop column if exists offer;
