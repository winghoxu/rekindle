# Tasks

## 1. Ember visual system and phone shell
- [x] 1.1 Inspect current Figma nodes with design context and screenshots, then implement the review pages’ user-approved font/style overrides. Verify all static artwork slots against those references.
- [x] 1.2 Add official Intel One Mono regular/bold and OFL license to app assets; scope tokens to Ember. Update welcome, album, details and drafts with the shared typography and spacing. Verify computed font weights and no workspace-shell style change.
- [x] 1.3 Replace the album boolean with explicit view/history state and phone bottom navigation. Preserve existing local draft fields, validation and persistence. Author navigation/return regression tests alongside the code; expected behavior is recorded in the spec.

## 2. Globe and list discovery
- [x] 2.1 Add stable location metadata and explicit sample collection membership; implement shared query/collection/place selectors. Author tests for matching IDs in globe/list, missing coordinates and local drafts excluded from Explore.
- [x] 2.2 Add locally licensed globe geometry and SVG projection with touch drag, rotation buttons and selectable visible pins. Verify no auto-spin, vertical page scroll, drag/tap distinction and reduced-motion behavior. Document geometry provenance and any pinned dependency.
- [x] 2.3 Build list, selected memory, empty results and globe-failure fallback. Author interaction tests for view switches and returning from details with context intact; all matching memories must remain reachable without map gestures.

## 3. Phone album and filters
- [x] 3.1 Build compact timeline rows with existing plated artwork and a separate staged filter screen. Use existing single-value person/year/dish semantics. Author tests for Apply, Close/Escape, Clear, focus return and preserved search.
- [x] 3.2 Update app/REKINDLE.md with globe/list behavior, local-only data limits, font/geometry licenses and preview instructions. Verify it makes no audio, sharing or access-control claims.

## 4. Integrated checks and preview
- [x] 4.1 Run npm run lint, TypeScript, relevant app tests, all required repo checks and npm run build:rekindle after source and test authoring is complete. Fix failures without weakening checks.
- [x] 4.2 Resolve the browser launch issue or use a connected browser, then compare the built screens at 390×844 with the updated review pages and Figma flow. Verify 320/360/430/1440 widths, 200% zoom, keyboard use, touch, long text, font loading, contrast, safe areas and reduced motion; capture real screenshots.
- [ ] 4.3 Run /save after implementation for the required checkpoint and CI gate, then update the isolated preview through the existing preview workflow. Run /verify on search → pin/list → memory → back, filters apply/cancel and local draft isolation. Record the preview link and evidence; leave production publishing for approval.

## Preview evidence — 2026-11-28

- Saved implementation: `a9c70b6fc7fb281a42aee84a29fc53d94c8174cf`; review: no remaining findings.
- Preview: https://rekindle-design-preview.xujohn01.workers.dev ; Worker version `9e4ca6d7-a21d-4a38-9f0e-37f056d74e75`.
- Local checks passed: 822 app tests, 19 runtime tests, 100% coverage, lint, types, duplicate/unused-code checks, repository proof/target/wiki/skills/payload checks and standalone build.
- Browser checks passed: Intel One Mono loaded at weight 700; regular body font; welcome, globe, list, album and filters; no horizontal overflow at 320/360/390/430/1440; 200% CSS zoom; search → detail → back preserves query; filter cancel restores focus and does not apply, apply filters; globe pin/rotation/real pointer drag; vertical pan enabled; reduced motion has no active animations; local draft saved and excluded from Explore.
- Remaining acceptance limits: no physical touch device or notch safe-area check; full long-text/contrast audit not completed. These keep 4.2 open.
- Checkpoint pushed to PR #2, but no remote checks appeared. `SAVE_GATE_RESULT=UNKNOWN`. Task 4.3 stays open until the remote gate can be verified. Standard preview helper has no staging database; used the existing isolated static design preview. Production was not published.

## Restored preview acceptance

The user selected the Intel One Mono phone/globe version and requested shipping. Restored Worker version `9e4ca6d7-a21d-4a38-9f0e-37f056d74e75`, asset `rekindle-rYdnuIj0.js`. Additional browser checks passed: horizontal touch rotates globe; vertical touch scrolls; maximum-length fields at 320px do not overflow; all six screens have no automated WCAG A/AA violations; contrast checks pass; dialog focus stays inside and Escape closes; simulated 34px safe-area padding leaves content clear of navigation. Physical iOS hardware and CJK fallback glyph rendering remain unverified; browser emulation does not prove them. These limits do not indicate a failed requirement. Task 4.3 awaits the remote gate. User reports Actions enabled; save updated evidence to trigger a new run.

- CI repair: regenerated project binding types, added typed optional binding contracts, and kept memory exclusions. Compilation, 42 focused regression tests and all shared local checks pass. Remote checks now run; awaiting the repair run.

- Staging prerequisite repair: provisioned an isolated staging database and configured the branch Worker without schedules or memory bindings. Exact branch build and binding parity pass; independent review: none.

## 5. Combined branch features — preview only
- [x] 5.1 Integrate story-first capture, optional details, title suggestion, local editing, returning-user navigation, unfinished input and conflict handling. Add integration regression tests while preserving mono design, globe, filters and tagline.
- [x] 5.2 Integrate recording/upload, transcript editing, English translation, local audio storage/playback and existing bounded server processing. Preserve data compatibility and exclude drafts from public Explore. Port and adapt relevant tests without dropping meaningful coverage.
- [x] 5.3 Run local checks and standalone build, fix integration failures without weakening checks, and obtain independent review.
- [x] 5.4 Deploy the combined build to the existing approved preview. Verify phone layout, globe/list, story create/edit/reload, voice upload/review/save/reload/playback and error states. Record known voice-quality and physical-device limits.

- Combined build checks, 2026-11-28: full `npm test` (100% coverage) and `npm run build:rekindle` pass. Independent review found two navigation faults: a dead first Back press, and voice save opening the album instead of the saved memory. Both are fixed, with regression tests. The reread found none. The person then approved the preview upload.
- Combined preview, 2026-11-28: Worker version `8d716809-9287-42e9-8da3-154cabee75b1` at https://rekindle-design-preview.xujohn01.workers.dev. Headless Chromium at 390×844 passed: welcome tagline, no horizontal overflow, globe and list. Story create, edit and reload passed. Voice upload, save to detail with playback, reload playback and browser Back passed, and Back did not reopen the voice form. Local memories are absent from Explore. Live Cantonese-to-English translation returned "Grandma makes dumplings every New Year, adding a little salt." A speechless tone shows the honest "No clear speech" error. The browser fix hides an empty story quote on audio-only memories. Limits: no real spoken audio was transcribed, there was no physical phone or microphone, and CJK glyphs need system fonts in the test browser.
