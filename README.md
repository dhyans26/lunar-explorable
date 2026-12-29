# Lunar explorable

An interactive explainer about moon phases, the moon's tilt and eclipses.

```sh
npm install
npm run dev     # local site
npm test        # checks the astronomy
npm run build   # static site in dist/
```

## Adding drawings

Save a drawing in `src/art/` with one of these names. It replaces the placeholder automatically.
Use PNG or WebP with a transparent background, or SVG.

| File name | Size | Notes |
| --- | --- | --- |
| `moon-near` | 1200 × 1200 | The face we see, fully lit. A wobbly outline is fine: shadows follow it. Crop close, and leave no white rim outside it. No shading: the code adds it. |
| `moon-far` | 1200 × 1200 | The far side. Same rules as `moon-near`. |
| `moon-top` | 400 × 400 | The moon from above its north pole. Crop close. A wobbly outline is fine. Mark the near side, pointing **right**. |
| `earth-top` | 600 × 600 | Earth from above the north pole. Crop close. A wobbly outline is fine. No shading. |
| `sun` | 1200 × 1200 | The disc is centred and 800 across at its widest (two thirds). Small bumps are fine. Rays fill the rest. |
| `corona` | 1200 × 1200 | The glow around a total eclipse. Keep it centred. The middle 380 is hidden by the moon. |
| `horizon` | 1600 × 400 | The ground, and someone looking up. Used on the title page and in the phases and solar eclipse scenes. Leave the sky transparent. |
| `title` | 900 × 650 | The lettering on the title page, transparent. Avoid dark colours: it sits on the night sky. |
| `ending` | 900 × 650 | Optional lettering for the closing page. Plain text shows until it exists. |
| `stars` | 1600 × 1600 | Stars only, transparent. The top and bottom get cropped in the eclipse scene. |

Colours are at the top of `src/style.css`. The words are in `index.html`, one `<section>` per step.

The photo of the far side is by Luna 3 (1959), public domain, from [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Luna_3_moon.jpg).
