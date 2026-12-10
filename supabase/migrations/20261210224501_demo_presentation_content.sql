-- Content for the Dec 11 presentation, using the two demo logins.
-- Everything here is fictional and marked demo; placeholder students use demo.studentNN@commons-demo.org.
-- Already applied to the FigmaChi project; kept here as a record. To remove it, see "Clearing demo content" in the brief.
do $$
declare
  v_host uuid := (select id from auth.users where email = 'host@commons-demo.org');
  v_stu  uuid := (select id from auth.users where email = 'student@commons-demo.org');
  v_ids uuid[] := '{}';
  v_id uuid;
  i int;
  names text[] := array['Maya R.','Luis G.','Aaliyah T.','Ben C.','Priya S.','Jamal W.','Sofia M.','Kevin N.','Grace O.','Diego P.','Hannah L.','Omar A.'];
  states text[] := array['California','Texas','New York','Georgia','Illinois','Ohio','Florida','Arizona','North Carolina','Michigan','Washington','New Jersey'];
begin
  if v_host is null or v_stu is null then raise exception 'demo logins missing'; end if;

  -- 1. Placeholder students (cannot sign in: random passwords), verified so they don't clutter the Review queue.
  for i in 1..12 loop
    v_id := gen_random_uuid();
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
                            created_at, updated_at, confirmation_token, email_change, email_change_token_new, recovery_token)
    values ('00000000-0000-0000-0000-000000000000', v_id, 'authenticated', 'authenticated', format('demo.student%s@commons-demo.org', lpad(i::text, 2, '0')),
            extensions.crypt(gen_random_uuid()::text, extensions.gen_salt('bf')), now(),
            '{"provider":"email","providers":["email"]}',
            jsonb_build_object('role','student','full_name',names[i],'school','Demo High School','verify_method','school email'),
            now(), now(), '', '', '', '');
    insert into auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    values (v_id::text, v_id, jsonb_build_object('sub', v_id::text, 'email', format('demo.student%s@commons-demo.org', lpad(i::text, 2, '0')), 'email_verified', true),
            'email', now(), now(), now());
    update public.profiles set verification = 'verified', state = states[i], stage = case when i % 3 = 0 then 'Junior' else 'Senior' end,
           first_gen = case when i % 2 = 0 then 'yes' else 'no' end where id = v_id;
    v_ids := v_ids || v_id;
  end loop;

  -- 2. Events created by the demo host (Commons Demo College).
  insert into public.events (id, org_id, title, event_type, topic, about, starts_at, mins, recorded, source, join_url, audience, speakers,
    sponsored, cover, next_step_title, next_step_about, next_step_url, next_step_label, summary, going, views, status, created_by, demo,
    regions, decisions, identities, interests) values
  ('dh1', 'demo-host', 'First-gen info night: applying to Commons Demo College', 'Info session', 'choosing',
   'Admissions staff and two first-gen students walk through how we read applications, what "need-blind" means here, and how to get your application fee waived. Bring questions; there is time for Q&A at the end.',
   '2026-12-17 00:00:00+00', 60, true, 'hosted', null, '{junior,senior}',
   '[{"name":"Dana Lee","school":"Commons Demo College","year":"Associate Director of Admissions","bio":"Reads applications from first-gen students and runs our fee-waiver program.","via":"Work email (@commons-demo.org)","from":"Commons Demo College","tags":["first-gen"]},{"name":"Marcus Hale","school":"Westbrook University","year":"Graduated 2025","bio":"Now a college-access advisor. I didn''t know top schools were in reach until senior fall.","via":"Diploma verified","from":"Rural Tennessee","tags":["rural","first-gen"]}]',
   false, 'campus-group', 'Request an application fee waiver', 'Common App lets you request a fee waiver in the profile section; it covers our application too.',
   'https://www.commonapp.org/apply/first-year-students', 'Open the Common App', null, 0, 0, 'published', v_host, true,
   '{}', '{list,aid}', '{firstgen}', '{}'),
  ('dh2', 'demo-host', 'Reading your financial aid offer: live Q&A with our aid office', 'Q&A', 'aid',
   'Our financial aid counselors decode a sample aid letter line by line: grants vs. loans, work-study, and how to compare net price across colleges. Anonymous questions welcome.',
   '2027-01-14 00:00:00+00', 45, true, 'hosted', null, '{senior}', '[]',
   false, 'library-group', 'Start (or finish) the FAFSA', 'Most aid offers depend on it; the form takes about an hour.',
   'https://studentaid.gov/h/apply-for-aid/fafsa', 'Open the FAFSA', null, 0, 0, 'published', v_host, true,
   '{}', '{aid}', '{fgli}', '{}'),
  ('dh3', 'demo-host', 'Engineering at Commons Demo College: student panel', 'Panel', 'choosing',
   'Current engineering and computer science students talk about prerequisite courses, research for first-years, and switching majors.',
   '2027-01-28 00:00:00+00', 60, false, 'hosted', null, '{junior,senior}', '[]',
   false, 'study-group', 'Explore engineering majors', 'Compare programs and the colleges that offer them.',
   'https://bigfuture.collegeboard.org/', 'Open BigFuture', null, 0, 0, 'pending', v_host, true,
   '{}', '{list}', '{}', '{stem,engineering}'),
  ('dh4', 'demo-host', 'Writing your "Why us?" essay', 'Workshop', 'apps',
   'An admissions reader shows what makes a "Why us?" supplement specific, with three anonymized before-and-after drafts.',
   '2026-11-19 00:00:00+00', 60, true, 'hosted', null, '{senior}', '[]',
   false, 'study-group', 'Draft your supplements in the Common App', 'Write and save supplement drafts before deadlines.',
   'https://www.commonapp.org/apply/first-year-students', 'Open the Common App',
   '{"Name two or three specifics only this college offers, and connect each to something you have already done.","Skip rankings, weather and famous alumni; readers see them in every essay.","Read the prompt''s word limit as a ceiling, not a target: 150 strong words beat 250 generic ones."}',
   0, 0, 'published', v_host, true, '{}', '{essays}', '{}', '{}');

  -- 3. Demo student: verified, follows the demo college, RSVPs to existing Commons events.
  update public.profiles set verification = 'verified',
         following = (select array(select distinct unnest(following || '{demo-host}'))) where id = v_stu;
  insert into public.rsvps (event_id, user_id, heard_of_host, created_at) values
    ('dh1', v_stu, false, now() - interval '1 day'), ('dh2', v_stu, true, now() - interval '20 hours'),
    ('e3',  v_stu, true,  now() - interval '2 days'), ('n4', v_stu, false, now() - interval '2 days')
  on conflict do nothing;
  insert into public.next_step_clicks (event_id, user_id, created_at) values ('dh1', v_stu, now() - interval '1 day');
  -- replace an old test question on this account with a realistic one
  delete from public.event_questions where user_id = v_stu and body like 'test %';
  insert into public.event_questions (event_id, user_id, body, status, created_at) values
    ('dh1', v_stu, 'My parents didn''t go to college. Is there someone in your office I can talk to about the application one-on-one?', 'approved', now() - interval '1 day');

  -- 4. Placeholder students' activity, so the host's reach pages show totals.
  for i in 1..12 loop
    if i <= 9 then insert into public.rsvps (event_id, user_id, heard_of_host, created_at) values ('dh1', v_ids[i], i % 3 <> 0, now() - (i || ' hours')::interval); end if;
    if i between 4 and 9 then insert into public.rsvps (event_id, user_id, heard_of_host, created_at) values ('dh2', v_ids[i], i % 2 = 0, now() - (i || ' hours')::interval); end if;
    if i <= 11 then insert into public.rsvps (event_id, user_id, heard_of_host, created_at) values ('dh4', v_ids[i], i > 7, '2026-11-12 18:00:00+00'::timestamptz + (i || ' hours')::interval); end if;
    if i <= 7 then insert into public.next_step_clicks (event_id, user_id, created_at) values ('dh4', v_ids[i], '2026-11-19 01:05:00+00'::timestamptz + (i || ' minutes')::interval); end if;
    if i <= 3 then insert into public.next_step_clicks (event_id, user_id, created_at) values ('dh1', v_ids[i], now() - (i || ' hours')::interval); end if;
  end loop;
  insert into public.event_questions (event_id, user_id, body, status, created_at) values
    ('dh1', v_ids[2], 'Do you look at the school profile if my high school doesn''t offer many AP classes?', 'approved', now() - interval '6 hours'),
    ('dh1', v_ids[5], 'Is the fee waiver automatic if I qualify for free lunch?', 'pending', now() - interval '2 hours'),
    ('dh2', v_ids[6], 'If my family''s income changed this year, should I tell the aid office?', 'approved', now() - interval '5 hours'),
    ('dh4', v_ids[1], 'Is it okay to mention a professor by name?', 'approved', '2026-11-18 20:00:00+00');

  -- 5. One student suggestion and one host referral (example.org/.edu addresses can't receive mail).
  insert into public.host_suggestions (suggested_by, org_name, contact_name, contact_email, website, note, status, referrer_role, referrer_org, created_at) values
    (v_stu, 'Lincoln High College Access Club', 'Ms. Rivera', 'collegeclub@lincoln-hs.example.org', null, 'They run FAFSA nights every January; more students should know.', 'queued', 'student', null, now() - interval '3 hours'),
    (v_host, 'Ridgeview Community College Admissions', 'Transfer admissions team', 'admissions@ridgeview.example.edu', 'ridgeview.example.edu', 'Great transfer pathway sessions; we co-host with them.', 'queued', 'host', 'demo-host', now() - interval '1 hour');
end $$;
