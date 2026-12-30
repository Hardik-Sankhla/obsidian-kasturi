# Changelog — Kasturi

**Kasturi — Official Obsidian Theme**  
Made by [Hardik Sankhla](https://github.com/Hardik-Sankhla) (`https://github.com/Hardik-Sankhla`)

This repository follows [Semantic Versioning](https://semver.org/).

---

## [1.2.0] — 2026-12-30 *(CSS Decoupling, GPU Compositor Overhaul & Kasturi Workbench Sync)*

### Changed & Optimized
- **Decoupled PDF Layout from `theme.css` & Retired `pdf-viewer-fix.css`:** Stripped all `.pdf-container`, `--pdf-studio-drawer-width`, `.pdf-toolbar`, `.pdf-sidebar-container`, `.textLayer`, and `.pdf-thumbnail-view` CSS rules out of `theme.css` so bundled **Kasturi Workbench** (`plugins/kasturi-pdf-studio/styles.css`) is the single source of truth (`theme.css` at `85.26 KB`, `0 !important`, `0 :has()`). Removed `pdf-viewer-fix.css` from `install.sh` / `install.ps1` and `appearance.json` defaults.
- **Eliminated Heavy `backdrop-filter: blur(...)` Compositing:** Removed `backdrop-filter: blur(...)` from `.lin-header`, `.lin-kpi`, `.lin-card`, `.lin-cal-wrap`, `.lin-kb-col`, `.kanban-plugin__lane`, `.graph-controls`, and `.ksh-overlay` across `theme.css` and `snippets/erp-dashboard.css`, and added `contain: layout style` on `.pdfViewer .page` and `.lin-card` for smooth Linux/Electron scrolling.
- **Canonical Community Directory Branding (`plugins/kasturi-pdf-studio/ 1.2.0`):** Synced **Kasturi Workbench** (`id: kasturi-pdf-studio`), plain-text `Hardik Sankhla` manifest authorship, Lucide `"layers"` icon, pixel-locked `.textLayer`/`.canvasWrapper` PDF highlights (`mix-blend-mode: normal` RGBA fills), `ResizeObserver`/scroll popover clamping below `.pdf-toolbar`, and `.pdfViewer`-scoped selection listeners.

---

## [1.1.4] — 2026-12-29 *(Large-Directory `infinityScroll` Cache Fix & High-DPI 3:2 Safe Cover Assets)*

### Fixed & Updated
- **Large-Directory `infinityScroll` Virtualizer Invalidation (`plugins/kasturi-pdf-studio/ 1.1.4`):** Added explicit `info.computed = false` / `info.hidden = false` invalidation and `infinityScroll.invalidateAll()` across `view.fileItems` whenever `FileExplorerView.getSortedFolderItems` reorders root items, ensuring directories with 20–100+ expanded files never disappear or leave blank virtual-scroll gaps.
- **High-DPI Zero-Crop Cover &amp; Portal Showcase (`screenshot.png` &amp; `assets/kasturi-cover-3x2.png`):** Upgraded `assets/kasturi-cover-3x2.png` to razor-sharp `2400 × 1600` (`3:2` 2x Retina) and `screenshot.png` to `1024 × 576` (`16:9` 2x Retina) with generous 4-side safe margins so zero letters or cards clip on `community.obsidian.md` or in-app theme cards.

---

## [1.1.3] — 2026-12-29 *(Obsidian Community Directory Compliance, File Explorer Virtualizer Fix & Crisp Ribbon Icon)*

### Fixed
- **Obsidian Community Directory Compliance (`plugins/kasturi-pdf-studio/ 1.1.3`):** Restored `"name": "Kasturi PDF Studio"` in `manifest.json` to match the registered Community Directory listing, removed `new Function()` dynamic code execution and `vault.adapter` reads completely, and standardized command/settings labels to Obsidian sentence-case guidelines.
- **Eliminated File Explorer Virtual-Scroll Blank Gaps (`theme.css`, `snippets/erp-dashboard.css`, `plugins/kasturi-pdf-studio/ 1.1.3`):** Removed `display: flex; flex-direction: column;` and CSS `order` overrides from `.nav-files-container > div` so Obsidian's `vInfinityScroll` spacer heights and `scrollTop` DOM culling remain 100% synchronized in native `display: block` flow when large folders expand, delegating root folder/dashboard ordering cleanly to `FileExplorerView.getSortedFolderItems`. Kept `theme.css` at `88.4 KB` (`< 90 KB`, `0 !important`, `0 :has()`).
- **Full-Size Leftmost Ribbon Reset Icon (`plugins/kasturi-pdf-studio/ 1.1.3`):** Switched the top-left Reset Default Layout ribbon button to Obsidian's built-in `24×24` Lucide `"undo-2"` icon (fixing the `100×100` `addIcon` viewBox mismatch that rendered a tiny 1px dot).

---

## [1.1.2] — 2026-12-28 *(Large-PDF Zero-Lag Hotfix & File Explorer Guide-Line Removal)*

### Fixed & Optimized
- **Removed File Explorer Vertical Indent Lines &amp; Nested Collapse Chevrons (`theme.css`, `snippets/erp-dashboard.css`):** Zeroed `--indentation-guide-width` / `--nav-indentation-guide-width`, stripped `border-inline-start` / `border-left` on `.tree-item-children` &amp; `.nav-folder-children` across all folder depths, hid nested `.collapse-icon` chevrons, and eliminated all remaining `:has()` selectors from `erp-dashboard.css` while keeping `theme.css` at `~89.2 KB` (`< 90 KB`, zero `!important`, zero `:has()`).
- **Large-PDF Zero-Lag Engine (`plugins/kasturi-pdf-studio/ 1.1.2`, `snippets/pdf-viewer-fix.css`):** Eliminated `revealLeaf` focus-stealing loops on PDF open, removed `.md` disk writes &amp; full-vault metadata scans during PDF page scrolling (`5.1 ms` per 100 pages on 2,020-page PDFs), replaced GPU canvas `filter: sepia(...)` shaders with a lightweight warm page wash, and switched File Explorer ordering to `O(1)` root-only `MutationObserver`.

---

## [1.1.1] — 2026-12-28 *(One-Stop `☰` Command Navigator, Live Cursor Glimpse & Leftmost Reset Action)*

### Added & Updated
- **One-Stop Right Sidebar w/ `☰` Architectural Selector &amp; Cursor Glimpse:** Upgraded synced `plugins/kasturi-pdf-studio/` &amp; `snippets/pdf-viewer-fix.css` with a 3-line `☰` menu (`HOME`, `LIBRARY`, `KANBAN`, `KASTURI`, `SYSTEMS`, `ENG &amp; CAREER`, `READING &amp; NOTES`, `APPEARANCE`) paired with an instantaneous cursor-responsive Glimpse preview card (live metrics, clickable library/note links, and 1-click **Appearance Studio** controls).
- **Leftmost `↩` Reset Default Layout Ribbon Action (`theme.css`, `plugins/kasturi-pdf-studio/`):** Added `.workspace-ribbon .kasturi-reset-ribbon-btn` (`order: -1`) and `resetWorkspaceLayout()` so accidentally emptied sidebars restore cleanly to the canonical Kasturi layout (`Files + Search + Bookmarks`, `Dashboard.md`, `Kasturi Studio + Library + Backlinks + Outlinks + Tags + Properties + Outline`) in one click while keeping `theme.css` strictly under 90 KB (`~88.8 KB`, zero `!important`, zero `:has()`).
- **Showcase Media &amp; Multi-Vault Sync Parity:** Refreshed screenshots (`18` PNGs @ 2x DPR, `kasturi-cover-3x2.png`, `screenshot.png`) and 60fps MP4/GIF walkthroughs demonstrating the `☰` navigator, live cursor glimpse, Notes deliverables strip, and leftmost layout reset icon.

---

## [1.1.0] — 2026-12-28 *(Personal Library OS & Unified UI/UX Release)*

### Added & Redesigned
- **Unified Kasturi Button & Surface Architecture (`theme.css`, `snippets/erp-dashboard.css`, `plugins/kasturi-pdf-studio/`):** Standardized controls across dashboards and PDF Studio (`height: 30px`, `border-radius: 7px`, `1px` hairline borders, `-1px` hover lift, `:focus-visible` rings, and `tabular-nums` alignment) alongside `10px` cards and `14px` modals.
- **Minimal Editorial Share Cards (`.kasturi-share-btn`):** Replaced oversized animated controls with a single unified `30px` `.kasturi-share-btn` (`Share`) in every dashboard header opening a centered wide curved popup (`860px`, `16px` radius) for PNG share cards and GitHub README SVGs.
- **Harmonic Monochrome File Explorer (`[data-kpath]`):** Hid noisy folder collapse chevrons in File Explorer, replaced multi-color rainbow folder overrides with unified warm Kasturi monochrome folder icons (`#a69b9f` → `#f5e0dc` Dark / `#6c6f85` → `#9f3e59` Light) and crisp borderless active states, and ordered core folders (`Library/` first) via CSS `order` on `data-kpath` with **zero `:has()`** selectors.
- **Unified Dashboard Scale &amp; Library OS (`snippets/erp-dashboard.css` &amp; `theme.css`):** Aligned all 6 dashboards (`Dashboard`, `Library`, `Kanban`, `ML Systems`, `Engineering`, `Career`) to identical `.lin-dash-root` header/KPI padding, `44×44` circular progress rings, and `12px` spacing while keeping `theme.css` strictly under 90 KB (`~88.5 KB`, zero `!important`, zero `:has()`).
- **Light Mode WCAG AA & Reading Ergonomics (`theme.css` & `snippets/dev-productivity.css`):** Fixed cyclic `--kb` variable definition, added full `body.theme-light` `--kw3..--kw9` surface tokens, calibrated Vellum & Alabaster semantic badge/status/popover contrast to WCAG AA, and refined Markdown note ergonomics (`box-sizing: border-box`, `72ch` comfortable reading measure, responsive narrow-pane tables).
- **Context-Aware Right Sidebar, Native Panes & Deliverables:** Synced modular **Kasturi Research & PDF Studio** (`kasturi-pdf-studio` v1.1.0 with auto-adapting `Reading & Notes` clickable vault rows/quote clipper, `Kasturi Studio` inline 4-pill `Unread | Reading | Done | Ref` PDF status bar replacing native `<select>` dropdowns, calm `Kasturi Library` single-row telemetry bar, single-row 6-ink + `+` custom picker, compact two-tier floating popover, `Claim/Evidence/Method/Question/Limitation` pills, and Synthesis Matrix / Flashcards / Bibliography exporters), plus petal-free Dark/Light right-sidebar inspector styling (`All properties`, `Tags`, `Backlinks`, `Outlinks`, `Outline`, tabular `.tree-item-flair` pills, and global `color-scheme` `<select>` contrast fix).

---

## [1.0.2] — 2026-12-26 *(Sub-90 KB Size Optimization & 3:2 Safe Cover)*

### Changed & Fixed
- **Sub-90 KB `theme.css` Size Pass (`110 KB → 89.2 KB`):** Factorized `<g>`/`<path>`/stamen groups inside inline Kasturi blossom SVGs, enabled clean `:is(...)` selector grouping + `csso` deduplication, aliased repeating theme tokens cleanly (`--kb`, `--ks`, `--kp`, `--ka`, `--kb1`), and preserved 100% computed style parity and all 11 Kasturi visual checks.
- **Cover Assets (`screenshot.png` & `assets/kasturi-cover-3x2.png`):** Re-framed `screenshot.png` (`512 × 288`) with `3:2` center safe margins so zero letters clip on `object-fit: cover` cards, and added native `1200 × 800` (`3:2`) cover asset `assets/kasturi-cover-3x2.png`.

---

## [1.0.1] — 2026-12-26 *(CSS Optimization & Community Scorecard Compliance)*

### Changed & Fixed
- **Zero-Warning CSS Cleanup (`theme.css` & `snippets/pdf-viewer-fix.css`):** Replaced all `!important` overrides with scoped selector specificity, removed `:has()` and partial-support `text-indent: 0` rules, consolidated duplicate CSS & Kasturi `<defs>/<use>` SVG definitions (reducing `theme.css` by **56%** from `253 KB` to `110 KB` with 100% computed style parity).
- **Re-Framed Community Thumbnail (`screenshot.png`):** Adjusted horizontal safe insets on the `512 × 288` preview image so title typography and cards never clip inside the Obsidian Community directory card.
- **Documentation & Plugin Sync:** Added [`CONTRIBUTING.md`](./CONTRIBUTING.md) and updated bundled `plugins/kasturi-pdf-studio/` mirror to `1.0.2`.

---

## [1.0.0] — 2026-12-26 *(First Stable Public Release)*

### Added & Polished
- **WCAG-Calibrated Code Syntax Spectrum:** Full CodeMirror 6 & Prism (`--code-*` and `.token.*`) variables tuned across all 4 flavors (**Kasturi Dusk**, **Kasturi Midnight**, **Kasturi Vellum**, **Kasturi Alabaster**) with Light Mode syntax colors `≥ 4.5:1`.
- **Light Mode Checkbox & Kasturi Stationery Contrast:** High-contrast Light Vellum / Alabaster rules for custom checkbox markers (`[!]`, `[?]`, `[>]`, `[*]`, `[i]`, `[-]`), `[!kasturi]` callout accents, and crisp white checked 5-petal icons over `#b4506a`.
- **Obsidian Core Views & Modals:** Dedicated styling for **Obsidian Core Bases** (`.bases-header`, `.bases-table*`, `.bases-cards*`, `.bases-kanban*`), **Command Palette / Quick Switcher** (`.prompt*`), **Graph Controls** (`.graph-controls*`), and **Mobile** navigation drawers (`.workspace-drawer*`, `.mobile-navbar*`, `.is-phone`).
- **Responsive Narrow-Pane Status Bar:** Compacts the status emblem to `Kasturi 🌸` under `780px` with `white-space: nowrap` overflow protection.

---

## [0.9.0] — 2026-12-26 *(Pre-1.0 Stabilization Release)*

- Initial pure MIT CSS architecture (`theme.css`), Style Settings schema (`kasturi-theme-settings`), asymmetric translucent Cherry Blossom backdrop, notebook stationery (`kasturi-dots`, `kasturi-grid`, `kasturi-ruled`), modular CSS snippets, and guided terminal installers (`install.sh`, `install.ps1`).
