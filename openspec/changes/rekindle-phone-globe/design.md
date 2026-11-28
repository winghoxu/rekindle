# Design

## Context
The existing React app has welcome, album, memory details and local text drafts. See proposal.md for scope. The original album is now archived; this follow-up changes the existing `family-album` capability in the same workspace.

Figma file `6jy0mqTrpI3dMA0h1hyL8g`, Phone page `15:4`: welcome `28:623`, globe `17:77`, globe/list `17:113`, album `35:459`, filters `35:535`. The user’s later font and minimal-style request overrides Figma’s type and decorative treatment, not the discovery flow. Saved screenshots are references, never production page assets.

## Goals / Non-Goals
Use the current app and standalone entry. Preserve all existing draft fields, validation, storage keys, error handling, combined filters and detail return behavior. Integrate the existing voice-processing service and local recording from the voice branch. Do not add public uploads or privacy claims.

## Visual direction
A family recipe notebook: warm cream, restrained red, plated food and open space. Use Intel One Mono regular (400) for reading and bold (700) for headings, selected controls and primary actions. Replace Merge One, Inter and Caveat inside Ember, including quotes; retain system fallback for missing scripts such as Chinese. Do not style the workspace shell. Self-host the official regular and bold WOFF2 files and OFL license; no synthetic bold. Source: https://github.com/intel/intel-one-mono/releases/tag/V1.5.0.

Use 30px/1.2 phone titles, 20px section titles, 15–16px/1.55 body, 12–13px short metadata. At 320px reduce headings to 27px and allow natural wrapping. Use 24px phone gutters (20px on small phones), a 4px spacing scale, 48px main controls and visible focus states. Body text is dark brown; red identifies actions and active state. Use thin dividers and avoid nested cards, shadows, pills for every filter, decorative badges and dense uppercase labels. Bold creates hierarchy without making all text heavy.

Keep existing plated food images, with generous image space in welcome/details and compact images in timeline/list rows. Avoid new photography and AI assets. The supplied images inspire composition and spacing, not copied graphics. Reference: https://www.emmasun.design/jia-mi. Use the user’s other two supplied references for thin rules, editorial alignment and restrained labels. Design guidance: Unslop by Damir Sokolovsky, https://github.com/heydamir/unslop, CC BY 4.0.

## State and navigation
Replace the album boolean with explicit welcome, globe, list and album views. Keep detail origin, collection, query, selected place and album filters when opening and closing a memory. Welcome primary opens the globe; secondary opens the album. Bottom navigation provides Globe, Family and Add draft. Do not show dead Record/Me tabs. Add draft reuses the current local form, clearly named. Use browser back or an equivalent route history so back restores the prior screen instead of resetting the app.

Globe and list share one collection/query selector and result set. Family means sample family plus local drafts; Explore means explicit public-demo sample records only. Local drafts never enter Explore. Extend sample metadata with stable place IDs and latitude/longitude. Unlocated drafts remain visible in the family list; show an unplaced count/link rather than inventing coordinates. Use the same memory IDs in pin selection, list and details. Search filters across place, dish and person; a selected place narrows the visible memories with a clear reset. If results remove the selection, clear it and show the available matches.

## Globe
Render a projected SVG sphere with local world geometry and pins. Keep cream land, fine meridians and red selected pins close to the Figma reference. Use a small projection library if needed; choose and pin it during implementation after checking the existing stack. Prefer this to a WebGL scene because there is no lighting or 3D asset requirement, and accessible DOM controls remain simple. It is a real rotating view: horizontal drag changes longitude, buttons provide equivalent rotation, back-side pins are hidden, and a tap selects a place. Allow page scrolling on vertical touch movement; distinguish drag from pin activation. No auto-spin. Reduced motion makes state changes immediate.

Use checked-in, licensed land geometry; do not depend on remote map tiles or paid APIs. The static globe screenshot in the planning pages is a visual reference only. The build must replace it with the interactive projection. Render a list fallback if geometry cannot load. No skeleton is needed for synchronous local sample data; show a short loading state only if an implementation resource actually loads asynchronously.

