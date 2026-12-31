# Vexilla Studio (`flag-studio`)

An advanced browser-based flag, heraldry, and flag-map creator built with React, TypeScript, Vite, and Tailwind CSS v4. Build flags from native editable divisions, shields, charges, and repeating star/semé arrays; pair editable native fields with **real vector emblems fetched live from Wikimedia Commons**; browse modern, subnational, and historical flags plus country maps in the built-in **Wikimedia Atlas**; clip flags into **custom SVG flag maps** or circular `1:1` icons; remix layers with mashup clip regions; preview flags waving in the wind; and export crisp SVG/PNG/WebP assets or copy PNGs directly to the clipboard.

**Live Demo:** https://mateoperezmatematico.github.io/flag-studio/

---

## Features

### Hybrid Pre-Made Flags & Native Field Divisions
- **604 Editable Flag Presets** (native editable Vexilla divisions, shapes, and patterns paired with **152 tightly auto-cropped, background-free SVG flag symbols** in `public/emblems/` and **verified live Wikimedia Commons SVG coats of arms**, with **zero fake placeholders** and smooth `IntersectionObserver` lazy loading):
  - **195 Sovereign Countries**: Every UN member state plus *Vatican City* and *State of Palestine*, organized by region (*Europe*, *Asia*, *Africa*, *Americas*, *Oceania*). Coats of arms & national emblems are fetched live from Wikimedia Commons — including **`Coat of arms of Portugal (lesser)`**, **`Coat of Arms of Spain`**, **`Coat of arms of Mexico`**, **`Coat of arms of Croatia`**, **`Coat of arms of Serbia (small)`**, **`Sol de Mayo`**, **`Ashoka Chakra`**, **`Taegeuk`**, and more.
  - **58 Dependent Territories & Special Regions**: *British* Overseas Territories & Crown Dependencies, *United States* Territories, *French* Overseas Regions & Collectivities, *Dutch* Caribbean, *Nordic* Autonomous Territories, *Australia & NZ* Territories, plus *Hong Kong*, *Macau*, *Taiwan*, *Kosovo*, *Western Sahara*, *Antarctica*, etc.
  - **131 Subdivisions (7 Countries)**: Complete sets for **United States** (50 states + DC), **Canada** (13 provinces & territories), **United Kingdom** (4 nations), **Spain** (17 autonomous communities + Ceuta & Melilla), **Germany** (16 *Bundesländer*), **Australia** (6 states + 2 territories), and **Italy** (20 regions).
  - **206 Historical Flags**: Across *Empires & Dynasties*, *Europe*, *Americas*, *Asia*, *Africa & MENA*, and *Oceania & Maritime* — including *Roman Empire*, *Byzantine Empire*, *Holy Roman Empire*, *Kingdom of France*, *First French Empire*, *Prussia*, *Austria-Hungary*, *Polish–Lithuanian Commonwealth*, *Ottoman Empire*, *Qing Dynasty*, *Mughal Empire*, *Republic of Venice*, *Spanish Empire*, *Second Spanish Republic*, *Kingdom of Portugal (1830)*, *USSR*, *Betsy Ross*, *Empire of Brazil*, *Gran Colombia*, *Ethiopian Empire*, *VOC*, and more.
  - **14 Featured Heraldic & Naval Standards**: *Royal Sovereign Standard*, *European Union*, *Admiralty Swallowtail Ensign*, *NATO*, *City of Paris*, and official state/royal variants (*Germany (State)* with `Bundesschild`, *Sweden (Royal)* with `Lesser coat of arms of Sweden`, *Austria (State)*, *Poland (State)*, *Norway (State)*, *Finland (State)*, *Iceland (State)*, *Costa Rica (State)*, *Peru (State)*).
- **18 Field Divisions**: `Solid Field`, `Horizontal Stripes`, `Vertical Pale` (weighted stripes like `1:2:1` / `2:3`), `Nordic Cross`, `St George Cross`, `Saltire`, `Diagonal Bend`, `Bend Sinister`, `Quarterly`, `Per Saltire`, `Hoist Triangle`, `Pall (Y-Shape)`, `Canton Field`, `Sunburst Rays`, `Bordure Frame`, **`Serrated Hoist`** (Qatar/Bahrain-style teeth), **`Wavy Stripes`** (city & maritime flags), and **`Radiating Wedges`** (Seychelles-style rays) — with customizable thickness, hoist offset, fimbriation, ray count/origin, and border width.

