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
that device and origin. It has no shared family database or authentication. The combined preview adds the local voice tools described below.

The artwork in `public/rekindle/` was exported from the team's Figma Page 1
artwork components in file `6jy0mqTrpI3dMA0h1hyL8g`.

Current isolated preview: https://rekindle-design-preview.xujohn01.workers.dev

Fonts follow the Figma phone design by role: Merge One for red headings, Inter for
body text, Intel One Mono for small capital labels, and Caveat only for words quoted
from a cook. All four are self-hosted under their included OFL licenses. Inter 4.1
(`InterVariable.woff2`, `inter-LICENSE.txt`) comes from
https://github.com/rsms/inter/releases/tag/v4.1. The welcome screen's
`right-plate.png` is the Figma node `28:631` in file `6jy0mqTrpI3dMA0h1hyL8g`,
exported at 3x.

The visual polish follows [Unslop by Damir Sokolovsky](https://github.com/heydamir/unslop),
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Its guidance is adapted to Ember's existing cream, red, fonts and plate artwork.
Food photos come from the team's Figma file. They illustrate sample dish types;
local drafts keep the drawn plate and do not imply an uploaded family photo.
The `dumplings-plated.png` and `tomato-eggs-plated.png` assets are generated edits
of the Figma food photos and red illustrated plate. They show the food directly
on the plate. The original exported assets are kept beside them.

## Phone discovery

Welcome opens the family album ("Start your personal journey") or the globe.
The five-tab bar opens Globe, Family, Memories (the list) and Me, and its centre
microphone starts a voice memory; "Write the story instead" opens text capture.
Me shows only what is saved on this device. A memory opens as a full screen. Globe and list use the same search,
collection and selected place. Opening a memory keeps that context; Back restores
it. The screen Back button keeps a local view history. Globe rotation also stays
when changing views. Drag horizontally or use the labelled arrow buttons. Vertical
touch movement scrolls the page. There is no automatic rotation.

Your family contains samples and local drafts. Explore contains designated sample
records only. Drafts have no map coordinates and remain in the family list, even
if their typed place matches a sample location. No geocoding or sharing occurs.
The map uses a local resource and offers the list if it cannot load.

Album filters are staged: the Person, Year and Dish pills open them at that group,
Show N memories applies them, Close or Escape cancels,
and Clear filters clears pending choices. Search remains unchanged. Draft fields,
validation and the `rekindle-memory-drafts-v1` storage key are retained.

Intel One Mono 1.5.0 regular and bold (labels) are self-hosted with the SIL Open Font
License in `public/rekindle/intel-one-mono-LICENSE.txt`. Source:
https://github.com/intel/intel-one-mono/releases/tag/V1.5.0.
The scoped Ember styles also apply to its dialogs and do not change the workspace.

The globe uses d3-geo 3.1.1 (ISC), with local Natural Earth 1:110m land geometry,
release 5.1.2, in `public/rekindle/land.geojson`. Natural Earth data is public domain:
https://www.naturalearthdata.com/about/terms-of-use/.
Source: https://github.com/nvkelso/natural-earth-vector/blob/v5.1.2/geojson/ne_110m_land.geojson.
The Figma screenshot is a design reference and is not shipped as the globe.

For local review, run `npm run build:rekindle`, then serve `dist-rekindle` with
an HTTP static server. Check phone widths from 320px, keyboard navigation, reduced
motion, map resource failure, and draft storage on that preview origin.

## Combined preview capture

The preview also includes story-first writing and voice capture.
Only the story is required for text. Titles are suggested; dates and other details
remain optional. Local memories can be edited. Unknown dates use an Undated group.
Returning visitors open the album. The browser Back button restores prior routes;
closing writing or voice capture keeps unfinished input while this page is open.
Text editing checks for changes from another tab before saving.

Voice capture supports microphone recording or audio upload, up to two minutes and
10 MiB. Turn into text and Translate to English send the selected input to Cloudflare
only when requested. Review names and quantities with the speaker: Cantonese
transcription and machine translation can be wrong. Physical iOS Safari and Android
Chrome capture have not been verified. Original audio and reviewed words save together
in IndexedDB (`rekindle-voice-memories`); legacy text drafts keep their existing key.
Audio can be played or downloaded. Editing a voice memory preserves its original
recording and marks old translations when words change. No account, sync, backup or
public sharing is provided. Clearing browser data removes local records. All local
text and voice memories stay outside Explore.

Deploy the standalone preview with `wrangler deploy --config wrangler.rekindle.jsonc`
after `npm run build:rekindle`. The bounded processing Worker uses an AI binding and
five requests per minute per IP, same-origin checks, and no input logging. The shared
workspace API reports unavailable unless its optional voice bindings are configured.
