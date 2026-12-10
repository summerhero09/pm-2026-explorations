-- Commons MVP core schema

create table public.orgs (
  id text primary key default substr(md5(gen_random_uuid()::text), 1, 10),
  name text not null check (length(name) between 2 and 120),
  kind text,
  org_type text check (org_type in ('university','nonprofit','foundation','network','community','commons')),
  blurb text,
  verify_note text,
  tone text not null default 'ink',
  photo text,
  website text,
  domain text,
  status text not null default 'pending' check (status in ('pending','verified','rejected')),
  followers int not null default 0,
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now(),
  demo boolean not null default false
);

create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  role text not null default 'student' check (role in ('student','host')),
  full_name text,
  school text,
  stage text,
  state text,
  topics text[] not null default '{}',
  first_gen text,
  need text,
  following text[] not null default '{}',
  verify_method text,
  verification text not null default 'pending' check (verification in ('pending','verified','rejected')),
  org_id text references public.orgs on delete set null,
  is_admin boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.events (
  id text primary key default substr(md5(gen_random_uuid()::text), 1, 10),
  org_id text not null references public.orgs on delete cascade,
  title text not null check (length(title) between 3 and 160),
  event_type text not null default 'Info session',
  topic text not null default 'choosing',
  about text not null default '',
  starts_at timestamptz not null,
  mins int not null default 60 check (mins between 15 and 240),
  recorded boolean not null default false,
  source text not null default 'hosted' check (source in ('hosted','external','commons')),
  join_url text,
  audience text[] not null default '{junior,senior}',
  speakers jsonb not null default '[]',
  sponsored boolean not null default false,
  sponsor text,
  cover text,
  next_step_title text,
  next_step_about text,
  next_step_url text check (next_step_url is null or next_step_url ~ '^https://'),
  next_step_label text default 'Learn more',
  next_step_deadline date,
  recording_url text,
  summary text[],
  going int not null default 0,
  views int not null default 0,
  status text not null default 'pending' check (status in ('pending','published','rejected')),
  created_by uuid references auth.users on delete set null,
  created_at timestamptz not null default now(),
  demo boolean not null default false
);
create index events_org_idx on public.events (org_id);
create index events_status_start_idx on public.events (status, starts_at);

create table public.rsvps (
  event_id text not null references public.events on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  heard_of_host boolean,
  created_at timestamptz not null default now(),
  primary key (event_id, user_id)
);
create index rsvps_user_idx on public.rsvps (user_id);

create table public.next_step_clicks (
  id bigint generated always as identity primary key,
  event_id text not null references public.events on delete cascade,
  user_id uuid default auth.uid() references auth.users on delete set null,
  created_at timestamptz not null default now()
);
create index clicks_event_idx on public.next_step_clicks (event_id);
create index clicks_user_idx on public.next_step_clicks (user_id);

create table public.event_questions (
  id bigint generated always as identity primary key,
  event_id text not null references public.events on delete cascade,
  user_id uuid not null default auth.uid() references auth.users on delete cascade,
  body text not null check (length(body) between 3 and 500),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create index questions_event_idx on public.event_questions (event_id);
create index questions_user_idx on public.event_questions (user_id);
create index orgs_created_by_idx on public.orgs (created_by);
create index events_created_by_idx on public.events (created_by);
create index profiles_org_idx on public.profiles (org_id);

-- ---------- helpers ----------
create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

create or replace function public.my_org() returns text
language sql stable security definer set search_path = '' as $$
  select org_id from public.profiles where id = auth.uid()
$$;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, role, full_name, school, verify_method)
  values (
    new.id,
    case when new.raw_user_meta_data->>'role' = 'host' then 'host' else 'student' end,
    nullif(new.raw_user_meta_data->>'full_name', ''),
    nullif(new.raw_user_meta_data->>'school', ''),
    nullif(new.raw_user_meta_data->>'verify_method', '')
  );
  return new;
end $$;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.sync_going() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    update public.events set going = going + 1 where id = new.event_id;
  elsif tg_op = 'DELETE' then
    update public.events set going = greatest(going - 1, 0) where id = old.event_id;
  end if;
  return null;
end $$;
create trigger rsvps_going after insert or delete on public.rsvps
  for each row execute function public.sync_going();

