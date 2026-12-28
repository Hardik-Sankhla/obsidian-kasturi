<p align="center">
  <img src="./assets/kasturi-banner.svg" alt="Kasturi 🌸 — Official Obsidian Theme" width="100%" />
</p>

<p align="center">
  <strong>Kasturi 🌸 — Official Obsidian Theme</strong> · v1.1.1 (<a href="./CHANGELOG.md">Changelog</a>)<br/>
  Made with ❤️ &amp; 🌸 by <a href="https://github.com/Hardik-Sankhla">Hardik Sankhla</a> (<a href="https://github.com/Hardik-Sankhla">https://github.com/Hardik-Sankhla</a>)<br/>
  <sub>Warm precision for deep reading, research, engineering dashboards, and knowledge craft.</sub>
</p>

<p align="center">
  <a href="#one-command-terminal-setup">Terminal Installer</a> ·
  <a href="#guided-setup-walkthrough">Setup Video</a> ·
  <a href="#manual-installation">Manual Setup</a> ·
  <a href="#complete-visual-showcase-18-views">Showcase</a> ·
  <a href="https://github.com/Hardik-Sankhla/kasturi-pdf-studio">PDF Studio Plugin</a> ·
  <a href="https://github.com/Hardik-Sankhla/kasturi-workspace-os">Workspace OS Vault</a> ·
  <a href="./CHANGELOG.md">Changelog (v1.1.1)</a>
</p>

---

**Kasturi** is an original **Obsidian** theme, multi-column layout system, and productivity workspace crafted from the ground up under the [MIT License](./LICENSE). It unifies four calibrated Dark &amp; Light flavors (**Kasturi Dusk**, **Kasturi Midnight**, **Kasturi Vellum**, **Kasturi Alabaster**), translucent **Cherry Blossom** stationery layers, **Kasturi Multi-Column** cards, Bento analytics dashboards, master Kanban workflows, dual terminals, Obsidian Canvas styling, **[Kasturi Research & PDF Studio](https://github.com/Hardik-Sankhla/kasturi-pdf-studio)**, and **[Kasturi Workspace OS](https://github.com/Hardik-Sankhla/kasturi-workspace-os)**.

---

### New in v1.1.1 — One-Stop `☰` Command Navigator, Live Cursor Glimpse &amp; 1-Click Layout Reset
- **One-Stop Right Sidebar w/ `☰` Selector &amp; Cursor Glimpse:** Click the crisp 3-line `☰` toggle inside `Kasturi Studio` to glide across **HOME**, **LIBRARY**, **KANBAN**, **KASTURI**, **SYSTEMS**, **ENG &amp; CAREER**, **READING &amp; NOTES**, and **APPEARANCE** — hovering any row updates a live interactive preview panel before opening it, with 1-click theme flavor, stationery surface, ambient petals, and Share controls.
- **Leftmost `↩` Reset Default Layout Ribbon Button:** Restore the default Kasturi split layout (`Files/Search/Bookmarks`, `Dashboard.md`, `Kasturi Studio/Library/Inspectors`) in one click from the top-left ribbon icon, sidebar topbar, or Command Palette (`Reset workspace layout to default`).
- **Unified `kasturi-pdf-studio` (v1.1.1):** Modular ES-bundled engine with compact two-tier floating selection popover (Dark &amp; Light mode calibrated), context-aware Right Sidebar (`Reading &amp; Notes` vs `Kasturi Studio` w/ inline `4-pill` PDF status bar, single-row 6-ink + `+` custom picker, inline Opacity slider, `2×2` actions, and `Notes` deliverables strip), permanent `Kasturi Library` tab, structured observation types, companion Markdown sync, and **Synthesis Matrix / Flashcards / Bibliography** exporters.
- **Unified Kasturi Design System, Calm Inspector &amp; Monochrome Explorer:** Consistent `30px` / `7px` controls across all 6 dashboards and PDF Studio, WCAG AA contrast across all 4 flavors (`Dusk`, `Midnight`, `Vellum`, `Alabaster`), Dark/Light `color-scheme` `<select>` contrast fix, petal-free native Right Sidebar panes (`All properties`, `Tags`, `Backlinks`, `Outlinks`, `Outline` w/ `.tree-item-flair` pill badges), clean root-level dashboards (`Dashboard.md`, `Library Dashboard.md`, `Kanban Dashboard.md`, plus `Projects/Kasturi/` ecosystem hub), arrow-free File Explorer with warm monochrome folder icons (`#a69b9f` → `#f5e0dc`), and `[data-kpath]` priority (`Library/` first, zero numeric prefixes, zero `:has()`).
- **Editorial Share &amp; GitHub Profile Studio (`Share`):** Unified `.kasturi-share-btn` triggers across all dashboard headers launch a centered wide Share Studio popup (`16px` curved corners) with client-side PNG share cards (`16:9`, `1:1`, `9:16`) and standalone Dark/Light SVG + Markdown generators for your GitHub profile `README.md`.

## Choose Your Path

| Mode | Best For | What Gets Installed |
|---|---|---|
| **`[1]` Theme Only** | Upgrading an existing vault's look &amp; typography | `Kasturi` theme (`4` flavors + translucent Kasturi + Bento/Multi-Column CSS) |
| **`[2]` Recommended Setup** *(Default)* | Obsidian researchers, engineers &amp; power users | **Kasturi Theme** + **[Kasturi Research & PDF Studio](https://github.com/Hardik-Sankhla/kasturi-pdf-studio)** + Style Settings &amp; snippet presets |
| **`[3]` Kasturi Workspace OS** | Starting immediately with live Dashboards, Kanban &amp; examples | Clones [`Hardik-Sankhla/kasturi-workspace-os`](https://github.com/Hardik-Sankhla/kasturi-workspace-os) pre-wired with Dataview, Kanban, Calendar, Canvas &amp; `.base` trackers |

---

## One-Command Terminal Setup

The interactive installers auto-detect local Obsidian vaults from Obsidian's registry, back up existing `appearance.json` / `community-plugins.json`, apply `#f5e0dc` Rosewater, and wire your selected mode automatically.

### Linux &amp; macOS (`install.sh`)

```bash
curl -fsSL https://raw.githubusercontent.com/Hardik-Sankhla/obsidian-kasturi/main/install.sh | bash
```

**Unattended / Scripted Example:**

```bash
# Install Kasturi Theme + PDF Studio + presets into a specific vault
curl -fsSL https://raw.githubusercontent.com/Hardik-Sankhla/obsidian-kasturi/main/install.sh | \
  bash -s -- --mode recommended --vault "$HOME/Documents/MyVault" --yes

# Or clone the complete pre-wired Kasturi Workspace OS vault
curl -fsSL https://raw.githubusercontent.com/Hardik-Sankhla/obsidian-kasturi/main/install.sh | \
  bash -s -- --mode vault --vault "$HOME/Documents/Kasturi-Workspace-OS" --yes
```

### Windows PowerShell (`install.ps1`)

```powershell
irm https://raw.githubusercontent.com/Hardik-Sankhla/obsidian-kasturi/main/install.ps1 | iex
```

**Unattended / Scripted Example (PowerShell):**

```powershell
& ([scriptblock]::Create((irm https://raw.githubusercontent.com/Hardik-Sankhla/obsidian-kasturi/main/install.ps1))) -Mode recommended -VaultPath "$HOME\Documents\MyVault" -Yes
```

---

## Guided Setup Walkthrough

*Watch the complete 5-step flow: running `install.sh` → auto-selecting a vault → verifying `Settings → Appearance → Kasturi` → choosing Dusk/Midnight/Vellum/Alabaster &amp; Kasturi options in `Style Settings` → confirming `Kasturi PDF Studio` in `Community plugins` → landing inside the live workspace.*

<p align="center">
  <img src="./assets/kasturi-setup-guide.gif" alt="Kasturi Guided Setup Walkthrough" width="94%" />
</p>

> Full HD MP4: [`./assets/kasturi-setup-guide.mp4`](./assets/kasturi-setup-guide.mp4)

### Step-by-Step First-Run Checklist Inside Obsidian

1. **Reload Obsidian** after running the installer (`Ctrl/Cmd + P` → **Reload app without saving**).
2. **Confirm Appearance (`Settings → Appearance`):** Ensure **Themes** is set to **Kasturi** and Accent Color is `#f5e0dc`.
3. **Customize Flavors &amp; Stationery (`Settings → Community plugins → Style Settings`):**
   - Enable **Style Settings** (`kasturi-theme-settings`) to switch between **Kasturi Dusk**, **Kasturi Midnight**, **Kasturi Vellum**, and **Kasturi Alabaster**, change default **Notebook Paper** (`Plain`, `Dot Grid`, `Engineering Grid`, `Ruled Lined`), or toggle Cherry Blossom and workspace options individually.
   - *(All Cherry Blossom canopy, blooming checkboxes, floral dividers, and Dusk styling work cleanly even without extra plugins.)*
4. **Confirm Kasturi PDF Studio (`Settings → Community plugins`):** Toggle **Kasturi Research &amp; PDF Studio** ON (or enable all plugins if using Mode `[3]` Kasturi Workspace OS), then use the calm **Right Sidebar** (`Reading &amp; Notes` on Markdown notes, `Kasturi Studio` + inline 4-pill status bar on `.pdf` files, or permanent `Library` tab) and floating selection capsule.

---

## Manual Installation

1. **Install Kasturi Theme:** Download `manifest.json` and `theme.css` into `.obsidian/themes/Kasturi/` inside your vault, then select **Kasturi** under **Settings → Appearance → Themes**.
2. **Install Kasturi PDF Studio** *(optional)*: Install directly via [BRAT](https://github.com/TfTHacker/obsidian42-brat) using `Hardik-Sankhla/kasturi-pdf-studio`, or copy `plugins/kasturi-pdf-studio/` into `.obsidian/plugins/kasturi-pdf-studio/`.
3. **Apply Reference Settings** *(optional)*: Copy [`config/appearance.json`](./config/appearance.json) into `.obsidian/appearance.json` and [`config/style-settings.json`](./config/style-settings.json) into `.obsidian/plugins/obsidian-style-settings/data.json`.

---

## Full Feature Walkthrough Videos

### 1. Complete Workspace &amp; Kasturi Sanctuary Tour
*Empty Sanctuary → Bento Dashboard → Scrolled Calendar, Heatmap, Focus Tasks &amp; Dual Interactive Terminals → Master Kanban → Kasturi Notebooks → Obsidian Canvas → Light Vellum.*

<p align="center">
  <img src="./assets/kasturi-intro.gif" alt="Kasturi Complete Workspace Walkthrough" width="94%" />
</p>

> Full HD MP4: [`./assets/kasturi-intro.mp4`](./assets/kasturi-intro.mp4)

### 2. Kasturi PDF Studio Tour (Zero-Reload Highlights, 4-Pill Status Bar &amp; Paper Modes)
*Calm Right Sidebar (`Reading &amp; Notes`, `Library` &amp; `Studio`) → Two-tier floating selection capsule without focus theft → Calibrated palette &amp; live Opacity slider → Inline 4-pill PDF status bar (zero white `<select>` menus) → Observation types (`Claim + #thesis`) → Markdown &amp; Synthesis Matrix exports → Sepia, Dark/Inverted &amp; Light Vellum Paper Modes.*

<p align="center">
  <img src="./assets/kasturi-pdf-studio-tour.gif" alt="Kasturi PDF Studio Walkthrough" width="94%" />
</p>

> Full HD MP4: [`./assets/kasturi-pdf-studio-tour.mp4`](./assets/kasturi-pdf-studio-tour.mp4)

### 3. All 4 Theme Flavors, Notebook Paper &amp; Responsive Split-Pane Adaptation
*Live transitions across Dusk, OLED Midnight, Vellum, Alabaster, Kasturi Stationery (`dots`, `grid`, `ruled`), and container-query multi-pane resizing.*

<p align="center">
  <img src="./assets/kasturi-flavors-responsive.gif" alt="Kasturi 4 Flavors and Responsive Split-Pane Tour" width="94%" />
</p>

> Full HD MP4: [`./assets/kasturi-flavors-responsive.mp4`](./assets/kasturi-flavors-responsive.mp4)

---

## Complete Visual Showcase (18 Views · `1440×900` @ 2x DPR)

### 1. Cherry Blossom Sanctuary, Bento Dashboards &amp; Personal Library OS

| Personal Library &amp; Research OS (`Library Dashboard.md`) | Bento Dashboard (`Dashboard.md` · `Share` &amp; `Reading & Notes`) |
|---|---|
| ![Personal Library OS](./assets/kasturi-library-dashboard.png) | ![Kasturi Bento Dashboard](./assets/kasturi-dashboard.png) |

| Cherry Blossom Sanctuary (Arrow-Free Monochrome Explorer) | Scrolled Dashboard (Continue Reading, Heatmap, Tasks &amp; Quick Notes) |
|---|---|
| ![Kasturi Empty Sanctuary](./assets/kasturi-empty-sanctuary.png) | ![Kasturi Calendar &amp; Heatmap](./assets/kasturi-dashboard-calendar-tasks.png) |

| Kasturi Share Studio (PNG Cards &amp; GitHub Profile SVG) | Dual Interactive Terminals &amp; Split-Pane Cheatsheet |
|---|---|
| ![Kasturi Share Studio](./assets/kasturi-flex-studio.png) | ![Kasturi Dual Terminals](./assets/kasturi-terminals-cheatsheet.png) |

### 2. All 4 Curated Color Flavors (Dark &amp; Light)

| Kasturi Dusk *(Default Dark · Rosewater `#f5e0dc`)* | Kasturi Midnight *(OLED Dark · `#0e0d10`)* |
|---|---|
| ![Kasturi Dusk](./assets/kasturi-dashboard.png) | ![Kasturi Midnight](./assets/kasturi-midnight.png) |

| Kasturi Vellum *(Default Light · Rose-Berry `#b4506a`)* | Kasturi Alabaster *(Warm Light · `#a84b5c`)* |
|---|---|
| ![Kasturi Light Vellum](./assets/kasturi-light-vellum.png) | ![Kasturi Light Alabaster](./assets/kasturi-light-alabaster.png) |

### 3. Master Kanban, Kasturi Notebooks, Canvas &amp; `.base` Trackers

| Unified Master Kanban &amp; Live Filter Chips | Kasturi Notebooks (`kasturi-grid` &amp; `kasturi-ruled`) |
|---|---|
| ![Kasturi Kanban](./assets/kasturi-kanban.png) | ![Kasturi Notebooks](./assets/kasturi-notebook-modes.png) |

| Obsidian Canvas (Kasturi Dot-Grid &amp; Branch Backdrop) | Engineering Study Example &amp; `.base` Tracker |
|---|---|
| ![Kasturi Canvas](./assets/kasturi-canvas.png) | ![Kasturi Examples and Base View](./assets/kasturi-examples-base.png) |

### 4. Kasturi PDF Studio &amp; Responsive Split-Pane Layouts

| PDF Studio Right Sidebar &amp; Palette | Text-Anchored Marginalia &amp; Markdown Export |
|---|---|
| ![Kasturi PDF Studio](./assets/kasturi-hero-preview.png) | ![Kasturi Notes Editor](./assets/kasturi-notes-export.png) |

| Adaptive Sepia &amp; Dark/Inverted Paper Modes | Responsive Container-Query Split Panes (`460px / 420px / 396px`) |
|---|---|
| ![Kasturi Sepia and Dark Paper Modes](./assets/kasturi-pdf-paper-modes.png) | ![Kasturi Responsive Split View](./assets/kasturi-responsive-split.png) |

---

## 4 Curated Color Flavors (Style Settings)

| Flavor | Mode | Canvas | Sidebar | Accent | Accent Text Ink |
|---|---|---|---|---|---|
| **Kasturi Dusk** *(Default)* | Dark | `#161417` | `#1d1a1f` | `#f5e0dc` (Rosewater) | `#161417` (`14.46:1`) |
| **Kasturi Midnight** | OLED Dark | `#0e0d10` | `#141217` | `#f5e0dc` (Rosewater) | `#161417` (`14.46:1`) |
| **Kasturi Vellum** *(Default)* | Light | `#eff1f5` | `#e6e9ef` | `#b4506a` (Rose-Berry) | `#ffffff` (`4.89:1`) |
| **Kasturi Alabaster** | Warm Light | `#f2efe9` | `#e9e4db` | `#a84b5c` (Warm Berry) | `#ffffff` (`5.49:1`) |

---

## Complete Feature Suite

### 1. Translucent Background Cherry Blossoms (`theme.css`)
- **Organic, Asymmetric Background Layering**: Delicate 5-petal notched Kasturi blossoms, trailing bark branches, buds, and wind-drifted petals sit strictly in the workspace background (`opacity 0.16–0.34`), while elevated frosted-glass cards (`backdrop-filter: blur(8px)`), prose, task dates, and metrics stay crisp in the foreground (`z-index: 2`).
- **Notebook Paper Modes**: Switch globally via **Style Settings → Kasturi** or per-note via YAML `cssclasses: [kasturi-dots]`, `[kasturi-grid]`, or `[kasturi-ruled]`.
- **Blooming UI Details**: Notched 5-petal Kasturi blossom task checkboxes (`input[type="checkbox"]`) + WCAG-calibrated Dark &amp; Light `!`, `?`, `>`, `*`, `i`, `-` task glyphs, transparent-backdrop floral horizontal rules (`---`), `[!kasturi]` callouts, and narrow-pane-aware `Kasturi · ❤️ Hardik 🌸` status emblem.
- **Full Core UI &amp; Syntax Calibration**: Complete CodeMirror 6 &amp; Prism `--code-*` syntax spectrum across all 4 flavors, plus dedicated styles for **Obsidian Core Bases** (`.bases-*`), **Command Palette** (`.prompt`), **Graph Controls**, and **Mobile** navigation drawers.
- **Zero-Config Defaults + Opt-Out Toggles**: Active out of the box without requiring extra setup; every layer can be hidden individually via **Style Settings**.

### 2. Bento Dashboards, Analytics &amp; Dual Terminals (`snippets/erp-dashboard.css`)
- **Responsive `@container` Grid**: 4-column KPI cards (`4 -> 2x2 -> 1 col`), Grafana-style domain bars, SVG completion ring, editable Pomodoro Focus Timer, 12-week Activity Heatmap, and sliding Semantic Horizontal Calendar.
- **Unified Master Kanban**: Domain/tag filter chips above translucent lanes and cards forward over the Kasturi backdrop.
- **Dual Interactive Terminals**: Separate **Obsidian Terminal** and **System Terminal** panes with translucent command echoes, tabs, quick command chips, and a side-by-side Split-Pane Cheatsheet.

### 3. Editorial Typography &amp; Kasturi Multi-Column (`snippets/dev-productivity.css`, `snippets/kasturi-multi-column.css`)
- **Translucent Gradient Headings**, responsive `> [!multi-column]` Flex/Grid callout cards, `.list-cards` grids, step-flow pipelines (`.flow-steps`), `.spec-grid` cards, sleek striped tables, and Obsidian `.base` tracker views.

### 4. Kasturi Research &amp; PDF Studio ([`kasturi-pdf-studio`](https://github.com/Hardik-Sankhla/kasturi-pdf-studio))
- **Calm Right Sidebar &amp; Native Utility Polish:** Global Dark/Light `color-scheme` + `<option>` contrast fix, petal-free `.mod-right-split` surfaces, tabular `.tree-item-flair` count pills across `All properties`, `Tags`, `Backlinks`, `Outlinks`, and `Outline`, left-aligned pane toolbars, and clickable `Reading &amp; Notes` / `Kasturi Library` / `Kasturi Studio` inspector tabs paired with the ultra-compact two-tier floating selection capsule and PDF toolbar strip (`Paper`, `Library`, `Studio`).
- **Zero-Reload Sidecar Persistence &amp; Two-Way Companion Notes:** Annotations, observation types (`Claim`, `Evidence`, `Method`, `Question`, `Limitation`), and reading progress store in plugin `data.json` and fenced `Library/Notes/<Title> - Notes.md` blocks (`<!-- kasturi-annotations:start/end -->`)—never mutating `.pdf` binaries.
- **Virtualized PDF.js Sync &amp; Touch Support:** Hooks into `pagerendered` &amp; `textlayerrendered` (including async distant-page pulse timing), supports mouse + touch/stylus (`pointerup`) drag selection, preserves zoom presets, and resumes your last page automatically.
- **Full Research &amp; Shareable Suite:** Chisel Highlighter, Underline, Anchored Note, Eraser, `Ctrl+Z` / `Ctrl+Y` undo/redo, Obsidian Command Palette shortcuts, 1-click **Literature Synthesis Matrix / Flashcards / Bibliography** exporters, and **Editorial Share** PNG + GitHub README SVG cards.

---

## Repository Structure

```text
.
├── manifest.json                         # Kasturi theme manifest (v1.1.1, by Hardik Sankhla)
├── CHANGELOG.md                          # Release history & v1.1.1 details
├── CONTRIBUTING.md                       # Theme & CSS contribution guidelines
├── theme.css                             # Original standalone Kasturi theme (MIT)
├── screenshot.png                        # 512x288 Community Theme preview image
├── LICENSE                               # MIT License (Copyright 2026 Hardik Sankhla)
├── install.sh                            # Interactive Linux/macOS setup script
├── install.ps1                           # Interactive Windows PowerShell setup script
├── assets/
│   ├── kasturi-banner.svg                # GitHub hero banner with Cherry Blossoms & UI preview
│   ├── kasturi-logo.svg                  # 64x64 Kasturi nib-and-blossom emblem
│   ├── kasturi-setup-guide.{mp4,gif}     # Step-by-step guided installer & Obsidian setup video
│   ├── kasturi-intro.{mp4,gif}           # Complete workspace & Kasturi walkthrough
│   ├── kasturi-pdf-studio-tour.{mp4,gif} # Kasturi PDF Studio interactive walkthrough
│   ├── kasturi-flavors-responsive.{mp4,gif} # 4 flavors & responsive split-pane walkthrough
│   └── kasturi-*.png                     # 18 crisp 1440x900 @ 2x showcase screenshots (+ cover)
├── config/                               # Reference appearance, plugins & Style Settings JSON
├── docs/
│   ├── COMMUNITY_SUBMISSION.md           # Obsidian Community directory submission checklist
│   └── LAUNCH_KIT.md                     # Community release kit
├── plugins/kasturi-pdf-studio/           # Offline mirror of Kasturi PDF Studio plugin
├── scripts/package-workspace-os.sh       # Kasturi Workspace OS archive packager
└── snippets/                             # Standalone modular Kasturi CSS snippets
```

---

<p align="center">
  <strong>Kasturi 🌸 — Official Obsidian Theme</strong> · v1.1.1 (<a href="./CHANGELOG.md">Changelog</a>)<br/>
  Made with ❤️ &amp; 🌸 by <a href="https://github.com/Hardik-Sankhla">Hardik Sankhla</a> (<a href="https://github.com/Hardik-Sankhla">https://github.com/Hardik-Sankhla</a>) · <a href="./LICENSE">MIT License</a>.
</p>
