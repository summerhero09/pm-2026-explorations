-- Remove the empty, half-built schema from an interrupted earlier attempt (no rows, no policies).
drop table if exists public.questions, public.next_step_clicks, public.rsvps, public.follows, public.events, public.organizations, public.profiles cascade;