### Wikimedia Commons Flag & Map Atlas
- Live search against `https://commons.wikimedia.org/w/api.php` (`filetype:svg`, `origin=*`) organized into **5 Groups & 17 Curated Collections**:
  - **National**: *Europe*, *Americas*, *Asia & Oceania*, *Africa & MENA*.
  - **Subnat.**: *US States*, *Europe Regions*, *World Provinces*.
  - **History**: *Empires & Kingdoms*, *Historic Search*.
  - **Maps**: *Silhouettes*, *Europe*, *Americas*, *World & Regions*, plus **10 quick country chips** (*France*, *USA*, *Italy*, *Germany*, *Japan*, *Brazil*, *Spain*, *UK*, *Canada*, *Mexico*).
  - **Heraldry**: *Coats of Arms*, *Shields*, *Eagles & Lions*, *Crowns & Crosses*.
- **3 One-Click Actions per Result**:
  - **`Flag`**: Loads the Wikimedia flag as the editable base canvas (preserving any active SVG map mask, outline, and drop shadow).
  - **`Layer`**: Imports the vector SVG as an editable, color-remappable layer (with automatic `1024px` thumbnail fallback for oversized `>4.5 MB` vectors or failed fetches).
  - **`Mask`**: Applies a country/region map silhouette directly as the custom SVG flag mask.
- Automatic **author / license / source link** attribution tracked in both the inspector and export modal.

### Custom SVG Flag Maps & Flag Cuts
- **9 Flag Cuts / Silhouettes**: `Rectangle`, `Circle Icon`, **`SVG Mask`**, `Swallowtail`, `Triple Tail`, `Pennant`, `Burgee`, `Guidon`, and `Gonfalon`.
- **Custom SVG Flag Map Masking**:
  - Paste any `<svg>` shape, drop an `.svg`, apply directly from the Wikimedia **Maps** tab, or click **Use as Flag Mask** on any existing SVG layer.
  - Converts masked artwork into a clean pure-white luminance `<mask>` with a 20-entry LRU cache.
  - Controls for **Fit Mode** (`Contain` / `Cover` / `Stretch`), **Match Ratio**, **Mask Pan X / Pan Y / Zoom**, and outer **Silhouette Outline & Drop Shadow** SVG `<filter>`.
- **Circle Icon Mode**: 1-click **Circle** toggle in the top bar crops any flag to a centered circular icon. Exporting with **Trim transparent side margins to 1:1 square icon** (enabled by default for circle cuts) outputs a tight square `viewBox` and `256px` / `512px` / `1024px` / `2048px` icon dimensions.

### Interactive Vector Canvas, Grouping & Remixing
- **Direct Manipulation**: Drag to reposition, rotate via the top knob, and resize using 8 directional handles.
- **Anchored Directional Resizing**: Dragging any handle expands or shrinks strictly through that handle while keeping the opposite edge or corner anchored (rotation-aware).
- **Magnetic Snapping (Move & Resize)**: Automatically snaps layer centers and moving edges flush to flag sides (`0%`, `100%`), corners, centerlines (`50%`), thirds (`33.3%`, `66.7%`), and quarters (`25%`, `75%`) within `12px` (SVG space), displaying cyan snap guides.
- **Edge-to-Edge `0–100%` Coordinates**: `X %` and `Y %` inputs map `0` to the flush start edge (left/top), `50` to the exact center, and `100` to the flush end edge (right/bottom), accounting for rotated bounding boxes.
- **3×3 Snap Grid & Quick Align**: One-click **Snap to Corners & Sides** grid (`Top-Left`, `Top`, `Top-Right`, `Left`, `Center`, `Right`, `Bot-Left`, `Bottom`, `Bot-Right`) plus `Hoist`, `Fly`, and `Canton` alignment buttons, and **Fill Flag Canvas** for SVG layers.
- **Multi-Select & Layer Grouping**: `Shift+Click` layers (on canvas or in the layer stack) to multi-select, drag together inside a combined dashed bounding box, nudge together with arrow keys, and **Group / Ungroup** selections so emblems stay linked.
- **Clip / Mashup Regions**: Restrict any layer to one of **13 built-in clip regions** (*Canton*, *Left/Right/Top/Bottom Half*, *4 Diagonals*, *4 Quarters*) for instant flag mashups.
- **Layers & Viewport**: Drag-to-reorder layer stack, visibility/lock toggles, blend modes (`normal`, `multiply`, `screen`, `overlay`, `darken`, `lighten`), opacity, scroll zoom (`20%–300%`), pan, `Fit` control, and cycleable construction guides (`none`, `halves`, `thirds`, `vexillology`).
- **Undo / Redo & Persistence**: 40-step immutable undo/redo history, debounced `localStorage` autosave, named browser-saved projects, and `.flag.json` import/export.

