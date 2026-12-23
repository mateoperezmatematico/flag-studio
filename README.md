# Vexilla Studio (`flag-studio`)

An advanced browser-based flag and heraldry creator built with React, TypeScript, Vite, and Tailwind CSS v4. Design custom flags from editable layers, combine heraldic shields and charges, paste arbitrary SVG code with live color remapping, pull vector emblems directly from Wikimedia Commons, preview them waving in the wind, and export crisp SVG/PNG/WebP assets or `1:1` circular icons.

**Live Demo:** https://mateoperezmatematico.github.io/flag-studio/

---

## Features

### Interactive Vector Canvas
- **Direct Manipulation**: Drag to reposition, rotate via the top knob, and resize using 8 directional handles.
- **Anchored Directional Resizing**: Dragging any handle expands or shrinks the element strictly through that handle while keeping the opposite edge or corner anchored in place (rotation-aware).
- **Magnetic Snapping (Move & Resize)**: Automatically snaps layer centers and moving edges flush to flag sides (`0%`, `100%`), corners, centerlines (`50%`), thirds (`33.3%`, `66.7%`), and quarters (`25%`, `75%`) within `12px` (SVG space), displaying cyan snap guides.
- **Edge-to-Edge `0–100%` Coordinates**: `X %` and `Y %` inputs map `0` to the flush start edge (left/top), `50` to the exact center, and `100` to the flush end edge (right/bottom), accounting for rotated bounding boxes.
- **3×3 Snap Grid & Quick Align**: One-click **Snap to Corners & Sides** grid (`Top-Left`, `Top`, `Top-Right`, `Left`, `Center`, `Right`, `Bot-Left`, `Bottom`, `Bot-Right`) plus `Hoist`, `Fly`, and `Canton` alignment buttons.
- **Layers & Viewport**: Drag-to-reorder layer stack, visibility/lock toggles, blend modes (`normal`, `multiply`, `screen`, `overlay`, `darken`, `lighten`), opacity, clip-to-canton toggle, scroll zoom (`20%–300%`), pan, `Fit` control, and cycleable construction guides (`none`, `halves`, `thirds`, `vexillology`).
- **Undo / Redo & Persistence**: 40-step immutable undo/redo history, debounced `localStorage` autosave, named browser-saved projects, and `.flag.json` import/export.

### Aspect Ratios & Flag Cuts
- **8 Standard Aspect Ratios**: `2:3`, `1:2`, `3:5`, `10:19`, `1:1`, `4:7`, `5:8`, `7:10`.
- **Custom Saved Ratios**: Enter any Hoist:Fly ratio (`0.1` to `100`, decimal values supported), swap `H↔W`, add an optional label (e.g., `Qatar`, `Banner`), apply immediately, or save/delete custom ratios persisted in `localStorage` (`vexilla_custom_ratios_v1`). Width scales across `[120, 3000]` SVG units for accurate wide flags and tall banners.
- **8 Flag Cuts / Silhouettes**: `Rectangle`, `Circle Icon`, `Swallowtail`, `Triple Tail`, `Pennant`, `Burgee`, `Guidon`, and `Gonfalon`.
- **Circle Icon Mode**: 1-click **Circle** toggle in the top bar crops any flag to a centered circular icon. Exporting with **Trim transparent side margins to 1:1 square icon** (enabled by default for circle cuts) outputs a tight square `viewBox` and `256px` / `512px` / `1024px` / `2048px` icon dimensions.

### Pre-Made Flags & Field Divisions
- **18 Editable Flag Presets**: Built from real editable layers rather than flat images — *Royal Sovereign Standard*, *United States*, *United Kingdom*, *France*, *Germany*, *Japan*, *Canada*, *Sweden*, *Norway*, *Switzerland*, *European Union*, *Brazil*, *South Africa*, *Turkey*, *Greece*, *Czechia*, *Jamaica*, and *Admiralty Swallowtail Ensign*.
- **15 Field Divisions**: `Solid Field`, `Horizontal Stripes`, `Vertical Pale` (supporting weighted stripes like `1:2:1`), `Nordic Cross`, `St George Cross`, `Saltire`, `Diagonal Bend`, `Bend Sinister`, `Quarterly`, `Per Saltire`, `Hoist Triangle`, `Pall (Y-Shape)`, `Canton Field`, `Sunburst Rays`, and `Bordure Frame` — with customizable thickness, hoist offset, fimbriation, ray count/origin, and border width.

