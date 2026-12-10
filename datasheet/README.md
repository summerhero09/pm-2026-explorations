# Commons event collection

## Collect and review

1. Use the [scraping brief](init_agent_input.md) to choose a mix of host types and regions. Start with a few examples, then use them to guide agent-assisted research on official organizer pages.
2. Add one row per organizer and one per scheduled event in the collection sheet. Link them by **Organization key**. Collect free online events, including past events and hybrid events with remote access. Save the source, date and time zone, next-step link, and any public recording.
3. Fill **Geographic relevance** for every event. Use the stated audience or service area, and use **Nationwide** for broadly applicable events. Have a second agent check **Needs review** rows. Mark verified candidates **Ready**, record unresolved details, and label fictional Commons drafts.

## Import and undo

1. Commit the exported CSVs and a named SQL migration. Import only real **Ready** events and their organizers, using stable IDs so retries avoid duplicates. Rehearse in a transaction that rolls back, then apply the migration and verify public visibility. [First import](../supabase/migrations/20261210050409_feat001_real_catalog.sql)
2. To undo the live import, review and apply a new migration using the [unpublish script](../supabase/rollbacks/feat001_catalog_unpublish.sql). It sets this batch’s events to pending and preserves organizers, event IDs, and student activity. A Git revert changes only the repository.
