# Contributing to Kasturi

Thank you for helping improve **Kasturi**!

## Structure

- `theme.css` — Main theme stylesheet (`< 90 KB`, zero `!important`, zero `:has()` selectors, balanced braces, Dark/Light `color-scheme` rules).
- `snippets/` — Standalone modular snippets (`kasturi-multi-column.css`, `dev-productivity.css`, `erp-dashboard.css`).
- `plugins/kasturi-pdf-studio/` — Companion plugin mirror (**Kasturi Workbench**, primary source & build live in [`Hardik-Sankhla/kasturi-pdf-studio`](https://github.com/Hardik-Sankhla/kasturi-pdf-studio)).

## Pull Request Checklist

1. **CSS Discipline:** Do not introduce `!important`, `:has()`, `backdrop-filter: blur(...)`, or unverified third-party theme tokens into `theme.css` or `snippets/`.
2. **Contrast, Four Flavors & Sidebars:** Verify any palette or surface change across all 4 calibrated flavors (**Dusk**, **Midnight**, **Vellum**, **Alabaster**), `<select>` dropdowns, and native right-sidebar panes (`All properties`, `Tags`, `Backlinks`, `Outlinks`, `Outline`).
3. **Validation:** Check balanced CSS braces and preview both Dark and Light modes before opening a PR.
