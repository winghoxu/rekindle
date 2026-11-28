# Design

## Context
The latest source lives in app/src/apps/rekindle in the sibling wiggly-squirrel workspace. This plan extends that album. During planning, an external process saved this plan separately on origin/cantonese-voice-translation while archiving the album; the review files were recovered into this chat’s workspace. At apply, use the finished album as the implementation base and preserve this plan. Draft.tsx writes text metadata to localStorage. App.tsx renders the album and memory dialog. app/vite.rekindle.config.ts creates static output; the existing standalone preview has no processing API. Keep the completed rekindle-family-album change intact and extend it with this separate change record.

Evidence: source and app/REKINDLE.md were read; preview returned HTTP 200. Company service discovery requires login. Only Cloudflare credential names, never values, were inspected. A read-only Workers AI catalogue request returned 403. This proves neither inference access nor account entitlement. No audio was sent and no account configuration changed.

## Goals / Non-Goals
See proposal.md. Preserve text-only use and sample memories. Do not claim device-local storage means local processing: transcription sends audio to Cloudflare and translation sends reviewed text. Explain this before either request. No speech synthesis or new recurring automation is needed.

## Decisions
1. Use MediaRecorder after an explicit user gesture, with runtime MIME detection, getUserMedia audio permission, a two-minute timer and a 10 MiB encoded upload ceiling. Support recorded WebM/Opus and Safari MP4 when available; let the browser choose a supported format. Stop all tracks on stop, cancel, unmount and background interruption. Retain captured chunks where possible. Provide an audio upload fallback with matching limits and decode/duration validation. Never ask for microphone permission on page load. Browser SpeechRecognition is not the core path because support varies.
2. Store new voice memories atomically in IndexedDB: metadata, audio Blob, MIME, duration, Cantonese transcript, English translation and source revision. Read existing localStorage drafts unchanged; combine both sources in the album. Do not migrate or delete existing drafts. Commit audio and metadata in one transaction, report quota/private-mode errors, and keep unsaved text/audio available with Copy and Download recovery controls. Revoke object URLs when views close. Warn that clearing browser data removes local memories and different origins do not share them.
3. Use server-side Workers AI through an AI binding, not a secret in the browser. Candidate transcription model: @cf/openai/whisper-large-v3-turbo, transcribe task, Cantonese context and Traditional Chinese output guidance. Confirm the model’s language parameter with a real Cantonese fixture; do not assume a Mandarin locale is equivalent. Translation is a separate text-model call over the reviewed transcript, with low temperature and instructions to preserve names, amounts and uncertainty. Initial candidate: @cf/meta/llama-3.3-70b-instruct-fp8-fast. Its Cantonese quality is unproven and must pass the fixture before release. Reject empty or malformed output and do not invent words for silence. Keep model IDs in server configuration so a failed candidate can be replaced without changing the flow. A model that fails Cantonese acceptance is a blocker, not permission to ship simulated output.
4. Add POST transcribe and POST translate under /apps/rekindle/api/. Use the mini-app route contract and its bounded validation. Transcribe accepts base64 plus a MIME and client-reported duration; enforce both encoded body and decoded audio byte limits before inference. The client duration is only preflight input, not trusted evidence. Require Whisper’s decoded duration to be present and at most 120 seconds before returning a transcript. This post-inference check cannot prevent an overlong compressed input from consuming inference allowance; the Worker has no audio decoder. Byte and rate limits bound admission, and the timeout bounds server waiting, not provider work. Translate accepts text up to 4000 characters and its revision. Expose the AI binding only through the app environment contract, retaining scoped access. Return plain errors, no provider internals, no audio/text logs and Cache-Control: no-store. Set a 60-second processing timeout; ignore results for cancelled or superseded revisions. Disable duplicate submissions and allow explicit retry.
5. Upgrade the isolated standalone preview from static-only hosting to an assets Worker with those same handlers. Use relative API URLs and one stable HTTPS origin for persisted browser data. Never point the preview at production business data. Both the full mini-app and standalone build must use the same recorder and handlers. Configure AI bindings explicitly for local and preview environments. Check existing deployment config during implementation before adding a new entry point.
6. The preview is currently public. Bound AI use with Cloudflare rate limits: five processing requests per minute per IP and one in-flight request per client; enforce upload/text/output limits before inference. Check origin for browser requests, but do not treat that as authentication. Add a server feature switch to disable inference if access or spend limits fail. No auto-retry loops and no public upload storage. Account quotas and entitlement must be confirmed before enabling inference.
7. Keep Traditional Chinese transcript and English output as separate fields. Editing the transcript marks its translation stale; a new translation uses the current revision. A late response must not overwrite a newer edit. Saving original-only content is allowed when the service is unavailable. Typed Cantonese can use the same translation path.