### Heraldry Toolkit & Vexillology Check
- **8 Escutcheon Shield Styles**: `Heater`, `Modern French`, `Iberian`, `Swiss`, `Polish`, `Lozenge`, `Cartouche Oval`, and `Norman Kite`.
- **11 Shield Divisions**: `Solid`, `Per Pale`, `Per Fess`, `Quarterly`, `Per Bend`, `Per Saltire`, `Chevron`, `Chief`, `Bordure`, `Paly`, and `Barry`, plus rim width/color and optional centered inescutcheon crest charge.
- **30 Built-In Vector Charges**: Searchable across 7 categories (*Stars & Celestial*, *Heraldic Beasts*, *Crosses*, *Crowns & Royalty*, *Nature*, *Maritime & Tools*, *Symbols*).
- **Palettes & Tinctures**: Integrated **Heraldic Tinctures** (*Or*, *Argent*, *Gules*, *Azure*, *Sable*, *Vert*, *Purpure*, *Murrey*, *Tenné*, *Bleu Celeste*) and vexillology palettes (*Classic Flag*, *Nordic & Maritime*, *Pan-African & Pan-Arab*).
- **Geometric Shapes & Curved Text**: Rectangles, discs, ellipses, configurable stars/polygons (3–24 points), rings, crescents, and straight or arced heraldic motto text (`Cinzel`, `Inter`, `Georgia`, `Impact`, `JetBrains Mono`).
- **Vexillology Scorecard**: Live `0–100` design check covering color count, Rule of Tincture contrast, text legibility, and a small-scale distance recognition preview.

### Paste SVG & Large-SVG Optimization
- **Split-Pane SVG Editor**: Paste full `<svg>` markup or bare fragments (`<path>`, `<polygon>`, `<g>`), drop `.svg` files onto the canvas, or press `Ctrl+V` anywhere outside inputs. Import as a new layer or replace the entire flag project.
- **Sanitization & Color Remapping**: Strips `<script>`, `<iframe>`, `<object>`, `<embed>`, `<foreignObject>`, `<metadata>`, `on*` handlers, and `javascript:`/`data:text/html` links; resolves missing `viewBox`; extracts up to 40 colors for non-destructive **SVG Color Remapper** editing or monochrome silhouette tinting.
- **Built for Complex Vectors**: Uses single-pass **O(N)** ID namespacing with a constant-time `Map` lookup (avoiding quadratic regex slowdowns), a 40-entry LRU parse cache, an 8 MB safety cap, debounced modal parsing, truncated textarea display previews for huge outputs (while Copy/Download remain full), and isolated GPU-friendly `Blob` `<image>` rendering for SVGs over `60 KB` or `350` nodes. Wrapped in a React `ErrorBoundary` with recovery and workspace reset controls.

### Live Wikimedia Commons Browser
- Live search against `https://commons.wikimedia.org/w/api.php` (`filetype:svg`, `origin=*`) with 6 curated collections: **National Flags**, **Coats of Arms**, **Heraldic Shields**, **Eagles & Lions**, **Crowns & Crosses**, and **Historical Flags**.
- One-click import as editable SVG layers (with automatic `1024px` thumbnail raster fallback for oversized `>4.5 MB` vectors or failed fetches) and automatic **author / license / source link** attribution in both the inspector and export modal.

### Live Wave Preview & Export
- **Cloth Wave Preview**: HTML5 `<canvas>` animation simulating multi-frequency traveling ripples, flagpole attachment, adjustable **Wind** and **Cloth Folds** shading, backdrop switcher (`Sky`, `Dark`, `Daylight`), and a small-scale distance strip.
- **Export Options**:
  - **Standalone `.svg`**: Clean XML with flag cut `<clipPath>`, blend modes, and optional `1:1` tight square circle cropping.
  - **High-Res `.png` / `.webp`**: Up to `3840px` wide (or `256px`–`2048px` square for circle icons) with optional subtle woven fabric texture.
  - **Project `.flag.json`**: Full lossless save/load of document settings and layers.

---

## Keyboard Shortcuts & Modifiers

| Shortcut / Modifier | Action |
| --- | --- |
| `Ctrl+Z` / `Cmd+Z` | Undo |
| `Ctrl+Y` / `Ctrl+Shift+Z` | Redo |
| `Ctrl+D` / `Cmd+D` | Duplicate selected layer |
| `Ctrl+C` / `Cmd+C` | Copy selected layer to internal clipboard |
| `Ctrl+V` / `Cmd+V` | Paste copied layer or raw `<svg>` / `<path>` markup from OS clipboard |
| `Delete` / `Backspace` | Delete selected layer |
| `Arrow Keys` | Nudge selected layer (`Shift+Arrow` for 5× step) |
| `G` | Cycle construction guides (`none` → `halves` → `thirds` → `vexillology`) |
| `Space + Drag` / Middle-Click | Pan the canvas |
| `Alt` while moving | Disable magnetic snapping |
| `Alt` while resizing | Disable snapping & resize symmetrically from center |
| `Shift` while resizing corner | Unlock aspect ratio (free stretch into exact corners) |
| `Shift` while resizing side | Lock aspect ratio |
| `Shift` while rotating | Snap rotation to 15° increments |

