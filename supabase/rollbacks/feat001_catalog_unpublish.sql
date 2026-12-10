-- FEAT-001 live rollback. Review and run as a new migration only if needed.
-- Unpublish this exact batch and retain organizers, IDs, and student activity.
UPDATE public.events
SET status = 'pending'
WHERE id IN (
  'feat001_event_np_uaspire_20270211_1900',
  'feat001_event_np_leaf_20270111_1830',
  'feat001_event_np_wacac_20260624_1600',
  'feat001_event_f_amazon_20231206_2000',
  'feat001_event_f_hsf_20260926_1000',
  'feat001_event_f_st_louis_20270126_1800',
  'feat001_event_net_princeton_chicago_20260827_1800',
  'feat001_event_com_salem_20261211_1200',
  'feat001_event_com_sanjose_20261210_1600',
  'feat001_event_com_hendrick_20270120_2000',
  'feat001_event_np_coalition_20260128_2000'
)
  AND source = 'external'
  AND status = 'published'
  AND NOT demo;
