# Voice memories

## Purpose
Let a family keep an original Cantonese voice story, review its words, and read an English translation from a phone.

## ADDED Requirements

### Requirement: Capture and review original audio
The app SHALL let a person record or upload up to two minutes and 10 MiB of supported audio, stop capture, and play it before saving. It MUST request microphone access only after a user action and release capture when it ends.

#### Scenario: Record a story
- **WHEN** a person starts and stops a supported phone recording
- **THEN** the original audio is available for playback and the microphone is released.

#### Scenario: Capture is unavailable or exceeds limits
- **WHEN** permission is denied, capture is unsupported, or a limit is reached
- **THEN** the app explains the problem, stops capture where applicable, retains usable captured audio, and offers upload or typed input.

### Requirement: Reviewed Cantonese transcription
The app SHALL send audio for real transcription only after explaining external processing and receiving the person's action. It SHALL provide editable Cantonese text and retain the original audio. It MUST NOT present sample text as a processing result.

#### Scenario: Transcribe Cantonese
- **WHEN** a person requests transcription of a Cantonese recording
- **THEN** the app shows the returned text for correction without changing the recording.

#### Scenario: Processing cannot finish
- **WHEN** the service fails, returns no speech, times out, or the person cancels
- **THEN** the app keeps the recording, reports the outcome, and offers retry or typed text without adding invented content.

### Requirement: English follows the reviewed text
The app SHALL translate the current Cantonese text into English while preserving the original. An edited source MUST make its earlier translation visibly stale, and an obsolete response MUST NOT replace current work.

#### Scenario: Translate corrected words
- **WHEN** a person corrects the transcript and requests English
- **THEN** the translation is based on that corrected version and shown separately for review.

#### Scenario: Source changes during translation
- **WHEN** the source changes before or after a translation response
- **THEN** the older output is marked stale or discarded and the current text remains intact.

### Requirement: Local persistence preserves existing memories
The app SHALL save audio and its text together on the current device, preserve existing typed drafts, and state that memories do not sync. A failed save MUST NOT claim success or discard the unsaved content.

#### Scenario: Reopen a saved recording
- **WHEN** a person reloads the same origin and opens a saved voice memory
- **THEN** its audio plays and its transcript and translation remain available alongside existing typed drafts.

#### Scenario: Browser storage fails
- **WHEN** the browser refuses a save
- **THEN** the app keeps the draft open, explains that it was not saved, and offers audio download and text copy.

### Requirement: Phone access is usable
The app SHALL provide the complete recording and review flow at the same HTTPS address on phones and desktops, with labelled controls, keyboard access, visible focus and announced status. Sample memories without audio MUST NOT imply that a recording exists.

#### Scenario: Small phone viewport
- **WHEN** the flow is opened at widths from 320 to 430 pixels
- **THEN** text and controls fit without horizontal scrolling and primary actions remain reachable with the keyboard open.

#### Scenario: Real phone recording
- **WHEN** the completed preview is used on supported iOS Safari and Android Chrome
- **THEN** capture, playback, processing, save and reopening complete with actual recorded audio.

### Requirement: Processing is bounded and private by default
The service SHALL enforce audio byte limits, text limits and rate limits before inference, and bound the server wait. It SHALL verify the provider’s decoded duration before returning a transcript. This duration check occurs after inference and does not bound provider cost; cancellation and timeout do not guarantee that provider work stops. It MUST keep credentials server-side and MUST NOT publish, cache or log submitted audio or text.

#### Scenario: Valid bounded request
- **WHEN** an allowed request is processed
- **THEN** only the requested processing result is returned and no shared memory record or public audio URL is created.

#### Scenario: Oversized or excessive requests
- **WHEN** a request exceeds byte, text or rate limits
- **THEN** it is refused without starting inference and the user receives a recoverable error.

#### Scenario: Client duration is incorrect or decoded duration is missing
- **WHEN** the provider reports more than 120 seconds, or no valid decoded duration
- **THEN** the service returns a recoverable error without a transcript, even if the client reports a shorter duration; inference has already occurred.
