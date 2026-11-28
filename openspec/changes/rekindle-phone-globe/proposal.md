# Simplify the phone design and add the globe

**Status:** in-progress

**Branch:** rekindle-phone-globe-build

**Open questions:** none

## Why
The current site opens a family album, but the Figma phone design centres on a globe and uses different navigation and layouts. Keep the Figma phone flow, with Intel One Mono, bolder headings and a simpler style based on the supplied food and recipe references. Preserve the working album and local drafts.

## What Changes
- Combine voice capture and simpler story capture with the approved mono phone design. Keep the globe and the exact welcome tagline. Returning visitors open their album; new visitors keep the approved welcome.
  ```mermaid
  flowchart TD
    Album --> Add[Add a memory]
    Add --> Write[Write a story]
    Add --> Voice[Record or upload]
    Voice --> Review[Review transcript and translation]
    Write --> Save[Save on this device]
    Review --> Save
    Save --> Detail[Read, listen and edit details]
    Album --> Globe[Explore globe or list]
  ```
- Use Intel One Mono throughout, with bold headings and key actions. Make the globe the main welcome action and keep a clear album link. Use warm cream, red accents, plated food and more space.
  ```page
  Before: pages/before-welcome.html
  After: pages/after-welcome.html
  ```
- Add the globe with selectable places, touch rotation, search, and Your family / Explore sample collections. Switch to a list without losing the search or selected collection. Open a memory and return to the same place.
  ```page
  Globe: pages/after-globe.html
  List: pages/after-list.html
  Explore: pages/after-explore.html
  ```
- Keep a clear way forward when search finds nothing or the globe cannot load.
  ```page
  No results: pages/after-empty.html
  Globe unavailable: pages/after-map-unavailable.html
  ```
- Simplify the phone album with compact timeline rows, bottom navigation and a separate filter screen. Use thin dividers and fewer boxes. Keep the food on its illustrated plate, working details and local drafts. Apply filters together; Close leaves the previous filters unchanged.
  ```page
  Before: pages/before-album.html
  Album: pages/after-album.html
  Filters: pages/after-filters.html
  Memory: pages/after-detail.html
  Local draft: pages/after-draft.html
  ```
- Check the phone flow against Figma and the look against these updated review screens, then check smaller phones, desktop, keyboard use and reduced motion. Keep recording and translation actions connected to the existing service. Do not imply accounts, public sharing or shared family storage.

Non-goals: Ask the cook, real public sharing, accounts, and shared family storage. Integrate the implemented voice and simple capture branches into the approved preview; do not claim unimplemented features.

## What the build needs
- **Figma references**: Ready, the team Figma Phone page and five saved screen references.
- **Existing website**: Ready, existing album code, plated food images, brand fonts and sample memories in this workspace.
- **Fonts**: Ready, official Intel One Mono regular and bold web fonts with their license are included in the review assets.
- **Sample data**: Ready, local sample data; no new service key is needed.
- **Preview hosting**: Ready, the existing isolated preview address is recorded. Recheck deployment access and browser setup during the build. Live browser capture here failed because Chrome lacks a system library; the Before pages are labelled source reconstructions.

## Capabilities
### New Capabilities
None.
### Modified Capabilities
- `family-album`: Add globe/list discovery, staged phone filters, consistent Intel One Mono styling and phone navigation. Preserve existing browsing, details and local draft promises.

## Impact
Existing React mini app and standalone entry, shared styles, local sample location data, exported globe artwork, Intel One Mono fonts and phone navigation. No database migration or external service integration.

## Decision log
- **2026-11-28** — Asked: build the Cloudflare page → user chose to build now.
- **2026-11-28** — Assumed: start with the approved album and welcome flow, with sample content, because no family backend has been defined.
- **2026-11-28** — Assumed: use the existing Cloudflare Worker hosting for this page, because the project is already configured as rekindle.

- **2026-11-28** — Asked: apply https://github.com/heydamir/unslop and show plates and food images → use the added Figma food assets and polish the existing album.
- **2026-11-28** — Assumed: retain the existing brand, timeline, filters and local draft behavior. Use matching food images only; memories without a matching photo retain the plate illustration.

