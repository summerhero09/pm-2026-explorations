# FEAT-023 · Search and filter organizations in onboarding

Add **Search organizations or programs** and **All organization types** above the organization list in step 3. Fit both controls to the onboarding layout and stack them on narrow screens.

## Design decisions

| Decision | Recommendation |
| --- | --- |
| Search and type matching | Reuse the Organizations tab’s case-insensitive search across name, kind, and description. Combine search and type filters. Show type options for the verified organizations available to follow in onboarding, with the existing directory labels. |
| Filter lifetime | Keep filters in the onboarding draft. Preserve them when going Back and returning to step 3. Clear them when the student chooses **Show my feed**. |
| Follow selection | Apply filters only to the visible rows. A followed organization stays selected when hidden, still counts in the summary, and is saved with the rest of the draft. |

## Implementation and checks

- In `app.js`, share directory matching and controls with the onboarding list. Keep the verified, non-Commons eligibility rule and existing follow save path. Use existing search and select styles with onboarding spacing in `styles.css`.
- Check combined filters, keyboard focus and caret, and a no-results state with **Reset filters**. Follow an organization, hide it with a filter, then reset and verify its selection, count, and saved follow. Check the Organizations tab and a narrow viewport.
