# AGENTS.md — Kasturi Theme (`obsidian-kasturi`)

Strict architectural, CSS, and Obsidian Community Directory rules for this repository. Every automated agent and contributor must follow these invariants without exception.

## 1. Locked Canonical Naming & Identifiers
- **`manifest.json` `"name"`:** `Kasturi` *(NEVER rename once published in the Obsidian Community Directory).*
- **Companion Ecosystem Brands:**
  - Companion Plugin (`kasturi-pdf-studio`): `Kasturi Workbench` *(ID: `kasturi-pdf-studio`)*
  - Reference Vault (`kasturi-workspace-os`): `Kasturi Workspace OS`
- **`manifest.json` `"author"`:** `Hardik Sankhla` *(Plain ASCII text, zero emojis).*
- **Forbidden Tokens:** NEVER put `PDF`, `EPUB`, `Obsidian`, `Plugin`, `Theme`, or emojis in `manifest.json` `name` or `author`. NEVER use the legacy word `sakura` / `Sakura` anywhere in stylesheets, descriptions, docs, or assets.

## 2. GitHub Release & Community Portal Synchronization
1. Theme tags MUST use bare SemVer without a `v` prefix (e.g., `1.2.0`), matching `manifest.json` `"version"`.
2. Every release (`1.2.0`) MUST publish a matching GitHub Release attaching `manifest.json` and `theme.css`, and keep `screenshot.png` (`16:9`, 3:2-safe margins) and `assets/kasturi-cover-3x2.png` (`2400×1600`, `3:2` Retina) crisp and unclipped.
3. Mirror validated companion plugin artifacts cleanly inside `plugins/kasturi-pdf-studio/` (`main.js`, `manifest.json`, `styles.css`, `versions.json`) whenever the plugin updates.

## 3. Stylesheet & Performance Constraints (`theme.css`)
- **Size & Compatibility Budget:** `theme.css` MUST stay strictly **`< 90 KB`** (`< 90,000` bytes), with balanced braces, **zero `!important`**, **zero `:has()`**, **zero `text-indent: 0`**, and **zero `sakura`** references.
- **Single Source of Truth for PDFs:** NEVER include `.pdf-studio-*`, `.pdf-drawer-*`, or `.pdf-container` layout/toolbar overrides inside `theme.css`, and NEVER enable `pdf-viewer-fix` in `config/appearance.json` or installers (`install.sh` / `install.ps1`). PDF styles come solely from `kasturi-pdf-studio/styles.css`.
- **Zero Compositor Bottlenecks:** NEVER apply `backdrop-filter: blur(...)` to `.lin-header`, `.lin-kpi`, `.lin-card`, `.lin-cal-wrap`, `.lin-kb-col`, `.kanban-plugin__lane`, `.graph-controls`, or `.ksh-overlay`, and NEVER use CSS `display: flex` or `order` on File Explorer `.nav-files-container > div` (which breaks Obsidian's `infinityScroll`). Keep `contain: layout style;` on `.lin-card` and `.pdfViewer .page`.