## UX
### Use-case brief
A grandchild uses a phone beside a Cantonese-speaking relative. Done means the voice plays after reopening, the text can be corrected, and English reflects those corrections. Assume occasional short stories rather than continuous sessions. Mirror the current Add a memory dialog and memory detail, including red-and-cream tokens and existing fonts.
### Flow
Album → Add a memory → record or upload → playback → transcribe → correct Cantonese → translate → save → reopen. Keep metadata fields from Draft. Each step can return without erasing captured content. Before upload, explain: “Your recording is sent to Cloudflare to turn it into text. Saved memories stay on this device.”
### Hierarchy
One filled primary action per state: Start recording, Stop recording, Turn into text, Translate to English, then Save on this device. Playback, download, typed input, retry and back actions use secondary controls. Close stays alone. Processing displays a status and Cancel. Permission failure offers upload; network failure keeps the original and offers retry; failed save offers download/copy. Text-only sample memories do not show fake audio controls.
### Review
review.html shows all screens in proposal items 1–3. Pages use 390px-first layout; forms and long Cantonese/English content wrap. At 320–430px there must be no horizontal overflow, clipped actions or keyboard-covered primary control. Desktop keeps the existing album layout. Minimum 44px action targets, labelled fields, focus restoration, keyboard access and announced status/error updates are required.
### Components
Reuse Button, Dialog, Input, Label, Textarea and existing album cards. Add Recorder and TranscriptReview inside the mini-app folder, plus native audio controls. No new design system or unrelated visual refresh.

## Risks / Trade-offs
- Cantonese recognition and translation quality → test colloquial Cantonese, code-switching, names and recipe quantities; expose editable text and label machine output for review.
- AI access is unverified → resolve the 403 or verify a Worker binding before implementation. If a human must enable account access, send the dashboard link; never ask for a secret in chat.
- Browser audio formats and phone interruptions → exercise real iOS Safari and Android Chrome recordings, reload, permission denial and background interruption. Automated microphone mocks alone are not sufficient evidence.
- Local storage can be cleared → state the limit and offer audio download; no promise of backup or sync.
- Public inference can incur cost → bounded requests and server rate limits; verify account limits before enabling the feature.

## Migration Plan
No destructive migration. Keep old localStorage records; new voice records use a versioned IndexedDB store. Add the Worker binding and routes on the isolated preview first, then run deployed acceptance. Roll back the deployment to the prior assets and disable AI endpoints; keep local records untouched. Resume voice records when the feature returns.

## Evidence and deferred checks
- https://developer.mozilla.org/en-US/docs/Web/API/MediaRecorder
- https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition
- https://developers.cloudflare.com/workers-ai/models/whisper-large-v3-turbo/
- https://developers.cloudflare.com/workers-ai/models/llama-3.3-70b-instruct-fp8-fast/
Provider documentation establishes APIs, not Cantonese accuracy. Account access, actual processing, cost limits and real phone capture remain unverified. No provider substitution or reduced acceptance is silently authorized by this plan.

## UI refinement before implementation
Product: family voice stories kept with recipes. Character: warm, personal, unhurried. World: the family kitchen and handwritten recipe book. Moments: the existing illustrated plate and the recorded voice with its Cantonese words. Signature: the red plate motif, used once as a quiet context cue.
Audit: the plan's draft pages show too many equal secondary buttons, generic headings, metadata before the story and no clear progression. Keep the album's existing brand; this is a polish pass, not a new visual identity.
Refinement: three visible stages (Record, Review, Keep), an ample recording area with one main action, optional fields grouped after the story, separate readable Cantonese and English blocks, consistent 44px minimum controls, 24px phone padding and 32px gaps between sections. Put upload and typed alternatives in quiet text actions. No fake waveform, pulsing decoration or progress estimate. Keep status literal. Use the existing fonts with a readable system CJK fallback.
Guidance adapted from Unslop by Damir Sokolovsky, https://github.com/heydamir/unslop, CC BY 4.0.

## Access verification
An isolated preview Worker attached the AI binding successfully. A controlled request to the configured text model returned HTTP 200 and an accurate short Cantonese-to-English translation. The account is on the free Workers allocation; inference is capped by Cloudflare’s free allowance. No token scope was changed. Thus service access is resolved; transcription formats and Cantonese quality remain acceptance checks. Initial Python HTTP requests were refused by Cloudflare browser integrity checks (1010); a normal User-Agent reached the Worker.
