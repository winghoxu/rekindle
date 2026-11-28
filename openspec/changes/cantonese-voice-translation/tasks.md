# Tasks

## 1. Resolve service prerequisite
- [x] 1.1 Verify Workers AI account and binding access, input format support, available quota and usage controls; record evidence resolving the planning 403 before implementation. If human action is necessary, provide its account link and stop dependent work.

## 2. Recording and local persistence
- [x] 2.1 Add recorder/upload state handling and tests for permission refusal, supported formats, stop/unmount cleanup, interruption and size/duration limits; completion evidence is the authored coverage plus final test results.
- [x] 2.2 Add atomic IndexedDB audio/metadata storage with non-destructive reads of existing text drafts, object URL cleanup and recovery controls; author reload, quota failure and legacy draft tests and update app/REKINDLE.md with local storage limits.

## 3. Processing and deployment
- [x] 3.1 Add scoped AI environment support and bounded transcribe/translate handlers for full app and standalone preview; author contract tests for validation, provider failures, silence, cancellation, timeout, oversized input and no-store responses.
- [x] 3.2 Configure isolated preview Worker assets and AI binding, rate limits and inference kill switch; author rate-limit tests and document activation, quota checks and rollback without exposing credentials.

## 4. Phone interface
- [x] 4.1 Extend Add a memory and detail views to match approved pages with recording, playback, editable transcript, translation revision handling and local save states; author tests for late responses, stale translation, focus/status and failed saves. Keep metadata fields and existing album behavior.
- [x] 4.2 Add non-private Cantonese acceptance fixtures and expected meanings, including colloquial speech, a food name, a quantity, code-switching and silence. Document that automated results need human review; no fixture is used as a production response.

## 5. Final checks and preview
- [x] 5.1 Run required app checks, lint, type checking and both app/standalone builds after all source and test authoring; fix failures without weakening checks. Record results.
- [ ] 5.2 Run /save after implementation for the required gate and deployed preview; verify real transcription and translation preserve the fixture's meaning and quantities. Block release if Cantonese quality or service access fails.
- [ ] 5.3 Verify the HTTPS preview at 320, 390 and 430 pixels and desktop width; check real iOS Safari and Android Chrome microphone permission, capture, playback, interrupted recording, translation, reload persistence and errors. Record device/browser evidence and clearly name any check that could not run.
- [x] 5.4 Build the preview review page and provide its working phone link; verify that old typed drafts and sample memories still work and no secrets or submitted audio/text appear in responses or logs.

## Local implementation evidence

2026-11-28: Required local check completed with `LOCAL_CHECKS=pass`. The full suite passed 854 tests and 100% statements, branches, functions and lines; 20 runtime tests passed. Lint, TypeScript, unused-code and duplication checks passed. Both `build:rekindle` and `build:app` passed. These are local pre-checks, not the publishing gate. Tasks 5.2–5.4 remain for deployed and phone acceptance.

Evidence: [preview checks](acceptance.md). Tasks 5.2 and 5.3 remain open for Cantonese quality, physical phone acceptance and the remote gate.
