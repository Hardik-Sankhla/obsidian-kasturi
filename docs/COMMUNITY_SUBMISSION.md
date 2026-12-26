# Publishing Kasturi to the Obsidian Community Directory

> **v1.0.0 Ready:** Theme, plugin, `versions.json`, `screenshot.png`, MIT `LICENSE`, and verification suites are complete for Obsidian Community submission once repositories are set to Public.

## 1. Repository Readiness Checklist (`Hardik-Sankhla/obsidian-kasturi`)

- `manifest.json` is set to `1.0.0` (`minAppVersion: "1.6.0"`, author `"Hardik Sankhla ❤️ 🌸"`).
- `theme.css` is original code authored by Hardik Sankhla (`MIT License`) with zero third-party theme leftovers.
- `LICENSE` contains the full MIT License (`Copyright (c) 2026 Hardik Sankhla`).
- `screenshot.png` at repo root is an exact **512 × 288 px (16:9)** theme preview.
- Matching GitHub Release (`1.0.0`) attaches `manifest.json` and `theme.css`.

## 2. Submit Kasturi Theme to Obsidian (At `1.0.0` Launch)

Submit through [`https://community.obsidian.md`](https://community.obsidian.md) (signed in with your Obsidian account) or mirror in `obsidianmd/obsidian-releases` (`community-css-themes.json`):

```json
{
  "name": "Kasturi",
  "author": "Hardik Sankhla",
  "repo": "Hardik-Sankhla/obsidian-kasturi",
  "screenshot": "screenshot.png",
  "modes": ["dark", "light"],
  "branch": "main"
}
```

## 3. Submit Companion Plugin (`Hardik-Sankhla/kasturi-pdf-studio`)

1. Ensure `manifest.json`, `versions.json`, and GitHub Release (`0.9.0` for BRAT beta, or `1.0.0` for public directory) match cleanly and attach `manifest.json`, `main.js`, and `styles.css`.
2. Install immediately via **BRAT** (`Hardik-Sankhla/kasturi-pdf-studio`), or submit via [`https://community.obsidian.md`](https://community.obsidian.md) after `1.0.0`.