## Album filters
The phone uses a separate filter sheet/screen. Opening copies applied filters to a draft. Person, year and dish retain the current single-value semantics. Apply commits together; Close or Escape cancels pending edits and restores focus. Clear resets pending values; Apply confirms them. Search remains inline. Preserve newest-first grouping and jump-to-year; use compact rows with plated thumbnails, title, person/date and an Open memory action rather than fake Listen labels.

## UX
### Use-case brief
A family member on a phone finds a recipe by place or person and opens its story. Done means reaching the memory and returning without losing context. Occasional browsing is assumed. Empty results, missing coordinates and globe failure have list/reset exits.
### Flow
Welcome → globe → choose place or search → memory → back. Globe ↔ list keeps collection/query. Family → filters → Apply → memory → back. Add draft → save locally → album. Explore contains sample content only.
### Hierarchy
Welcome: Explore the globe. Globe/list: open the selected memory. Filters: Show memories. Draft: Save draft. Large food and the globe supply visual interest; controls stay quiet.
### Components
Reuse Button, Input, Label, Dialog and existing form validation. Use Lucide icons consistently. New local components: phone navigation, memory row, collection switch, globe projection and staged filters. Keep styles in app/src/index.css with semantic Ember tokens. Do not modify generated UI primitives.
### Review
See review.html: item 1 welcome, item 2 globe/list/Explore, item 3 empty/failure, item 4 album/filters/details/draft. HTML pages are static appearance studies; links navigate between examples, but search, filtering and rotation are specified for the build. Before pages reconstruct current source because live capture was unavailable. Figma screenshots remain in pictures for comparison.

## Verification and limits
Compare at 390×844 against Figma structure and updated HTML typography/layout. Also check 320, 360, 430 and 1440px widths, 200% zoom, keyboard-only operation, long names, reduced motion, safe-area bottom padding and focused inputs above the keyboard. No horizontal overflow or hidden content behind tabs. Check actual computed Intel font faces and bold weight, not fallback monospace. Include contrast checks.

Author tests for shared query/collection, place selection, unlocated drafts, Explore isolation, detail return and staged filter apply/cancel. Reuse existing filter/storage tests. Run lint, TypeScript, relevant tests, full required repo checks and the standalone build after implementation. /save owns the checkpoint and available CI gate. /verify checks the isolated preview with phone interactions and screenshots. No production publish is part of planning or preview.

Chrome cannot launch here because libcups.so.2 is absent. Resolve the host browser dependency or use a connected browser during implementation; do not claim visual verification until a browser run succeeds. Prototype link and asset checks can run now.

## Risks / Trade-offs
Monospace uses more width → short copy, natural wrapping and small-phone checks. Static Figma has more tabs than the demo supports → keep only working destinations and label local drafts. SVG geometry can increase asset size → simplify local geometry while preserving a recognisable world outline. Existing voice work may touch navigation → integrate only working destinations and do not overwrite that work.

## Rollback
No data migration. Keep existing draft storage format; reverting UI and sample metadata leaves stored drafts readable.

## Combined preview integration
Use current Intel One Mono styling and globe as the visual base. Port implemented behavior from `89e9479` (voice) and `281245c` (simplified flow), reading their source and tests; do not overwrite this App with either branch wholesale. Keep common ancestor album artwork and catchphrase. Preserve storage keys and extend the memory schema to accept optional story details, voice metadata and discovery metadata together. Editing text must retain voice references. Local records must never appear in public Explore. Preserve unknown dates as an undated group. Keep pending input and conflict recovery. Audio stays in IndexedDB; only explicitly requested processing reaches the existing Worker AI API. Use the existing standalone voice Worker configuration for the approved preview, retaining rate limits, request bounds, no input logging and error handling. Production configuration and the release gate stay unchanged.

### Combined UX
Keep existing welcome layout. Returning users open family memories. Add a memory offers writing and voice capture within the same minimal styling. Writing requires only the story; optional details can be added later. Recording/upload leads through review and explicit translation to save, then detail playback. Back restores filters, discovery and unfinished text. Errors preserve user input. Transcript accuracy must not be represented as guaranteed.
