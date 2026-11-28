# Record Cantonese stories and translate them

**Status:** planned — speech service access needs verification

## Why
The album can keep typed stories but cannot keep a family member’s voice. Let a grandchild record a Cantonese story on a phone, check the words, and read it in English.

## What Changes
- Record a Cantonese story, stop, and play it back before keeping it. Offer an audio file when the microphone cannot be used. Keep the typed story option.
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
- **Speech service access**: Needs you. The existing Cloudflare credential is present, but its AI catalogue request returned 403. Verify Workers AI access before implementation; do not replace real processing with sample results. If account action is required, use [Cloudflare’s dashboard](https://dash.cloudflare.com/).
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