### Aspect Ratios
- **8 Standard Aspect Ratios**: `2:3`, `1:2`, `3:5`, `10:19`, `1:1`, `4:7`, `5:8`, `7:10`.
- **Custom Saved Ratios**: Enter any Hoist:Fly ratio (`0.1` to `100`, decimal values supported), swap `H↔W`, add an optional label (e.g., `Qatar`, `Banner`), apply immediately, or save/delete custom ratios persisted in `localStorage` (`vexilla_custom_ratios_v1`). Canvas width scales across `[120, 3000]` SVG units for wide flags and tall banners.

### Heraldry Toolkit, Pattern Arrays & Vexillology Check
- **Repeating `PatternLayer` Arrays**: Built-in procedural **`Star Circle`**, **`Star Grid`**, and **`Semé`** patterns with configurable charge, count, rows/columns, stagger, scale, and outward radial rotation.
- **8 Escutcheon Shield Styles**: `Heater`, `Modern French`, `Iberian`, `Swiss`, `Polish`, `Lozenge`, `Cartouche Oval`, and `Norman Kite`.
- **11 Shield Divisions**: `Solid`, `Per Pale`, `Per Fess`, `Quarterly`, `Per Bend`, `Per Saltire`, `Chevron`, `Chief`, `Bordure`, `Paly`, and `Barry`, plus rim width/color and optional centered inescutcheon crest charge.
- **32 Built-In Vector Charges**: Searchable across 7 categories (*Stars & Celestial*, *Heraldic Beasts*, *Crosses*, *Crowns & Royalty*, *Nature*, *Maritime & Tools*, *Symbols*).
- **Palettes & Tinctures**: Integrated **Heraldic Tinctures** (*Or*, *Argent*, *Gules*, *Azure*, *Sable*, *Vert*, *Purpure*, *Murrey*, *Tenné*, *Bleu Celeste*) and vexillology palettes (*Classic Flag*, *Nordic & Maritime*, *Pan-African & Pan-Arab*).
- **Geometric Shapes & Rotatable Curved Text**: Rectangles, discs, ellipses, configurable stars/polygons (3–24 points), rings, crescents, and straight or arced heraldic motto text (`Cinzel`, `Inter`, `Georgia`, `Impact`, `JetBrains Mono`) with full **rotation** (`-180°` to `180°`, `-90°`/`0°`/`90°`/`180°` presets), **horizontal/vertical mirroring**, and outline width controls.
- **Vexillology Scorecard**: Live `0–100` design check covering color count, Rule of Tincture contrast, text legibility, and a small-scale distance recognition preview.

### Paste SVG & Large-SVG Optimization
- **Split-Pane SVG Editor**: Paste full `<svg>` markup or bare fragments (`<path>`, `<polygon>`, `<g>`), drop `.svg` files onto the canvas, or press `Ctrl+V` anywhere outside inputs. Import as a new layer, replace the entire flag project, or apply as a **custom SVG flag mask**.
- **Sanitization & Color Remapping**: Strips `<script>`, `<iframe>`, `<object>`, `<embed>`, `<foreignObject>`, `<metadata>`, `on*` handlers, and `javascript:`/`data:text/html` links; resolves missing `viewBox`; extracts up to 40 colors for non-destructive **SVG Color Remapper** editing or monochrome silhouette tinting.
- **Built for Complex Vectors**: Single-pass **O(N)** ID namespacing with a constant-time `Map` lookup (avoiding quadratic regex slowdowns), 40-entry LRU parse cache, 20-entry LRU mask cache, 8 MB safety cap, debounced modal parsing, truncated textarea previews for huge outputs (while Copy/Download remain full), and isolated GPU-friendly `Blob` `<image>` rendering for SVGs over `60 KB` or `350` nodes. Wrapped in a React `ErrorBoundary` with recovery and workspace reset controls.

