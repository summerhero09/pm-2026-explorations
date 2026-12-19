-- FEAT-006: hosts edit logistics of their own events and cancel them.
-- Editable without re-review: date/time and length, join link, recording link, summary, audience and tags.
-- Title, description, speakers, next step and sponsor still go through the Commons team, since review covers them.
-- Cancelled events stay visible to students who RSVP'd (with a "Cancelled" banner) but take no new RSVPs.

alter table public.events
  add column cancelled_at timestamptz,
  add column cancel_note text check (char_length(cancel_note) <= 300);
comment on column public.events.cancelled_at is 'Set by host_cancel_event(); cancelled events take no new RSVPs and leave the student feed.';

alter policy rsvps_insert_own on public.rsvps
  with check (user_id = (select auth.uid()) and exists (
    select 1 from public.events e where e.id = rsvps.event_id and e.status = 'published' and e.cancelled_at is null));

create or replace function public.host_update_event(p_id text, p_starts_at timestamptz, p_mins int, p_join_url text,
  p_recording_url text, p_summary text[], p_audience text[], p_decisions text[], p_identities text[], p_interests text[], p_regions text[])
returns public.events
language plpgsql security definer set search_path to ''
as $$
declare v_row public.events; v_org text := public.my_org();
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if coalesce(public.is_admin(), false) then raise exception 'Commons reviewers use a read-only host preview'; end if;
  select * into v_row from public.events e where e.id = p_id;
  if v_row.id is null or v_org is null or v_row.org_id <> v_org then raise exception 'Event not found'; end if;
  if v_row.cancelled_at is not null then raise exception 'This event was cancelled'; end if;
  if p_mins is null or p_mins < 15 or p_mins > 480 then raise exception 'Length must be 15 to 480 minutes'; end if;
  if nullif(trim(coalesce(p_join_url, '')), '') is not null and p_join_url !~* '^https://' then raise exception 'Join link must start with https://'; end if;
  if nullif(trim(coalesce(p_recording_url, '')), '') is not null and p_recording_url !~* '^https://' then raise exception 'Recording link must start with https://'; end if;
  if coalesce(array_length(p_summary, 1), 0) > 5 or exists (select 1 from unnest(coalesce(p_summary, '{}')) x where char_length(x) > 300) then
    raise exception 'Summary: up to 5 points of 300 characters';
  end if;
  if not (coalesce(p_audience, '{}') <@ array['junior','senior']::text[]) then raise exception 'Unknown audience'; end if;
  update public.events set
    starts_at = coalesce(p_starts_at, starts_at), mins = p_mins,
    join_url = nullif(trim(coalesce(p_join_url, '')), ''),
    recording_url = nullif(trim(coalesce(p_recording_url, '')), ''),
    summary = nullif(array(select trim(x) from unnest(coalesce(p_summary, '{}')) x where trim(x) <> ''), '{}'),
    audience = coalesce(p_audience, '{}'), decisions = coalesce(p_decisions, '{}'), identities = coalesce(p_identities, '{}'),
    interests = coalesce(p_interests, '{}'), regions = coalesce(p_regions, '{}')
  where id = p_id
  returning * into v_row;
  return v_row;
end $$;

create or replace function public.host_cancel_event(p_id text, p_note text)
returns public.events
language plpgsql security definer set search_path to ''
as $$
declare v_row public.events; v_org text := public.my_org();
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  if coalesce(public.is_admin(), false) then raise exception 'Commons reviewers use a read-only host preview'; end if;
  select * into v_row from public.events e where e.id = p_id;
  if v_row.id is null or v_org is null or v_row.org_id <> v_org then raise exception 'Event not found'; end if;
  update public.events set cancelled_at = coalesce(cancelled_at, now()), cancel_note = nullif(trim(coalesce(p_note, '')), '')
  where id = p_id returning * into v_row;
  return v_row;
end $$;

revoke execute on function public.host_update_event(text, timestamptz, int, text, text, text[], text[], text[], text[], text[], text[]) from public, anon;
revoke execute on function public.host_cancel_event(text, text) from public, anon;
grant execute on function public.host_update_event(text, timestamptz, int, text, text, text[], text[], text[], text[], text[], text[]) to authenticated;
grant execute on function public.host_cancel_event(text, text) to authenticated;
