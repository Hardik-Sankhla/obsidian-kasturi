# Changelog — Kasturi 🌸

**Kasturi 🌸 — Official Obsidian Theme**  
Made with ❤️ & 🌸 by [Hardik Sankhla](https://github.com/Hardik-Sankhla) (`https://github.com/Hardik-Sankhla`)

This repository follows [Semantic Versioning](https://semver.org/).

---

## [1.1.0] — 2026-12-28 *(Personal Library & Offline Reading OS Release)*

### Added
- **Library Dashboard & Shelf Styling (`snippets/erp-dashboard.css` & `theme.css`):** Added responsive `.lib-*` styles (book spine cards, Rosewater-to-Saffron progress bars, KPI progress ring, status filter tabs, search/sort bar, tag pills, and light-mode contrast rules) while keeping `theme.css` strictly under 90 KB.
- **Research Observations, Deliverables & Shareables Studio:** Added `.ksh-*` modal and `.lib-obs-*` research observation/milestone styles to `snippets/erp-dashboard.css`, and synced modular **Kasturi Research & PDF Studio** (`kasturi-pdf-studio` v1.1.0 with Claim/Evidence/Method/Question/Limitation pills, Synthesis Matrix / Flashcards / Bibliography exporters, and Social PNG + GitHub README SVG Shareable Studio) into `plugins/kasturi-pdf-studio/` and `snippets/pdf-viewer-fix.css`.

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