### Live Wave Preview, Clipboard Copy & Export
- **Cloth Wave Preview**: HTML5 `<canvas>` animation simulating multi-frequency traveling ripples, flagpole attachment, adjustable **Wind** and **Cloth Folds** shading, backdrop switcher (`Sky`, `Dark`, `Daylight`), and a small-scale distance strip.
- **Export Options**:
  - **Standalone `.svg`**: Clean XML with flag cut `<clipPath>` or luminance `<mask>`, outline/shadow filter, blend modes, and optional `1:1` tight square circle cropping.
  - **High-Res `.png` / `.webp`**: Up to `3840px` wide (or `256px`–`2048px` square for circle icons) with optional subtle woven fabric texture.
  - **Copy Image (PNG)**: One-click **Copy Image** button writes the rendered PNG directly to the system clipboard without downloading (using async `ClipboardItem` `Promise<Blob>` with fallback for broad browser compatibility).
  - **Project `.flag.json`**: Full lossless save/load of document settings, custom masks, groups, and layers.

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
| `Shift+Click` | Multi-select layers on canvas or in the layer stack |
| `Arrow Keys` | Nudge selected layer or group (`Shift+Arrow` for 5× step) |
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
    ├── App.tsx                    # Studio shell, shortcuts, hybrid preset fetching, modals
    ├── main.tsx                   # App mount wrapped in ErrorBoundary
    ├── index.css                  # Theme tokens, scrollbars, checkerboard backgrounds
    ├── types/
    │   └── flag.ts                # FlagDocument, layer unions, masks, presets, clip regions
    ├── store/
    │   └── useFlagStore.ts        # Reducer store, grouping, masks, undo/redo, localStorage
    ├── data/
    │   ├── charges.ts             # 30 built-in vector heraldic charges
    │   ├── palettes.ts            # Tinctures, palettes, ratios, cuts, 18 divisions, 14 clips
    │   ├── presets.ts             # Re-exports combined 602-flag catalog
    │   ├── presets/
    │   │   ├── builder.ts         # Division, charge, Union Jack canton & emblem builders
    │   │   ├── featured.ts        # 12 heraldic, naval & state-variant flags
    │   │   ├── countries.ts       # All 195 sovereign countries
    │   │   ├── territories.ts     # 58 dependent territories & special regions
    │   │   ├── subdivisions.ts    # 131 subdivisions (US, CA, UK, ES, DE, AU, IT)
    │   │   └── historical.ts      # 206 historical flags across 6 regions
    │   └── shields.ts             # 8 escutcheon silhouettes & 11 shield divisions
    ├── utils/
    │   ├── exportFlag.ts          # Standalone SVG/PNG/WebP export, clipboard copy, attribution
    │   ├── flagGeometry.ts        # Cuts, masks, filters, clip regions, divisions, snapping
    │   ├── svgProcessor.ts        # Sanitizer, O(N) ID namespacer, mask converter, LRU caches
    │   ├── vexillologyCheck.ts    # Color count, Rule of Tincture & legibility scoring
    │   └── wikimedia.ts           # Wikimedia Atlas, batch emblem lookup & SVG fetcher
    └── components/
        ├── ColorInput.tsx         # Color picker + heraldic/vexillology swatch popover
        ├── ErrorBoundary.tsx      # Runtime crash recovery & workspace reset screen
        ├── ExportModal.tsx        # SVG/PNG/WebP export, Copy Image PNG & 1:1 circle cropping
        ├── FlagCanvas.tsx         # Interactive viewport, multi-select, snapping, SVG masks
        ├── FlagPreviewSvg.tsx     # Lightweight SVG thumbnail renderer with mask & overlays
        ├── HeraldryPanel.tsx      # Shields & charges browser
        ├── LayerRenderer.tsx      # Memoized renderer (incl. PatternLayer & Blob GPU path)
        ├── LayersPanel.tsx        # Reorderable stack, multi-select, group/ungroup, quick-add
        ├── LeftSidebar.tsx        # Icon rail & sidebar drawer switcher
        ├── PasteSvgModal.tsx      # Split-pane SVG layer & mask editor with Blob preview
        ├── PresetsPanel.tsx       # Native & hybrid presets (live Commons thumbs) + divisions
        ├── ProjectsPanel.tsx      # Local saved flags & .flag.json import/export
        ├── RightInspector.tsx     # Layer/pattern/mask editors, 0–100% transform, scorecard
        ├── TopBar.tsx             # Name, undo/redo, Ratio popover, Circle & Mask toggles
        ├── WavePreviewModal.tsx   # Live cloth wave simulation & distance test
        └── WikimediaPanel.tsx     # 5-group Flag & Map Atlas with Flag / Layer / Mask actions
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
