# Rekindle design preview

The Ember family album is available inside the workspace at `/apps/rekindle/`.
The standalone version serves the same component without the workspace frame.

```bash
cd app
npm ci
npm run build:rekindle
```

The static output is `app/dist-rekindle/`. It can be served by Cloudflare Pages
or a Cloudflare Worker with an assets binding and single-page application fallback.
The preview uses sample memories. Added text drafts stay in browser storage on
that device and origin. Voice and translation use the processing Worker described
below. There is no shared family database or account sync.

The artwork in `public/rekindle/` was exported from the team's Figma Page 1
artwork components in file `6jy0mqTrpI3dMA0h1hyL8g`.

Current isolated preview: https://rekindle-design-preview.xujohn01.workers.dev

Merge One and Caveat fonts are self-hosted under their included OFL licenses.

The visual polish follows [Unslop by Damir Sokolovsky](https://github.com/heydamir/unslop),
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Its guidance is adapted to Ember's existing cream, red, fonts and plate artwork.
Food photos come from the team's Figma file. They illustrate sample dish types;
local drafts keep the drawn plate and do not imply an uploaded family photo.
The `dumplings-plated.png` and `tomato-eggs-plated.png` assets are generated edits
of the Figma food photos and red illustrated plate. They show the food directly
on the plate. The original exported assets are kept beside them.

## Voice memories

Record Cantonese for up to two minutes, or upload WebM, MP4, MP3, WAV or Ogg
(up to 10 MiB). Recording uses the browser microphone only after a tap. Backgrounding
stops capture. Audio and words remain on screen if processing or saving fails.
Transcription sends the chosen audio to Cloudflare Workers AI. Translation sends
the reviewed words. Correct machine results before using them. English is marked
out of date after the original words change. Requests can be cancelled; provider
inference already started may still finish and count against the account allowance.

New voice memories and translated text are committed atomically to IndexedDB.
Old typed drafts remain in localStorage and are read without migration. Both stores
belong to this browser and origin. Clearing site data removes memories; another
phone, browser or preview origin does not share them. Download audio and copy
words for a separate backup. Storage failures keep the unsaved form open.

## Isolated processing preview

Build `npm run build:rekindle`, then deploy with
`npx wrangler deploy --config wrangler.rekindle.jsonc`. The config uses only static
assets, Workers AI and a rate-limit binding, with no business database or secret.
It retains the existing preview hostname so stored drafts stay accessible.
The full app registers the same `/apps/rekindle/api/transcribe` and `translate`
handlers. Its `VOICE_ENABLED` defaults to `false` until release acceptance passes.
The isolated preview enables processing for acceptance. Set `VOICE_ENABLED=false`
to stop inference without touching local memories. Restore a prior Worker version
for rollback; never clear browser storage during rollback.

Before enabling inference, check the account Workers AI usage and free allowance
in the Cloudflare dashboard. This account uses the free allowance; exhausting it
must return a recoverable processing error. Do not upgrade to paid usage as part
of a deployment. The binding limits each IP to five requests per minute (Cloudflare
rate limiting is approximate and per location). The page sends one request at a
time. Encoded and decoded byte limits and rate limits are checked before inference.
The client checks duration, but its reported duration is not a trusted server limit.
Whisper's decoded duration must be present and at most 120 seconds before a transcript
is returned. This check happens after inference; an overlong compressed file may
consume inference allowance before rejection. The Worker has no audio decoder.
Output and a 60-second server wait are bounded; timeout does not stop provider work. Browser origin is
checked but is not authentication. Public preview access is not private storage.
No submitted audio/text is stored or logged by these handlers. Logs are off for
the isolated preview. Model IDs can be changed through the two VOICE_*_MODEL vars.

Cantonese quality and real phone recording are release checks. See
`tests/fixtures/rekindle-cantonese.md`; a passing mock test is not language evidence.
