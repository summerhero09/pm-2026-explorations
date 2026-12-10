alter table public.profiles add column communities text[] not null default '{}';
alter table public.profiles add constraint profiles_communities_valid check (communities <@ array['lgbtq','affinity']::text[]);
comment on column public.profiles.communities is 'Optional, student-chosen community tags used only to rank their own feed. Never exposed to hosts (profiles RLS: self or admin only).';
grant update (communities) on public.profiles to authenticated;
