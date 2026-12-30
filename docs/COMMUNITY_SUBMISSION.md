# Publishing Kasturi to the Obsidian Community Directory

> **Portal Ready:** Theme (`1.2.0`), companion plugin (`1.2.0`, `"name": "Kasturi Workbench"`, `"id": "kasturi-pdf-studio"`), `versions.json`, `screenshot.png`, MIT `LICENSE`, `eslint-plugin-obsidianmd` compliance checks (`0` dynamic code execution, `0` `vault.adapter`, sentence-case commands/settings), GitHub build provenance attestations, and multi-viewport Chromium E2E verification are complete.

## 1. Repository Readiness Checklist (`Hardik-Sankhla/obsidian-kasturi`)

- `manifest.json` is set to `1.2.0` (`minAppVersion: "1.6.0"`, author `"Hardik Sankhla"` plain ASCII text).
- `theme.css` is original code authored by Hardik Sankhla (`MIT License`) at `~85.3 KB` (`< 90 KB`) with zero `!important`, zero `:has()`, zero `backdrop-filter: blur(...)`, zero PDF layout collisions (`.pdfViewer .page` + `.lin-card` `contain: layout style`), zero `text-indent: 0`, zero cyclic CSS variables, native `display: block` File Explorer virtual-scroll compatibility, WCAG AA contrast across all 4 flavors, Dark/Light `color-scheme` `<select>` contrast, leftmost `↩` layout reset action, calm petal-free Right Sidebar native pane styling (`All properties`, `Tags`, `Backlinks`, `Outlinks`, `Outline`), and zero remote network requests.
- `LICENSE` contains the full MIT License (`Copyright (c) 2026 Hardik Sankhla`).
- `screenshot.png` at repo root (`1024 × 576`, 2x Retina `16:9`) has generous 4-side `3:2` center safe margins (plus `assets/kasturi-cover-3x2.png` at `2400 × 1600` native `3:2` Retina).
- Matching GitHub Release (`1.2.0`) attaches `manifest.json` and `theme.css`.

## 2. Submit Kasturi Theme on Obsidian Community Portal

1. Sign in at [`https://community.obsidian.md`](https://community.obsidian.md) and connect GitHub (`Hardik-Sankhla`) under Account Profile.
2. Open **Themes → New theme** (`https://community.obsidian.md/account/themes/new`):
   - **GitHub repository URL:** `https://github.com/Hardik-Sankhla/obsidian-kasturi`
   - **Screenshot path:** `screenshot.png`
   - **Supported modes:** `Dark`, `Light`

## 3. Submit Companion Plugin (`Hardik-Sankhla/kasturi-pdf-studio`)

1. Ensure `manifest.json` (`1.2.0`, `"name": "Kasturi Workbench"`, `"id": "kasturi-pdf-studio"`, `"author": "Hardik Sankhla"`, `minAppVersion: "1.6.0"`), `versions.json`, `package.json`, `package-lock.json`, and GitHub Release (`1.2.0`) attach attested `main.js`, `styles.css`, and `manifest.json`.
2. Open **Plugins → New plugin** (`https://community.obsidian.md/account/plugins/new`):
   - **GitHub repository URL:** `https://github.com/Hardik-Sankhla/kasturi-pdf-studio`
3. Users can also install immediately via **BRAT** (`Hardik-Sankhla/kasturi-pdf-studio`) or the one-line installer in [README.md](../README.md).
