# Design

## Context
See proposal.md for the agreed scope. This checkout lacks Rekindle. The source baseline is in the sibling wiggly-squirrel workspace: app/src/apps/rekindle/App.tsx, Draft.tsx, and memories.ts, with its app/REKINDLE.md and rekindle-phone-globe proposal. Use the committed album baseline 8b9abfc. The globe owner confirmed that the globe is not ready for integration; the user chose a searchable sample-story Explore list now. Do not copy the moving workspace. The separate Cantonese plan owns recording.

The inspected form requires four text fields and defaults the event date to today. Its local schema accepts strings, including empty strings. Filters and grouping assume a date. Dialog state does not survive browser navigation. Existing tests cover local storage failures, cross-tab additions, filters, and focus return. These are source observations, not live browser evidence.

## Goals / Non-Goals
Implement the approved screens using the existing album components and assets. Keep existing local records readable, keep Explore ready for the later globe, and avoid extra form steps. No new server, AI call, identity model, or shared storage. Recording is not a prerequisite for the typed flow.

## Decisions
- Use Album and Explore as the top-level destinations. The Add a memory action lives in Album. First visit retains the short welcome; persist completion locally after entering the album. Later bare entry opens Album. Explicit deep links override this default. Browser Back restores the previous view; never push a route on every keystroke. A multi-step wizard was rejected because the four required fields, not a lack of steps, cause the effort.
- Use one story textarea and one Save memory action. Trim for validation; require 1–4000 characters. Keep current field limits for optional details. A title is the first 60 characters of the first nonempty story line, with an ellipsis when shortened. Users can override it. Do not replace a custom title when the story changes.
- Optional details use an inline disclosure. Person and dish offer unique nonempty values from the current album as suggestions, while accepting a new value. Selecting a suggestion fills the input without submitting. No person or dish is inferred. Title, event date, place, and recipe remain optional.
- Keep legacy string fields compatible: absent person, dish, place, and event date serialize as empty strings. Add optional createdAt and updatedAt metadata. Preserve existing IDs, event dates, recipes, and local flags. An empty date belongs under Date not added, ahead of dated groups, sorted by createdAt when present. It is not included in year filters. Existing dated memories keep their current ordering. Never substitute saved date for event date.
- After saving, open the saved memory with a success status. Edit memory opens the story plus details; only local records can be edited. Save changes replaces the same ID after rereading latest storage, preserving other records. Retain existing merge-on-create behavior. A missing or concurrently changed edited record is reported without overwriting newer data; retain the edit for copying. Keep pending edits keyed by memory ID independently of the latest stored record. After a conflict, offer Use latest saved version only when that record still exists; explain that pending words should be copied before this deliberate replacement. A removed record must leave the pending form open for copying.
- Keep the unsaved form in parent/session state during the visit. Close, browser Back, and Explore navigation retain its words; reopening resumes it. After success, clear that unsaved form. No promise of persistence after browser close or refresh. Save errors retain fields and offer retry plus copying. Do not report success before storage succeeds. Failed edit keeps the prior stored record intact.
- Remember album filters, selected year, scroll position, and focused opener on detail return, including browser Back. A successful new save has a direct view of its result, even if current album filters exclude it; do not silently reset the filters. Empty albums start capture; zero search results offer clearing filters.

## UX
### Use-case brief
A family member on a phone wants to keep a story before forgetting it, or reopen a familiar memory. Done means the story is saved locally and can be reopened. Assume frequent reading and short capture sessions; there are no usage counts. Optional detail entry is less frequent. Mirror the current album and draft form, retaining red, cream, fonts, and artwork. Desktop uses the same order in a wider frame. Unknown dates, interrupted entry, empty results, and unavailable storage are edge cases.
### Flow
Returning entry → Album → Add a memory → Write → Save → Saved memory. This is two action taps from the album plus one required text field. Reading takes one card tap from Album. Details are optional before or after save. Explore opens a searchable list of the existing sample stories; local stories remain in Album. Opening a sample and returning preserves the Explore query. The globe is deferred.
### Hierarchy
Album: Add a memory. Capture: Save memory. Saved local memory: Edit memory. Edit: Save changes. Save error: Try saving again. Empty album: Add a memory. No results: Show all memories. Close and Back remain separate from the primary action. Keep 44px touch targets, visible labels, keyboard focus, and announced status/errors.
### Review
[Review page](review.html): item 1 covers entry, album, empty album, and Explore; item 2 covers the former form, capture, optional fields, and save error; item 3 covers memory details, later editing, and no results. The pages are HTML source reconstructions, not live captures. No network loading screen is introduced for synchronous local saving. The globe and its loading/fallback states stay with its separate plan.
### Components
Reuse Button, Input, Textarea, Label, Dialog, NativeSelect as appropriate, the existing memory cards, and FoodImage. Use a native details disclosure and labelled suggestions; no new component library. Split capture and edit state from routing so browser navigation does not discard form state.

## Risks / Trade-offs
- Existing globe work is not ready → use the approved sample-story list in Explore; integrate the globe later as its own change.
- Older records lack metadata → preserve them, sort undated legacy records stably, and never invent a date.
- Local-only data can be lost when browser storage is cleared → keep the existing local-storage label and error behavior; no new sync promise.
- Fewer details reduce filter coverage → keep story search, exclude blank suggestions, and show undated stories visibly.
- Browser context and keyboard behavior remain unverified → test on a real phone and desktop during implementation.

## Migration Plan
Read legacy arrays unchanged. Add optional metadata on new writes only. Test read/write compatibility before release; do not clear or bulk rewrite storage. Rollback must retain the existing storage key and records; an old reader accepts the original string fields. Any newer metadata can remain unused. Coordinate the final family-album spec from the other change without duplicating its requirements.
