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
| `moon-near` | 1200 × 1200 | The face we see, fully lit. The disc touches all four edges. No shading: the code adds it. |
| `moon-far` | 1200 × 1200 | The far side. Same rules as `moon-near`. |
| `moon-top` | 400 × 400 | The moon from above its north pole. The disc touches the edges. Mark the near side, pointing **right**. |
| `earth-top` | 600 × 600 | Earth from above the north pole. The disc touches the edges. No shading. |
| `sun` | 1200 × 1200 | The disc is centred and exactly 800 wide (two thirds). Rays fill the rest. |
| `corona` | 1200 × 1200 | The glow around a total eclipse. Keep it centred. The middle 400 is hidden by the moon. |
| `horizon` | 1600 × 400 | The ground, and someone looking up. Leave the sky transparent. |
| `stars` | 1600 × 1600 | Stars only, transparent. The top and bottom get cropped in the eclipse scene. |

Colours are at the top of `src/style.css`. The words are in `index.html`.
