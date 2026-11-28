# Preview checks — 2026-11-28

Preview: https://rekindle-design-preview.xujohn01.workers.dev

## Passed

- 862 unit tests and 20 runtime tests; 100% coverage. Lint, types, check-integrity guards and builds pass.
- Independent review found and verified fixes for late microphone permission after backgrounding, provider duration checks, and M4A file types. No remaining review finding.
- Chromium at 320, 390, 430 and 1280 pixels: no horizontal overflow. The recording form was also checked at each width.
- Real HTTPS requests: WAV and M4A upload, transcription, edited Cantonese text, English translation, save, reload and playback. Saved audio and both texts survived reload.
- Native MediaRecorder capture with Chromium's test microphone and a public-domain Cantonese fixture: start, stop, playback source and real transcription. This is not physical phone evidence.
- Recipe translation retained two eggs, half a teaspoon of salt and three minutes. A separate code-switching example retained one tablespoon of soy sauce and no sugar.
- Silence returned HTTP 422 with no invented text; invalid requests returned 400; repeated requests on one connection reached 429. All checked responses used no-store. Cloudflare's limiter is approximate and local to each edge location, not a strict global quota.
- No submitted audio/text logging is enabled. Recordings remain local; service requests contain only the requested processing input and responses contain the result/error.

## Open — release remains blocked

- Two public-domain human Cantonese clips produced word errors and some standard-Chinese wording. Users can correct transcripts, but Cantonese quality acceptance has not passed.
- Actual iOS Safari and Android Chrome microphone capture, interruption, playback and persistence have not been checked. This Linux host cannot prove those hardware paths.
- Remote checks did not appear for saved commit 05fdf81 despite workflow files and Actions being enabled. The saved gate result is UNKNOWN, not passed.
- The standard staging preview script cannot run because staging has no configured database. The planned standalone album preview works without a shared database.

## Sources and limits

The human fixture is CC0 from CanCLID Zoeng Jyut Gaai: https://canclid.github.io/zoengjyutgaai/saamgwokjinji_029_201.wav. The second is https://canclid.github.io/zoengjyutgaai/seoiwuzyun_030_266.wav. Neither is a private recording or a production response fixture.

The client checks decoded duration before upload. The server bounds request bytes and rate before inference, then checks provider duration before returning a transcript. Timeout or cancellation does not guarantee the provider stops work or billing. Saved recordings do not sync or back up.
