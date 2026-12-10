alter table public.profiles
  add column academic_interests text[] not null default '{}',
  drop constraint profiles_communities_valid,
  add constraint profiles_communities_valid
    check (communities <@ array['lgbtq','affinity','disability','rural','transfer']::text[]),
  add constraint profiles_academic_interests_valid
    check (
      academic_interests <@ array['stem','arts-humanities','law','undecided']::text[]
      and (not ('undecided' = any(academic_interests)) or academic_interests = array['undecided']::text[])
    );

comment on column public.profiles.academic_interests is
  'Optional academic event preferences, visible only to the profile owner or a Commons admin.';
grant update (academic_interests) on public.profiles to authenticated;

alter table public.events
  drop constraint events_identities_valid,
  drop constraint events_interests_valid,
  add constraint events_identities_valid
    check (identities <@ array['firstgen','fgli','lgbtq','affinity','disability','rural','transfer']::text[]),
  add constraint events_interests_valid
    check (interests <@ array['stem','engineering','humanities','arts','law','explore-majors']::text[]);

comment on column public.events.identities is
  'Communities the event explicitly serves. Empty means the event is open to any community.';
comment on column public.events.interests is
  'Subjects the event covers. The explore-majors tag marks events about deciding what to study.';
