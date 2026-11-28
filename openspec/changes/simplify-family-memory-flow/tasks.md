# Tasks

## 1. Baseline and navigation
- [x] 1.1 Bring in the saved album baseline 8b9abfc and reread its source and family-album spec; implement the approved sample-story Explore list. Completion: working Rekindle source and assets are present here, Explore searches sample stories and restores context, and the other workspace is unchanged.
- [x] 1.2 Implement first-visit versus returning entry, Album/Explore navigation, and browser history. Author tests for explicit destinations, returning entry, and Back restoration. Completion: navigation follows design.md and tests cover those cases.

## 2. Capture and local records
- [x] 2.1 Implement the one-field capture, deterministic editable title, optional details, and existing person/dish choices. Author tests for blank and oversized stories, custom titles, and selecting existing or new values. Completion: the saved result matches the approved capture pages with two action taps from Album.
- [x] 2.2 Add optional metadata, undated grouping, and filtering without changing older records. Author legacy, empty-date, year-filter, and cross-tab-create tests. Completion: old and new sample records remain readable without invented dates or lost records.
- [x] 2.3 Implement local-memory editing, conflict handling, save retry, copy recovery, and unfinished form retention during the visit. Author tests for failed creates and edits, same-ID edits, concurrent edits, and navigation away and back. Completion: entered words and prior stored records survive each failure case.

## 3. Album and details
- [x] 3.1 Implement saved-memory feedback, later editing, empty album, no-results recovery, and restored scroll/filter/focus context. Author integration tests for reading and returning and for a new story excluded by an active filter. Completion: approved states are reachable and keyboard focus returns to the opener.
- [x] 3.2 Update app/REKINDLE.md with the new local-only flow and limits. Add made-up undated and partially completed records to the appropriate test fixtures. Completion: documentation matches behavior and fixtures cover each new state without real user data.

## 4. Final checks and preview
- [x] 4.1 After implementation and test authoring are complete, run the app's lint, types, relevant tests, required full pre-check, and standalone build. Completion: required checks pass with no weakened checks.
- [ ] 4.2 Use /save after implementation for the preview and required CI gate. Completion: the changed preview is reachable and required checks pass, or any unavailable gate is reported accurately.
- [x] 4.3 Walk the preview at 320px and 390px phone widths and desktop width with keyboard and browser Back. Verify first/return entry, two-tap capture, unknown dates, editing, interruption, failed saves, legacy data, and Explore list return. Completion: record actual results and before/after screenshots; label anything not verified.
- [x] 4.4 Build the approved-versus-built preview review page and return its link. Completion: every changed state is reviewable before publication.
