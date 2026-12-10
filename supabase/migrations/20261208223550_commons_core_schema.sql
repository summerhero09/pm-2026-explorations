-- Commons MVP core schema. All client access goes through the functions below;
-- tables have RLS on with no direct policies, so the browser key cannot read or write rows directly.

create table public.organizations (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  name text not null,
  kind text not null default '',
  org_type text not null default 'nonprofit' check (org_type in ('university','nonprofit','foundation','network','community','company','commons')),
  blurb text not null default '',
  verify_note text not null default '',
  tone text not null default 'ink',
  photo text,
  domain text,
  contact_email text,
  status text not null default 'pending' check (status in ('pending','verified','rejected')),
  is_demo boolean not null default false,
  owner_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.events (
  id uuid primary key default gen_random_uuid(),
  legacy_id text unique,
  org_id uuid not null references public.organizations(id) on delete cascade,
  title text not null check (length(title) between 3 and 140),
  type text not null default 'Panel',
  topic text not null default 'apps' check (topic in ('aid','apps','choosing','visits','stories')),
  start_at timestamptz not null,
  mins int not null default 60 check (mins between 15 and 240),
  recorded boolean not null default false,
  source text not null default 'hosted' check (source in ('hosted','external')),
  join_url text,
  about text not null default '',
  audience text not null default 'Juniors and seniors',
  tags text[] not null default '{}',
  sponsored boolean not null default false,
  sponsor text,
  cover text,
  speakers jsonb not null default '[]',
  next_step jsonb,
  recording_url text,
  summary text[] not null default '{}',
  status text not null default 'pending' check (status in ('pending','published','rejected')),
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index events_org_idx on public.events(org_id);
create index events_status_start_idx on public.events(status, start_at);

create table public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  is_admin boolean not null default false,
  onboarded boolean not null default false,
  grade text,
  state text,
  topics text[] not null default '{}',
  first_gen text check (first_gen in ('yes','no','')),
  fin_need text check (fin_need in ('yes','no','')),
  created_at timestamptz not null default now()
);

create table public.follows (
  user_id uuid not null references auth.users(id) on delete cascade,
  org_id uuid not null references public.organizations(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, org_id)
);
create index follows_org_idx on public.follows(org_id);

create table public.rsvps (
  user_id uuid not null references auth.users(id) on delete cascade,
  event_id uuid not null references public.events(id) on delete cascade,
  heard_of_host boolean,
  created_at timestamptz not null default now(),
  primary key (user_id, event_id)
);
create index rsvps_event_idx on public.rsvps(event_id);

create table public.next_step_clicks (
  id bigint generated always as identity primary key,
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);
create index next_step_clicks_event_idx on public.next_step_clicks(event_id);

create table public.questions (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  body text not null check (length(body) between 3 and 1000),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  created_at timestamptz not null default now()
);
create index questions_event_idx on public.questions(event_id);

alter table public.organizations enable row level security;
alter table public.events enable row level security;
alter table public.profiles enable row level security;
alter table public.follows enable row level security;
alter table public.rsvps enable row level security;
alter table public.next_step_clicks enable row level security;
alter table public.questions enable row level security;

revoke all on public.organizations, public.events, public.profiles, public.follows, public.rsvps, public.next_step_clicks, public.questions from anon, authenticated;
