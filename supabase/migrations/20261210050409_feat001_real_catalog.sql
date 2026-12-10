-- FEAT-001 catalog import. Input snapshots are the two collection CSVs in datasheet/.
-- Only Ready external events and their linked organizers are included.
-- Historic events omit registration links. The Amazon archive uses the schema’s 60-minute default.
DO $catalog$
BEGIN
  -- Expected ids and stable identity checks make this batch safe to retry.
  INSERT INTO public.orgs (id, name, kind, org_type, blurb, verify_note, website, domain, status)
  VALUES
    ('feat001_org_np_uaspire', 'uAspire', 'College-access nonprofit', 'nonprofit', 'Financial aid and college affordability nonprofit.', 'Organizer identity checked against its official website. Commons lists this event and the organizer runs it.', 'https://www.uaspire.org', 'www.uaspire.org', 'verified'),
    ('feat001_org_np_leaf', 'Lake/Geauga Educational Assistance Foundation (LEAF)', 'College-access nonprofit', 'nonprofit', 'Postsecondary planning and financial aid nonprofit.', 'Organizer identity checked against its official website. Commons lists this event and the organizer runs it.', 'https://leaf-ohio.org', 'leaf-ohio.org', 'verified'),
    ('feat001_org_np_wacac', 'Western Association for College Admission Counseling', 'College-access nonprofit', 'nonprofit', 'Regional college counseling association serving California and Nevada.', 'Organizer identity checked against its official website. Commons lists this event and the organizer runs it.', 'https://www.wacac.org', 'www.wacac.org', 'verified'),
    ('feat001_org_f_amazon', 'Amazon Future Engineer Scholarship', 'Scholarship foundation or program', 'foundation', 'National scholarship program; Scholarship America administers the award application.', 'Organizer identity checked against its official website. Commons lists this event and the organizer runs it.', 'https://www.amazonfutureengineer.com/scholarships', 'www.amazonfutureengineer.com', 'verified'),
    ('feat001_org_f_hsf', 'Hispanic Scholarship Fund', 'Scholarship foundation or program', 'foundation', 'National college scholarship and support organization.', 'Organizer identity checked against its official website. Commons lists this event and the organizer runs it.', 'https://www.hsf.net', 'www.hsf.net', 'verified'),
    ('feat001_org_f_st_louis', 'The Scholarship Foundation of St. Louis', 'Scholarship foundation or program', 'foundation', 'Scholarship and student advising foundation.', 'Organizer identity checked against its official website. Commons lists this event and the organizer runs it.', 'https://sfstl.org', 'sfstl.org', 'verified'),
    ('feat001_org_net_princeton_chicago', 'Princeton Club of Chicago', 'Student or alumni network', 'network', 'Princeton alumni club.', 'Organizer identity checked against its official website. Commons lists this event and the organizer runs it.', 'https://www.princetonclubofchicago.org', 'www.princetonclubofchicago.org', 'verified'),
    ('feat001_org_com_salem', 'Salem Public Library', 'Community program', 'community', 'Municipal public library.', 'Organizer identity checked against its official website. Commons lists this event and the organizer runs it.', 'https://www.cityofsalem.net/community/library', 'www.cityofsalem.net', 'verified'),
    ('feat001_org_com_sanjose', 'San José Public Library', 'Community program', 'community', 'Municipal public library.', 'Organizer identity checked against its official website. Commons lists this event and the organizer runs it.', 'https://www.sjpl.org', 'www.sjpl.org', 'verified'),
    ('feat001_org_com_hendrick', 'Hendrick Hudson Free Library', 'Community program', 'community', 'Community public library.', 'Organizer identity checked against its official website. Commons lists this event and the organizer runs it.', 'https://henhudfreelibrary.org/', 'henhudfreelibrary.org', 'verified'),
    ('feat001_org_np_coalition', 'Coalition for College', 'College-access nonprofit', 'nonprofit', 'Nonprofit college access coalition.', 'Organizer identity checked against its official website. Commons lists this event and the organizer runs it.', 'https://www.coalitionforcollegeaccess.org', 'www.coalitionforcollegeaccess.org', 'verified')
  ON CONFLICT (id) DO NOTHING;

  IF EXISTS (
    SELECT 1 FROM (VALUES
    ('feat001_org_np_uaspire', 'uAspire'),
    ('feat001_org_np_leaf', 'Lake/Geauga Educational Assistance Foundation (LEAF)'),
    ('feat001_org_np_wacac', 'Western Association for College Admission Counseling'),
    ('feat001_org_f_amazon', 'Amazon Future Engineer Scholarship'),
    ('feat001_org_f_hsf', 'Hispanic Scholarship Fund'),
    ('feat001_org_f_st_louis', 'The Scholarship Foundation of St. Louis'),
    ('feat001_org_net_princeton_chicago', 'Princeton Club of Chicago'),
    ('feat001_org_com_salem', 'Salem Public Library'),
    ('feat001_org_com_sanjose', 'San José Public Library'),
    ('feat001_org_com_hendrick', 'Hendrick Hudson Free Library'),
    ('feat001_org_np_coalition', 'Coalition for College')
    ) AS expected(id, name)
    LEFT JOIN public.orgs AS actual ON actual.id = expected.id
    WHERE actual.name IS DISTINCT FROM expected.name OR actual.demo
  ) THEN
    RAISE EXCEPTION 'FEAT-001 organizer identity collision';
  END IF;

  INSERT INTO public.events (id, org_id, title, event_type, topic, about, starts_at, mins, recorded, source, join_url, audience, regions, decisions, interests, next_step_title, next_step_url, next_step_deadline, recording_url, status)
  VALUES
    ('feat001_event_np_uaspire_20270211_1900', 'feat001_org_np_uaspire', 'FAFSA Walkthrough', 'Workshop', 'aid', 'Walk through the FAFSA with uAspire and ask questions about the financial aid process.', '2027-02-11T19:00:00-05:00', 60, false, 'external', 'https://events.zoom.us/ev/AjXKVJR9iQqCiuX098JoxQE0h4u-MOj4Sl228wSa2As40hoK8MdF~ArKpEn7lBpKndd9LWxfeHJZAQRuQRqy12SjfTyItTy5mPDj6CCvC8B1OhA', ARRAY[]::text[], ARRAY[]::text[], ARRAY['aid']::text[], ARRAY[]::text[], 'Start the FAFSA', 'https://studentaid.gov/h/apply-for-aid/fafsa', NULL, NULL, 'published'),
    ('feat001_event_np_leaf_20270111_1830', 'feat001_org_np_leaf', 'Junior Jumpstart', 'Info session', 'choosing', 'An introduction to postsecondary options, college visits, aid and scholarships for juniors.', '2027-01-11T18:30:00-05:00', 60, false, 'external', 'https://docs.google.com/forms/d/e/1FAIpQLSeTluY_3xs5-OPc-5geqUa1O-jRvIle5CMfTdt6EpvCh9S7dQ/viewform', ARRAY['junior']::text[], ARRAY['Ohio']::text[], ARRAY['list', 'aid']::text[], ARRAY[]::text[], 'Compare college options', 'https://collegescorecard.ed.gov/', NULL, NULL, 'published'),
    ('feat001_event_np_wacac_20260624_1600', 'feat001_org_np_wacac', 'Camp College: Personal Writing for the Common App and UC App', 'Workshop', 'apps', 'Admissions staff compared the writing sections of the UC and Common App and discussed ways to communicate clearly.', '2026-06-24T16:00:00-07:00', 60, true, 'external', NULL, ARRAY['senior']::text[], ARRAY['California', 'Nevada']::text[], ARRAY['essays']::text[], ARRAY[]::text[], 'Explore UC personal insight questions', 'https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/personal-insight-questions.html', NULL, NULL, 'published'),
    ('feat001_event_f_amazon_20231206_2000', 'feat001_org_f_amazon', 'Amazon Future Engineer Scholarship informational webinar', 'Info session', 'aid', 'Amazon and Scholarship America explained the scholarship and how graduating students could apply.', '2023-12-06T20:00:00-05:00', 60, false, 'external', NULL, ARRAY['senior']::text[], ARRAY[]::text[], ARRAY['aid']::text[], ARRAY['stem', 'engineering']::text[], 'Review the Amazon Future Engineer Scholarship', 'https://www.amazonfutureengineer.com/scholarships', '2027-01-05', NULL, 'published'),
    ('feat001_event_f_hsf_20260926_1000', 'feat001_org_f_hsf', 'HSF College 101 – Eastern Time Zone', 'Workshop', 'choosing', 'A virtual program for students and parents covering college preparation, college choice, and paying for school.', '2026-09-26T10:00:00-04:00', 180, false, 'external', NULL, ARRAY[]::text[], ARRAY[]::text[], ARRAY['list', 'aid']::text[], ARRAY[]::text[], 'Explore the HSF Scholar Program', 'https://www.hsf.net/scholarship', NULL, NULL, 'published'),
    ('feat001_event_f_st_louis_20270126_1800', 'feat001_org_f_st_louis', 'Financial Aid Basics', 'Workshop', 'aid', 'Foundation advisors explain sources of aid and the steps students can take to pay for college.', '2027-01-26T18:00:00-06:00', 60, false, 'external', 'https://sfstl.org/events/financial-aid-basics-2/', ARRAY[]::text[], ARRAY['Missouri', 'Illinois']::text[], ARRAY['aid']::text[], ARRAY[]::text[], 'Start the FAFSA', 'https://studentaid.gov/h/apply-for-aid/fafsa', NULL, NULL, 'published'),
    ('feat001_event_net_princeton_chicago_20260827_1800', 'feat001_org_net_princeton_chicago', 'Navigating College Admissions in 2026', 'Info session', 'apps', 'A virtual alumni-club presentation on the college admissions process and how families can prepare.', '2026-08-27T18:00:00-05:00', 60, false, 'external', NULL, ARRAY[]::text[], ARRAY[]::text[], ARRAY[]::text[], ARRAY[]::text[], 'Review first-year application requirements', 'https://www.commonapp.org/apply/first-year-students', NULL, NULL, 'published'),
    ('feat001_event_com_salem_20261211_1200', 'feat001_org_com_salem', 'Seeking College Scholarships for Teens', 'Panel', 'aid', 'Oregon college and state-aid representatives discuss finding scholarships and applying for them.', '2026-12-11T12:00:00-08:00', 90, false, 'external', 'https://cityofsalemlibrary.libcal.com/event/17543192', ARRAY[]::text[], ARRAY['Oregon']::text[], ARRAY['aid']::text[], ARRAY[]::text[], 'Search Oregon student scholarships', 'https://oregonstudentaid.gov/scholarships/', NULL, NULL, 'published'),
    ('feat001_event_com_sanjose_20261210_1600', 'feat001_org_com_sanjose', 'How to Build an Effective College List', 'Workshop', 'choosing', 'A library webinar on creating a balanced college list and identifying factors that matter personally.', '2026-12-10T16:00:00-08:00', 60, false, 'external', 'https://sjpl.bibliocommons.com/v2/events/6ae52a009dbc2b002c92430b', ARRAY[]::text[], ARRAY[]::text[], ARRAY['list']::text[], ARRAY[]::text[], 'Compare college costs and outcomes', 'https://collegescorecard.ed.gov/', NULL, NULL, 'published'),
    ('feat001_event_com_hendrick_20270120_2000', 'feat001_org_com_hendrick', 'Successfully Navigating College Admissions in 2027', 'Info session', 'apps', 'A Zoom talk on changes in admissions, test-optional decisions, college visits, and planning ahead.', '2027-01-20T20:00:00-05:00', 60, false, 'external', 'https://us02web.zoom.us/meeting/register/xT_hmLeOTKq7PXVCccQiGQ', ARRAY['junior']::text[], ARRAY[]::text[], ARRAY['list']::text[], ARRAY[]::text[], 'Review first-year application steps', 'https://www.commonapp.org/apply/first-year-students', NULL, NULL, 'published'),
    ('feat001_event_np_coalition_20260128_2000', 'feat001_org_np_coalition', 'Five Questions to Find Your College Fit', 'Panel', 'choosing', 'Admissions counselors share questions students can use to compare schools and find colleges that fit their goals.', '2026-01-28T20:00:00-05:00', 60, true, 'external', NULL, ARRAY[]::text[], ARRAY[]::text[], ARRAY['list']::text[], ARRAY[]::text[], 'Compare colleges', 'https://collegescorecard.ed.gov/', NULL, 'https://www.youtube.com/watch?v=PY06qZV-LMk', 'published')
  ON CONFLICT (id) DO NOTHING;

  IF EXISTS (
    SELECT 1 FROM (VALUES
    ('feat001_event_np_uaspire_20270211_1900', 'feat001_org_np_uaspire', 'FAFSA Walkthrough', '2027-02-11T19:00:00-05:00'),
    ('feat001_event_np_leaf_20270111_1830', 'feat001_org_np_leaf', 'Junior Jumpstart', '2027-01-11T18:30:00-05:00'),
    ('feat001_event_np_wacac_20260624_1600', 'feat001_org_np_wacac', 'Camp College: Personal Writing for the Common App and UC App', '2026-06-24T16:00:00-07:00'),
    ('feat001_event_f_amazon_20231206_2000', 'feat001_org_f_amazon', 'Amazon Future Engineer Scholarship informational webinar', '2023-12-06T20:00:00-05:00'),
    ('feat001_event_f_hsf_20260926_1000', 'feat001_org_f_hsf', 'HSF College 101 – Eastern Time Zone', '2026-09-26T10:00:00-04:00'),
    ('feat001_event_f_st_louis_20270126_1800', 'feat001_org_f_st_louis', 'Financial Aid Basics', '2027-01-26T18:00:00-06:00'),
    ('feat001_event_net_princeton_chicago_20260827_1800', 'feat001_org_net_princeton_chicago', 'Navigating College Admissions in 2026', '2026-08-27T18:00:00-05:00'),
    ('feat001_event_com_salem_20261211_1200', 'feat001_org_com_salem', 'Seeking College Scholarships for Teens', '2026-12-11T12:00:00-08:00'),
    ('feat001_event_com_sanjose_20261210_1600', 'feat001_org_com_sanjose', 'How to Build an Effective College List', '2026-12-10T16:00:00-08:00'),
    ('feat001_event_com_hendrick_20270120_2000', 'feat001_org_com_hendrick', 'Successfully Navigating College Admissions in 2027', '2027-01-20T20:00:00-05:00'),
    ('feat001_event_np_coalition_20260128_2000', 'feat001_org_np_coalition', 'Five Questions to Find Your College Fit', '2026-01-28T20:00:00-05:00')
    ) AS expected(id, org_id, title, starts_at)
    LEFT JOIN public.events AS actual ON actual.id = expected.id
    WHERE actual.org_id IS DISTINCT FROM expected.org_id
       OR actual.title IS DISTINCT FROM expected.title
       OR actual.starts_at IS DISTINCT FROM expected.starts_at::timestamptz
       OR actual.source IS DISTINCT FROM 'external' OR actual.demo
  ) THEN
    RAISE EXCEPTION 'FEAT-001 event identity collision';
  END IF;
END;
$catalog$;
