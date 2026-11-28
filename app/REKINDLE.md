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