- **2026-11-28** — Asked: put the food on a plate → edit the supplied food images onto the red illustrated plate and remove the small plate badge.

- **2026-11-28** — Asked which scope to explore → chose phone layout and a working globe/list with sample memories first.
- **2026-11-28** — Asked where the follow-up belongs → chose the existing Rekindle family album work.
- **2026-11-28** — Asked whether to plan → chose to prepare the changes and checks for review.
- **2026-11-28** — Assumed: preserve local drafts and plated food assets, because they already work and the request changes phone layout and discovery.
- **2026-11-28** — Assumed: unavailable recording, account and audio actions use honest demo labels or are omitted; no dead controls or implied privacy, because those services are outside this scope.
- **2026-11-28** — Assumed: use a projected globe with touch and button rotation plus a list fallback, because it supports the designed globe without requiring a heavy 3D scene.

- **2026-11-28** — Asked for Intel One Mono, more bold, better flow and a minimal style with three visual references → use one type family, bold hierarchy, thin dividers, warm cream and plated food across the app. This takes priority over the earlier Figma font choices.
- **2026-11-28** — Assumed: apply the style to Ember phone and desktop, details and drafts, but not the surrounding workspace. Figma still defines the main flow.
- **2026-11-28** — Assumed: make Explore the globe the welcome primary action and Open family album secondary, because discovery is the main missing phone feature.
- **2026-11-28** — Assumed: continue in the follow-up folder retained in the same workspace after the original album was archived during planning; do not modify the shipped record.
- **2026-11-28** — Build: read current full Figma context and screenshots for all five named phone nodes. The approved minimal review pages override their decorative artwork and font treatments. Existing plated food fills the approved welcome, list and detail slots. The globe uses Natural Earth 5.1.2 public-domain geometry with pinned d3-geo 3.1.1; no screenshot is used as a production map.
- **2026-11-28** — Build: all source and regression tests were authored before local checks. Visual, font-computed-style and touch acceptance remain with the preview check.

- **2026-11-28** — Asked: build it → built the approved phone and globe scope. Preserved the parallel session’s exact welcome eyebrow, “Memories that don’t go cold”. Review fixes keep unlocated drafts reachable and verify drag/tap behavior directly.

- **2026-11-28** — Verified: local checks and isolated preview browser journeys pass. Remote checks did not start for PR #2, so the gate remains unverified and publishing is blocked. Physical touch/safe-area and full long-text/contrast checks remain open.

- **2026-11-28** — Asked: restore the earlier Intel One Mono globe design, then ship it; restored its exact preview version. Additional browser acceptance passed, with hardware/CJK limitations recorded in tasks. User reports enabling Actions; save this evidence to trigger checks.

- **2026-11-28** — Assumed inside shipping: repair the shared optional binding types after the first enabled CI run and one rerun both failed. Wrangler regenerates types from this project, which has no live-line or memory bucket binding. Keep optional services fully typed, retain mini-app memory exclusions, and use the optional owner policy type. Regenerated declarations and all existing checks pass locally; no check was loosened.

- 2026-11-28: The enabled remote build required a staging environment. Added a separate rekindle-staging Worker and database, without memory bindings or schedules. Production is unchanged. Exact branch build and binding parity pass; independent review found no issue. No checks were weakened.

- **2026-11-28** — Asked: bring together all other branch features into the preview. Integrate voice branch `89e9479` and simplified capture branch `281245c` with this design. Other branch tips are ancestors or plan-only. Preserve existing stored memories and audio, staged filters, globe, local-only drafts and exact tagline. Update the existing preview, not production. Voice quality and physical-device limitations remain explicit.

- **2026-11-28** — Built and checked the combined preview. Review found two navigation faults: a dead first Back press, and voice save opening the album instead of the saved memory. Both were fixed with regression tests. The live check found an empty quote on audio-only memories; the quote is now hidden. The person approved the preview upload and asked to publish.
