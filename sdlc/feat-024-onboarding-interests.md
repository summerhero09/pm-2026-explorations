# FEAT-024 · Onboarding interests

**For review.** The onboarding choices below are approved. Review the scoring example and retagging runbook before rollout. Implement and validate the feature before retagging live catalog rows.

| Decision | Recommendation |
| :---- | :---- |
| Communities | Keep LGBTQ+ and Cultural & affinity. Explore **Disability & accessibility**, **Rural & small-town students**, and **Transfer & community college**. Start with categories backed by upcoming events. Keep first-gen and financial need in their existing background questions. Label these as events students want to see. |
| Academic interests | Offer **STEM**, **Arts & humanities**, **Law**, and **I'm not sure yet**. Allow multiple fields. Make the last option exclusive and match it only to events explicitly tagged **Exploring majors**. Leaving the field blank adds no preference. |
| Vocabulary | Map onboarding choices to existing event tags where possible. STEM matches `stem` or `engineering`, and Arts & humanities matches `arts` or `humanities`. Add event tags for law, major exploration, and approved communities. This preserves existing catalog tags and Discover filters. |

## Ranking and feed eligibility

Start with published events that have yet to end and apply the student's active filters. If the student has stage or background tags, chosen topics or communities, or followed hosts, **For you** requires at least one preference match. An academic match now satisfies that requirement. With only academic interests, state, or both, keep all filtered events eligible and use matches to move relevant events up. Past RSVPs can add a ranking point to an eligible event.

| Match | Points per event |
| :---- | :---- |
| Chosen topic, selected community, state | +3 each, with a single +3 for community even when several tags match |
| Followed host | +2 |
| Academic interest | +2 total, even across multiple interests or overlapping tags |
| Stage, background, topic from an ended event the student RSVP’d to | +1 each, with a single +1 for RSVP history |

A student who picked **Financial aid** and **STEM** might see the following. Assume those are the only two matches in this example.

| Event | Score | Result |
| :---- | :---- | :---- |
| Paying for engineering college, tagged STEM and Engineering | 3 + 2 = **5** | First. Both academic tags support the same bonus. |
| Financial aid basics | **3** | Second. Chosen topic matches. |
| Explore engineering majors | **2** | Third. The academic match qualifies it even with a different topic. |
| Campus dining tour | **0** | Outside **For you**. If the student picked only STEM and skipped stage and other preferences, it would stay below STEM matches. |

Break ties by start time. Show up to two reasons, with a template like “you picked STEM” for an academic match. **Worth a look** keeps its topic-to-decision rule and considers only events outside the main list.

[FEAT-024 proposed UML](https://www.figma.com/design/CxEvaAxJRDv6sz5tnzxk8W?node-id=22-2) · [FEAT-005 baseline UML](https://www.figma.com/design/CxEvaAxJRDv6sz5tnzxk8W?node-id=9-2)

## Implementation and checks

* Extend the allowed tags in `data.js` and the database constraints for profiles and events. Reuse `profiles.communities` and add optional `profiles.academic_interests` with an empty default. Wire step 2, `boot.js`, and the existing profile save flow. Recognize interest-only profiles as personalized when reopening Discover. Preserve self-or-admin reads and grant updates to the new preference column under the existing ownership policy.
* Use the same vocabulary in host forms, catalog imports, and event filters. Verify reload and clear, undecided versus skipped, sparse academic-only and state-only feeds, overlapping tags, and accurate recommendation reasons. Use fixtures to exercise the new tags before the catalog batch.

## Retagging runbook

1. **Audit after implementation.** Read upcoming published events and their verified hosts by stable ID. Compare events with official organizer listings. Propose additions to `events.identities` and `events.interests` only where the listing explicitly supports them. Leave general events and ambiguous rows alone. Audit host `org_type` separately and propose corrections only when the organization's official description supports a different existing type. Event interests and communities belong on events, and a host type correction changes the directory and host-type feed filter.
2. **Prepare the review batch.** Save a manifest with batch ID, table, row ID, changed fields, exact before and proposed after values, source URL, and a short rationale. Preserve existing tags in the proposed arrays. Flag uncertain rows for human review and present the manifest and counts by tag, host type, and skipped row before any live write. Generate an apply migration and a paired rollback in `supabase/rollbacks/` from the same approved manifest.
3. **Rehearse, then apply.** Test both directions against a disposable database first. For the approved live batch, use one transaction and update only the listed fields by ID, matching their saved before values. If a row is missing, values drifted, or the affected count differs, roll back the transaction and re-review the manifest. Verify the committed values and sample **For you** results for each new tag. Preserve event and host IDs, status, RSVP data, and student preferences.

### Roll back a batch

1. Stop further retagging and open the batch manifest and paired rollback. Compare each affected field with its recorded after value. Flag any later edits for review.
2. Apply the rollback as a **new compensating migration**. In one transaction, restore each changed field to its exact before value only where the current value still equals the batch's after value. Compare with `IS NOT DISTINCT FROM` to handle nullable host types. For example, restore `[stem, engineering]` to `[stem]` only if the current array still equals `[stem, engineering]`. Abort on missing or changed rows and resolve conflicts before retrying.
3. Verify restored values against the manifest, confirm row counts and publication status, and spot-check the feed and organization filters. Record the rollback in the changelog. Leave the additive schema and saved student choices in place so a catalog rollback stays scoped to the batch.