---

## Tech Stack

- **Framework**: React 19 + TypeScript 5.8
- **Build Tool**: Vite 7 (`base: './'` for subpath & GitHub Pages compatibility)
- **Styling**: Tailwind CSS v4 (`@tailwindcss/vite`)
- **Icons**: `lucide-react`
- **External APIs**: Wikimedia Commons MediaWiki API (client-side, CORS-enabled)

---

## Project Structure

```text
flag-studio/
├── .github/workflows/deploy.yml   # Automated GitHub Pages build & deploy
├── index.html                     # Entry HTML (Inter, Cinzel, JetBrains Mono fonts)
├── vite.config.ts                 # Vite config with relative base ('./')
└── src/
    ├── App.tsx                    # Studio shell, keyboard shortcuts, modal orchestration
    ├── main.tsx                   # App mount wrapped in ErrorBoundary
    ├── index.css                  # Theme tokens, scrollbars, checkerboard backgrounds
    ├── types/
    │   └── flag.ts                # FlagDocument, layer unions, cuts, ratios, align targets
    ├── store/
    │   └── useFlagStore.ts        # Reducer store, undo/redo, localStorage persistence
    ├── data/
    │   ├── charges.ts             # 30 built-in vector heraldic charges
    │   ├── palettes.ts            # Tinctures, flag palettes, ratios, cuts, divisions
    │   ├── presets.ts             # 18 editable multi-layer flag presets
    │   └── shields.ts             # 8 escutcheon silhouettes & 11 shield divisions
    ├── utils/
    │   ├── exportFlag.ts          # Standalone SVG builder, rasterizer, attribution helper
    │   ├── flagGeometry.ts        # Cuts, divisions, shapes, rotated bounds, 0–100% helpers
    │   ├── svgProcessor.ts        # Sanitizer, O(N) ID namespacer, LRU cache, color mapper
    │   ├── vexillologyCheck.ts    # Color count, Rule of Tincture & legibility scoring
    │   └── wikimedia.ts           # Wikimedia Commons SVG search & curated collections
    └── components/
        ├── ColorInput.tsx         # Color picker + heraldic/vexillology swatch popover
        ├── ErrorBoundary.tsx      # Runtime crash recovery & workspace reset screen
        ├── ExportModal.tsx        # PNG/WebP/SVG export & 1:1 circle icon cropping
        ├── FlagCanvas.tsx         # Interactive SVG viewport, drag/resize/rotate, snapping
        ├── FlagPreviewSvg.tsx     # Lightweight SVG thumbnail renderer
        ├── HeraldryPanel.tsx      # Shields & charges browser
        ├── LayerRenderer.tsx      # Memoized layer renderer with Blob GPU path for large SVGs
        ├── LayersPanel.tsx        # Reorderable layer stack & quick-add actions
        ├── LeftSidebar.tsx        # Icon rail & sidebar drawer switcher
        ├── PasteSvgModal.tsx      # Split-pane SVG code editor & sanitized Blob preview
        ├── PresetsPanel.tsx       # Pre-made flags & field divisions gallery
        ├── ProjectsPanel.tsx      # Local saved flags & .flag.json import/export
        ├── RightInspector.tsx     # Layer editors, 0–100% transform, 3×3 snap grid, scorecard
        ├── TopBar.tsx             # Name, undo/redo, Ratio popover, Circle toggle, modals
        ├── WavePreviewModal.tsx   # Live cloth wave simulation & distance test
        └── WikimediaPanel.tsx     # Live Wikimedia Commons SVG search & import panel
```

---

## Local Development

### Prerequisites
- Node.js 20+ (Node 22 recommended) and `npm`

### Commands

```bash
git clone https://github.com/mateoperezmatematico/flag-studio.git
cd flag-studio
npm install
npm run dev
```

Open `http://localhost:5173/` in your browser.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Vite development server with HMR |
| `npm run build` | Run `tsc -b && vite build` to typecheck and build into `dist/` |
| `npm run preview` | Preview the production `dist/` bundle locally |

---

## Deployment (GitHub Pages)

This repository includes [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) which automatically builds `./dist` with Node 22 and publishes it to GitHub Pages on every push to `main` (or manual `workflow_dispatch`).

To deploy your own fork:
1. Open **Settings → Pages → Build and deployment → Source** and select **GitHub Actions** (not *Deploy from a branch*, which would serve the unbuilt root `index.html`).
2. Push to `main` (or trigger **Deploy to GitHub Pages** from the **Actions** tab).

`vite.config.ts` sets `base: './'`, so built assets resolve correctly under repository subpaths (`/flag-studio/`) as well as custom domains.
