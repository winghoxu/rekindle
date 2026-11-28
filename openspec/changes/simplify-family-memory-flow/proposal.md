# Save family stories with fewer steps

**Status:** ready-to-ship
**Branch:** simplify-website-flow
**Open questions:** remote checks pending

## Why
People must pass a welcome screen and fill several fields to keep a family story. Put the album first for returning visitors and let people save their words before adding details.

## What Changes
- Open returning visitors in the album. Keep one clear Add a memory action and a separate Explore list for sample stories. Keep the first-visit welcome short.
  ```page
  Before — welcome, source reconstruction: pages/before-welcome.html
  After — first visit: pages/welcome.html
  Before — album, source reconstruction: pages/before-album.html
  After — returning visit: pages/album.html
  Empty album: pages/empty.html
  Explore entry: pages/explore.html
  ```
- Save a memory with only its story. Suggest an editable title from its first words. Keep optional details closed at first, with existing people and dishes available to select. Save errors keep the words on screen.
  ```page
  Before — current fields, source reconstruction: pages/before-form.html
  After — write a story: pages/write.html
  Add details: pages/details.html
  Save failed: pages/error.html
  Changed in another tab: pages/conflict.html
  ```
- Show the saved memory at once and let people add or change details later. Keep unknown dates separate from dated memories. Returning from a memory restores the album position and filters; unfinished words remain when the form is reopened during the visit.
  ```page
  Before — memory, source reconstruction: pages/before-memory.html
  After — saved memory: pages/saved.html
  Edit details later: pages/edit.html
  Nothing found: pages/no-results.html
  ```

## What the build needs
- **Flow choices**: Ready. Family memories first; story first; continue this review here.
- **Existing album**: Ready. The saved album and plated artwork are available here. The other workspace confirmed that its globe is not ready; use a searchable sample-story list for Explore in this build.
- **Brand and sample stories**: Ready. Use the existing red, cream, type, plate artwork, and sample stories. Before pages are source reconstructions, not live screenshots.
- **Services**: Ready. This flow needs no new service. Memories remain on this device. The globe, recording, and translation stay in their separate plans.
- **Phone checks**: Ready. The build includes phone checks. Check the actual phone flow and browser Back; this review has not tested the live app.

Non-goals: new accounts, shared storage, public sharing, recording, translation, a new globe, or a new visual brand.

## Capabilities
### New Capabilities
- `memory-capture`: Save family stories first, add details later, and return to the same album context.
### Modified Capabilities
None. The existing album owns `family-album`; this change adds its capture and return contract. The phone-and-globe plan remains separate.

## Impact
Rekindle navigation, draft form, memory details, local data reader, and regression tests. Add backward-compatible optional local metadata. No server or database changes.

## Decision log
- **2026-11-28** — Asked which task leads → chose family memories, with the globe under Explore.
- **2026-11-28** — Asked how to reduce typing → chose to save a story before its person, dish, and other details.
- **2026-11-28** — Asked where to continue beside related work → chose this workspace, leaving the other work unchanged.
- **2026-11-28** — Asked whether to plan → chose a reviewable plan with screens, flow, and checks.
- **2026-11-28** — Assumed: retain a short first-visit welcome and open returning visitors in the album, as proposed in the accepted direction.
- **2026-11-28** — Assumed: suggest the title from the story’s first words without an AI service, because it removes typing without adding processing or failure states.
- **2026-11-28** — Assumed: leave the event date unknown until entered, because today’s date would mislabel an old story.
- **2026-11-28** — Assumed: keep unfinished text during navigation in the same visit and allow editing saved local memories, because adding details later needs a safe return path.
- **2026-11-28** — Assumed: keep the current brand and integrate the existing globe work before implementation, because this change concerns the flow.
- **2026-11-28** — Asked what to do while the globe is unavailable → chose a searchable list of the existing sample stories now, with the globe added when it is ready. This replaces the earlier assumption that its implementation would be available before this build.
- **2026-11-28** — Check: `app/knip.jsonc` recognizes the existing standalone Rekindle entry and Vite config from the approved album baseline, because the preview is a real entry point. No source path is excluded and no unused-code check is disabled.
- **2026-11-28** — Check: `app/tsconfig.node.json` includes the existing standalone Vite config from the approved album baseline, because it must be type-checked. No compiler option or checked file is removed.
- **2026-11-28** — Assumed: keep pending edits per memory and offer an explicit Use latest saved version action after a conflict, because the approved recovery must preserve words and let the user continue.
- **2026-11-28** — Assumed: use an isolated static flow preview with no database bindings, because the standard preview script reports no staging database configuration. The existing design preview remains unchanged.
- **2026-11-28** — Assumed: keep the later globe handoff separate after it became available, because the user had already chosen the sample-story list for this build.
