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

Current flow preview: https://rekindle-flow-preview.xujohn01.workers.dev

The earlier visual preview remains at https://rekindle-design-preview.xujohn01.workers.dev.
The flow preview is a separate static Worker with no database bindings; the standard
staging preview is unavailable until this repository has a staging configuration.

Merge One and Caveat fonts are self-hosted under their included OFL licenses.

The visual polish follows [Unslop by Damir Sokolovsky](https://github.com/heydamir/unslop),
licensed under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).
Its guidance is adapted to Ember's existing cream, red, fonts and plate artwork.
Food photos come from the team's Figma file. They illustrate sample dish types;
local drafts keep the drawn plate and do not imply an uploaded family photo.
The `dumplings-plated.png` and `tomato-eggs-plated.png` assets are generated edits
of the Figma food photos and red illustrated plate. They show the food directly
on the plate. The original exported assets are kept beside them.

## Save and return

The first visit has a short welcome. Once the album has opened, a bare entry
opens the album. Explicit `?view=album`, `?view=explore`, and `?memory=<id>`
links take priority. Browser Back returns to the previous view. Album filters
stay in the current visit; returning from a memory restores its opener and scroll.

Add a memory requires only a story of 1–4000 characters after trimming.
The title comes from the first nonempty line, up to 60 characters plus an ellipsis.
A custom title remains unchanged when the story changes. Optional details include
title (100 characters), person and dish (60 each), place (80), event date, and
recipe steps (6000, one per line). Existing people and dishes are suggestions.
A missing event date stays empty and appears under **Date not added**, before
dated stories. The save time is separate metadata, never an event date.

Saved local memories can be edited. Edits keep the same ID and preserve other
records, including records added by another tab. A changed or removed record
causes a conflict; the pending words remain available to copy, even after a
storage event removes the record. After copying, Use latest saved version replaces
the form with the latest saved record so editing can resume. If the record was
removed, this action keeps the pending form and reports that it was removed. Failed saves keep
the form and prior data. Retry and Copy story are available; if clipboard access
fails, the words remain selectable. No success is shown before storage succeeds.
Unfinished create and edit forms stay during navigation in the same visit.
Refresh, browser close, or cleared browser storage can lose this unfinished text.
The storage key and legacy string fields remain compatible; no bulk migration runs.

Explore currently provides a searchable list of sample stories grouped by place.
Its search and focused story remain when a detail is closed. Local memories stay
in Album. The globe is a separate future change; this version has no globe controls.
