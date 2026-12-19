-- FEAT-012: $25 spring pilot paid by Zelle (no card processor).
-- Hosts request the pilot from the Plan page; the Commons team records each Zelle payment
-- on the Review page, which also turns the pilot on. host_payments is the record for the
-- Dec 21 report (amount, who paid, when). Students never pay.

alter table public.org_plans
  add column offer text not null default 'partner' check (offer in ('partner','pilot'));
comment on column public.org_plans.offer is 'What was requested or is active: partner = $2,000/yr annual plan; pilot = $25 spring pilot.';

create table public.host_payments (
  id bigint generated always as identity primary key,
  org_id text references public.orgs(id) on delete set null,
  payer_name text not null check (char_length(trim(payer_name)) between 2 and 120),
  payer_org text check (char_length(payer_org) <= 160),
  amount numeric(10,2) not null check (amount > 0 and amount <= 10000),
  method text not null default 'zelle' check (method in ('zelle','other')),
  received_on date not null default current_date,
  note text check (char_length(note) <= 500),
  recorded_by uuid default auth.uid() references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
comment on table public.host_payments is 'Payments received from hosts (Zelle to commons.team.mail@gmail.com). Commons team only.';
alter table public.host_payments enable row level security;
create policy host_payments_team_read on public.host_payments for select to authenticated using ((select public.is_admin()));
create policy host_payments_team_delete on public.host_payments for delete to authenticated using ((select public.is_admin()));
grant select, delete on public.host_payments to authenticated;

-- Request either offer. Same checks as before; p_offer defaults to the annual plan.
drop function if exists public.request_partner_plan(text);
create or replace function public.request_partner_plan(p_note text, p_offer text default 'partner')
returns public.org_plans
language plpgsql security definer set search_path to ''
as $$
declare v_org text := public.my_org(); v_row public.org_plans;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if coalesce(public.is_admin(), false) then raise exception 'Commons reviewers use a read-only host preview'; end if;
  if p_offer not in ('partner','pilot') then raise exception 'Unknown offer'; end if;
  if v_org is null or not exists (select 1 from public.orgs o where o.id = v_org and o.status = 'verified') then
    raise exception 'Verify your organization before requesting a paid plan';
  end if;
  insert into public.org_plans (org_id, requested_at, request_note, offer)
  values (v_org, now(), nullif(trim(coalesce(p_note, '')), ''), p_offer)
  on conflict (org_id) do update set requested_at = now(), request_note = excluded.request_note, offer = excluded.offer, updated_at = now()
  returning * into v_row;
  return v_row;
end $$;

-- Team records a payment; optionally turns the pilot on for that organization.
create or replace function public.admin_record_payment(p_org text, p_payer_name text, p_payer_org text, p_amount numeric,
  p_received_on date, p_note text, p_activate boolean default true)
returns public.host_payments
language plpgsql security definer set search_path to ''
as $$
declare v_row public.host_payments;
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Commons team only'; end if;
  insert into public.host_payments (org_id, payer_name, payer_org, amount, received_on, note)
  values (nullif(p_org, ''), trim(p_payer_name), nullif(trim(coalesce(p_payer_org, '')), ''), p_amount,
          coalesce(p_received_on, current_date), nullif(trim(coalesce(p_note, '')), ''))
  returning * into v_row;
  if p_activate and nullif(p_org, '') is not null then
    insert into public.org_plans (org_id, plan, offer, active_until, requested_at)
    values (p_org, 'partner', 'pilot', date '2027-06-30', null)
    on conflict (org_id) do update set plan = 'partner',
      offer = case when public.org_plans.offer = 'partner' and public.org_plans.plan = 'partner' then 'partner' else 'pilot' end,
      active_until = greatest(coalesce(public.org_plans.active_until, date '2027-06-30'), date '2027-06-30'),
      requested_at = null, updated_at = now();
  end if;
  return v_row;
end $$;

revoke execute on function public.request_partner_plan(text, text) from public, anon;
revoke execute on function public.admin_record_payment(text, text, text, numeric, date, text, boolean) from public, anon;
grant execute on function public.request_partner_plan(text, text) to authenticated;
grant execute on function public.admin_record_payment(text, text, text, numeric, date, text, boolean) to authenticated;

-- Review queue: plan requests now say which offer.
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
                'note', p.request_note, 'requested_at', p.requested_at, 'offer', p.offer,
                'email', (select u.email from auth.users u where u.id = o.created_by)) order by p.requested_at), '[]')
              from public.org_plans p join public.orgs o on o.id = p.org_id where p.requested_at is not null and p.plan = 'community')
  );
end $function$;