-- ---------- RLS ----------
alter table public.orgs enable row level security;
alter table public.profiles enable row level security;
alter table public.events enable row level security;
alter table public.rsvps enable row level security;
alter table public.next_step_clicks enable row level security;
alter table public.event_questions enable row level security;

create policy orgs_read on public.orgs for select to anon, authenticated
  using (status = 'verified' or created_by = (select auth.uid()) or (select public.is_admin()));
create policy orgs_admin_update on public.orgs for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy profiles_read on public.profiles for select to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()));
create policy profiles_update on public.profiles for update to authenticated
  using (id = (select auth.uid()) or (select public.is_admin()))
  with check (id = (select auth.uid()) or (select public.is_admin()));
revoke update on public.profiles from authenticated, anon;
grant update (full_name, school, stage, state, topics, first_gen, need, following) on public.profiles to authenticated;

create policy events_read on public.events for select to anon, authenticated
  using (status = 'published' or org_id = (select public.my_org()) or (select public.is_admin()));
create policy events_host_insert on public.events for insert to authenticated
  with check (
    status = 'pending'
    and org_id = (select public.my_org())
    and exists (select 1 from public.orgs o where o.id = org_id and o.status = 'verified')
    and created_by = (select auth.uid())
    and going = 0 and views = 0 and demo = false
    and next_step_url is not null and next_step_title is not null
  );
create policy events_admin_update on public.events for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

create policy rsvps_read_own on public.rsvps for select to authenticated
  using (user_id = (select auth.uid()));
create policy rsvps_insert_own on public.rsvps for insert to authenticated
  with check (user_id = (select auth.uid())
    and exists (select 1 from public.events e where e.id = event_id and e.status = 'published'));
create policy rsvps_delete_own on public.rsvps for delete to authenticated
  using (user_id = (select auth.uid()));

create policy clicks_insert on public.next_step_clicks for insert to anon, authenticated
  with check (user_id is not distinct from (select auth.uid())
    and exists (select 1 from public.events e where e.id = event_id and e.status = 'published'));

create policy questions_insert_own on public.event_questions for insert to authenticated
  with check (user_id = (select auth.uid()) and status = 'pending'
    and exists (select 1 from public.events e where e.id = event_id and e.status = 'published'));
create policy questions_read on public.event_questions for select to authenticated
  using (user_id = (select auth.uid())
    or exists (select 1 from public.events e where e.id = event_id and e.org_id = (select public.my_org()))
    or (select public.is_admin()));
create policy questions_admin_update on public.event_questions for update to authenticated
  using ((select public.is_admin())) with check ((select public.is_admin()));

-- ---------- RPCs ----------
create or replace function public.apply_org(p_name text, p_domain text, p_website text, p_kind text, p_type text)
returns public.orgs
language plpgsql security definer set search_path = '' as $$
declare
  v_email_domain text := split_part(lower(coalesce(auth.jwt()->>'email', '')), '@', 2);
  v_domain text := lower(trim(both from regexp_replace(coalesce(p_domain, ''), '^(https?://)?(www\.)?', '')));
  v_org public.orgs;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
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
  update public.profiles set org_id = v_org.id, role = 'host' where id = auth.uid();
  return v_org;
end $$;

create or replace function public.event_stats(p_event text)
returns table (rsvps int, new_to_host int, answered_heard int, next_step_clicks int, questions int)
language plpgsql stable security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.events e where e.id = p_event
                 and (e.org_id = public.my_org() or public.is_admin())) then
    raise exception 'Not allowed';
  end if;
  return query select
    (select count(*)::int from public.rsvps r where r.event_id = p_event),
    (select count(*)::int from public.rsvps r where r.event_id = p_event and r.heard_of_host = false),
    (select count(*)::int from public.rsvps r where r.event_id = p_event and r.heard_of_host is not null),
    (select count(*)::int from public.next_step_clicks c where c.event_id = p_event),
    (select count(*)::int from public.event_questions q where q.event_id = p_event);
end $$;

revoke execute on function public.apply_org(text, text, text, text, text) from anon, public;
revoke execute on function public.event_stats(text) from anon, public;
grant execute on function public.apply_org(text, text, text, text, text) to authenticated;
grant execute on function public.event_stats(text) to authenticated;
revoke execute on function public.handle_new_user() from anon, authenticated, public;
revoke execute on function public.sync_going() from anon, authenticated, public;
