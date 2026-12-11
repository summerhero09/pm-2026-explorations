-- Partner plan (Roadmap Theme 3 · Project 3, Launch Plan: $2,000/yr per organization).
-- Per-event reach stays free. Partner adds a cross-event report: outreach effectiveness,
-- engagement trends, aggregate audience interests and unmet student needs.
-- Plan status is private (host's own org + Commons team), never a student-facing badge.
-- Student identity choices (first-gen, need, communities) are never used in the report,
-- and audience breakdowns are hidden below 5 students.

create table public.org_plans (
  org_id text primary key references public.orgs(id) on delete cascade,
  plan text not null default 'community' check (plan in ('community','partner')),
  requested_at timestamptz,
  request_note text check (char_length(request_note) <= 500),
  active_until date,
  updated_at timestamptz not null default now()
);
comment on table public.org_plans is 'Paid plan per organization. Readable only by the org''s hosts and the Commons team; changed only through request_partner_plan() and admin_set_plan().';
alter table public.org_plans enable row level security;
create policy org_plans_read on public.org_plans for select to authenticated
  using (org_id = (select public.my_org()) or (select public.is_admin()));
grant select on public.org_plans to authenticated;

-- Host asks for the Partner plan. Billing happens outside the app (invoice), so this only records the request.
create or replace function public.request_partner_plan(p_note text)
returns public.org_plans
language plpgsql security definer set search_path to ''
as $$
declare v_org text := public.my_org(); v_row public.org_plans;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if public.is_admin() then raise exception 'Commons reviewers use a read-only host preview'; end if;
  if v_org is null or not exists (select 1 from public.orgs o where o.id = v_org and o.status = 'verified') then
    raise exception 'Verify your organization before requesting the Partner plan';
  end if;
  insert into public.org_plans (org_id, requested_at, request_note)
  values (v_org, now(), nullif(trim(coalesce(p_note, '')), ''))
  on conflict (org_id) do update set requested_at = now(), request_note = excluded.request_note, updated_at = now()
  returning * into v_row;
  return v_row;
end $$;

-- Commons team activates (one year) or ends a plan.
create or replace function public.admin_set_plan(p_org text, p_plan text)
returns public.org_plans
language plpgsql security definer set search_path to ''
as $$
declare v_row public.org_plans;
begin
  if not public.is_admin() then raise exception 'Commons team only'; end if;
  if p_plan not in ('community','partner') then raise exception 'Unknown plan'; end if;
  insert into public.org_plans (org_id, plan, active_until, requested_at)
  values (p_org, p_plan, case when p_plan = 'partner' then current_date + 365 end, null)
  on conflict (org_id) do update set plan = excluded.plan, active_until = excluded.active_until,
    requested_at = null, updated_at = now()
  returning * into v_row;
  return v_row;
end $$;

-- The Partner report for one organization.
create or replace function public.partner_report(p_org text)
returns json
language plpgsql stable security definer set search_path to ''
as $$
declare
  k constant int := 5;           -- smallest audience we break down
  v_students int;
begin
  -- coalesce: for accounts without an org, my_org() is null and the comparison is null, which must mean "no".
  if not coalesce(public.is_admin() or (p_org = public.my_org() and exists (
      select 1 from public.org_plans p where p.org_id = p_org and p.plan = 'partner' and coalesce(p.active_until, current_date) >= current_date)), false) then
    raise exception 'The Partner report is part of the Partner plan';
  end if;

  select count(distinct r.user_id) into v_students
  from public.rsvps r join public.events e on e.id = r.event_id
  where e.org_id = p_org and e.status = 'published';

  return json_build_object(
    'generated_at', now(),
    'min_group', k,
    'summary', (
      select json_build_object(
        'events', count(*) filter (where e.status = 'published'),
        'upcoming', count(*) filter (where e.status = 'published' and e.starts_at >= now()),
        'rsvps', coalesce(sum(s.rsvps), 0),
        'students', v_students,
        'answered_heard', coalesce(sum(s.answered), 0),
        'new_to_host', coalesce(sum(s.fresh), 0),
        'next_step_clicks', coalesce(sum(s.clicks), 0),
        'questions', coalesce(sum(s.questions), 0),
        'repeat_students', (select count(*) from (
            select r.user_id from public.rsvps r join public.events e2 on e2.id = r.event_id
            where e2.org_id = p_org and e2.status = 'published' group by r.user_id having count(*) > 1) t))
      from public.events e
      left join lateral (
        select (select count(*) from public.rsvps r where r.event_id = e.id) rsvps,
               (select count(*) from public.rsvps r where r.event_id = e.id and r.heard_of_host is not null) answered,
               (select count(*) from public.rsvps r where r.event_id = e.id and r.heard_of_host = false) fresh,
               (select count(*) from public.next_step_clicks c where c.event_id = e.id) clicks,
               (select count(*) from public.event_questions q where q.event_id = e.id) questions) s on true
      where e.org_id = p_org and e.status = 'published'),
    'events', (
      select coalesce(json_agg(json_build_object(
        'id', e.id, 'title', e.title, 'starts_at', e.starts_at, 'type', e.event_type, 'topic', e.topic,
        'rsvps', (select count(*) from public.rsvps r where r.event_id = e.id),
        'answered_heard', (select count(*) from public.rsvps r where r.event_id = e.id and r.heard_of_host is not null),
        'new_to_host', (select count(*) from public.rsvps r where r.event_id = e.id and r.heard_of_host = false),
        'next_step_clicks', (select count(*) from public.next_step_clicks c where c.event_id = e.id),
        'questions', (select count(*) from public.event_questions q where q.event_id = e.id)
      ) order by e.starts_at), '[]')
      from public.events e where e.org_id = p_org and e.status = 'published'),
    'months', (
      select coalesce(json_agg(json_build_object('month', m, 'rsvps', n) order by m), '[]') from (
        select to_char(date_trunc('month', r.created_at), 'YYYY-MM') m, count(*) n
        from public.rsvps r join public.events e on e.id = r.event_id
        where e.org_id = p_org and e.status = 'published' and r.created_at >= date_trunc('month', now()) - interval '11 months'
        group by 1) t),
    -- Aggregate audience: application stage, state, topics and academic interests only.
    'audience', case when v_students < k then null else json_build_object(
      'students', v_students,
      'stage', (select coalesce(json_agg(json_build_object('label', label, 'n', n) order by n desc), '[]') from (
          select coalesce(nullif(p.stage, ''), 'Not shared') label, count(*) n
          from public.profiles p where p.id in (select r.user_id from public.rsvps r join public.events e on e.id = r.event_id where e.org_id = p_org and e.status = 'published')
          group by 1) t),
      'states', (select coalesce(json_agg(json_build_object('label', label, 'n', n) order by (label = 'Other states'), n desc), '[]') from (
          select label, sum(n)::int n from (
            select case when count(*) >= 3 then st else 'Other states' end label, count(*) n from (
              select coalesce(nullif(p.state, ''), 'Not shared') st
              from public.profiles p where p.id in (select r.user_id from public.rsvps r join public.events e on e.id = r.event_id where e.org_id = p_org and e.status = 'published')) s
            group by st) g
          group by label) h),
      'topics', (select coalesce(json_agg(json_build_object('key', v, 'n', n) order by n desc), '[]') from (
          select unnest(p.topics) v, count(*) n
          from public.profiles p where p.id in (select r.user_id from public.rsvps r join public.events e on e.id = r.event_id where e.org_id = p_org and e.status = 'published')
          group by 1 having count(*) >= 3) t),
      'academic', (select coalesce(json_agg(json_build_object('key', v, 'n', n) order by n desc), '[]') from (
          select unnest(p.academic_interests) v, count(*) n
          from public.profiles p where p.id in (select r.user_id from public.rsvps r join public.events e on e.id = r.event_id where e.org_id = p_org and e.status = 'published')
          group by 1 having count(*) >= 3) t)
    ) end,
    -- Unmet needs across Commons: students who picked a topic vs. upcoming published events on it.
    'needs', (
      select coalesce(json_agg(json_build_object('key', t.key, 'students', t.students, 'upcoming_events', t.upcoming) order by t.students desc), '[]') from (
        select k2.key,
          (select count(*) from public.profiles p where p.role = 'student' and k2.key = any(p.topics)) students,
          (select count(*) from public.events e where e.status = 'published' and e.starts_at >= now() and e.topic = k2.key) upcoming
        from (select distinct unnest(p.topics) key from public.profiles p where p.role = 'student') k2) t
      where t.students >= k)
  );
end $$;

-- Review queue gains Partner plan requests.
create or replace function public.admin_queue()
 returns json
 language plpgsql
 stable security definer
 set search_path to ''
as $function$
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
                'note', p.request_note, 'requested_at', p.requested_at) order by p.requested_at), '[]')
              from public.org_plans p join public.orgs o on o.id = p.org_id where p.requested_at is not null and p.plan = 'community')
  );
end $function$;

revoke execute on function public.request_partner_plan(text) from public, anon;
revoke execute on function public.admin_set_plan(text, text) from public, anon;
revoke execute on function public.partner_report(text) from public, anon;
grant execute on function public.request_partner_plan(text) to authenticated;
grant execute on function public.admin_set_plan(text, text) to authenticated;
grant execute on function public.partner_report(text) to authenticated;

-- Presentation: Commons Demo College is an active Partner, and placeholder students share
-- stages/topics so the report's audience and needs sections have something to show.
insert into public.org_plans (org_id, plan, active_until) values ('demo-host', 'partner', current_date + 365)
on conflict (org_id) do update set plan = 'partner', active_until = excluded.active_until, requested_at = null;
update public.profiles p set
  topics = case (substr(u.email, 13, 2))::int % 4 when 0 then '{aid,apps}'::text[] when 1 then '{choosing,aid}' when 2 then '{apps,stories}' else '{aid,visits}' end,
  academic_interests = case (substr(u.email, 13, 2))::int % 3 when 0 then '{stem}'::text[] when 1 then '{arts-humanities}' else '{undecided}' end
from auth.users u where u.id = p.id and u.email like 'demo.student%@commons-demo.org';
