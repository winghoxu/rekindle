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
that device and origin. It has no shared family database, authentication,
recording, or translation service.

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

## Phone discovery

Welcome opens a globe or the family album. Globe and list use the same search,
collection and selected place. Opening a memory keeps that context; Back restores
it. The screen Back button keeps a local view history. Globe rotation also stays
when changing views. Drag horizontally or use the labelled arrow buttons. Vertical
touch movement scrolls the page. There is no automatic rotation.

Your family contains samples and local drafts. Explore contains designated sample
records only. Drafts have no map coordinates and remain in the family list, even
if their typed place matches a sample location. No geocoding or sharing occurs.
The map uses a local resource and offers the list if it cannot load.

Album filters are staged: Show memories applies them, Close or Escape cancels,
and Clear filters clears pending choices. Search remains unchanged. Draft fields,
validation and the `rekindle-memory-drafts-v1` storage key are retained.

Intel One Mono 1.5.0 regular and bold are self-hosted with the SIL Open Font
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
