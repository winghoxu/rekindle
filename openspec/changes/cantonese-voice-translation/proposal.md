# Record Cantonese stories and translate them

**Status:** in-progress

## Why
The album can keep typed stories but cannot keep a family member’s voice. Let a grandchild record a Cantonese story on a phone, check the words, and read it in English.

## What Changes
- Improve the phone layout with a clear recording step, calmer controls, and room to read Cantonese. Record a Cantonese story, stop, and play it back before keeping it. Offer an audio file when the microphone cannot be used. Keep the typed story option.
  ```page
  Before: pages/before.html
  Ready: pages/ready.html
  Recording: pages/recording.html
  Review audio: pages/audio.html
  Microphone unavailable: pages/microphone.html
  ```
- Turn the recording into editable Cantonese text, then translate the checked text into English. Keep the original voice and words. Show when a translation needs an update.
  ```page
  Processing: pages/processing.html
  Review words: pages/transcript.html
  English translation: pages/translation.html
  Translation needs update: pages/stale.html
  Processing failed: pages/error.html
  ```
- Save the voice, words, and translation on this device. Open them from the album later. Use the same link on a phone, with controls that fit the small screen.
  ```page
  Before memory: pages/before-memory.html
  Saved memory: pages/saved.html
  Save failed: pages/storage.html
  ```

## What the build needs
- **Latest album**: Ready. Extend the album in its current workspace and keep its artwork, filters, and typed drafts.
- **First language**: Ready. Cantonese speech. English output and storage on the current device are the proposed defaults.
- **Speech service access**: Ready. An isolated Worker with an AI binding returned a real Cantonese-to-English translation. The existing deployment credential works; no new API key is needed. Audio accuracy remains a build acceptance check.
- **Phone link**: Ready. The existing preview responds over HTTPS. The build must check recording on a real phone; this planning host could not run browser automation.

Non-goals: shared family storage, accounts, voice cloning, spoken English output, live interpretation, public sharing, and automatic recipe extraction.

## Capabilities
### New Capabilities
- `voice-memories`: Record, review, transcribe, translate, and reopen a local voice memory on a phone.
### Modified Capabilities
None. The earlier family-album plan remains intact.

## Impact
Extend the Rekindle React mini app and its standalone preview deployment. Add local audio storage and bounded server processing routes. No shared family database is added. Existing drafts remain readable.

## Decision log
- **2026-11-28** — Asked where to continue → chose to extend the latest album in its existing workspace.
- **2026-11-28** — Asked which spoken language comes first → chose Cantonese.
- **2026-11-28** — Assumed: translate into English and keep recordings on this device, as proposed before the user requested this plan.
- **2026-11-28** — Assumed: keep all parts in one change, because phone recording, text review, and translation form one memory flow.
- **2026-11-28** — Assumed: use the existing Cloudflare host with server-side AI processing, subject to service access and Cantonese quality checks; browser speech recognition alone has limited support.
- **2026-11-28** — Assumed: limit a recording to two minutes and 10 MiB, so the first phone flow has bounded processing and storage costs.

- **2026-11-28** — Asked to improve the UI before building, then to build it → retain Ember’s artwork and red-and-cream palette; polish the recording and reading flow before implementation.

- **2026-11-28** — Assumed: use the verified Workers AI binding. A controlled request returned “Add a little salt and stir-fry slowly.” from Cantonese; the earlier catalogue refusal concerned token scope, not runtime access. No token permissions changed.

- **2026-11-28** — Check: `app/knip.jsonc` retains the album’s standalone entry and Vite configuration so unused-code analysis follows both app entry points; no ignore pattern or threshold is relaxed.
- **2026-11-28** — Check: `app/tsconfig.node.json` includes the album’s standalone Vite configuration in type checking; no existing file or compiler check is removed.

- **2026-11-28** — Check: 860 unit tests, 20 runtime tests, 100% coverage, lint and types pass after two review fixes. No check was weakened. Review found no remaining issue. The standard preview script cannot run because staging has no database; use the planned isolated album preview. Actual speech samples contain word errors; Cantonese quality and physical phone checks remain open, so release is blocked.

- **2026-11-28** — Check: live acceptance found and fixed M4A MIME handling. 862 tests and 20 runtime tests pass with full coverage; independent review is clear. The HTTPS preview passed upload, processing, translation, save/reload/playback and layout checks. See [acceptance](acceptance.md) for the unresolved speech accuracy, physical phone and remote gate checks. The credential scan passed for the API token; the account ID is a public identifier already in the baseline memory configuration, not an authentication secret.
