# KSSM Hormone Lab

Interactive bilingual (**English & Bahasa Melayu**) KSSM Biology endocrine simulator designed for secondary school students and teachers.

## What Was Improved
- **Clean modular architecture**: Separated layout (`index.html`), design tokens & responsive styles (`styles.css`), datasets (`data.js`), collaborator config (`config.js`), auth/i18n/AI helper (`features.js`), and routing/simulator (`app.js`).
- **Professional UI & accessibility**: Sticky glass header, semantic landmarks, skip link, keyboard-accessible SVG organ nodes, high-contrast light/dark themes, and clear status badges.
- **Bug fixes from the draft**: Resolved duplicate `shell()`/`route()` definitions, fixed bilingual `COLLAB_APPS` rendering, and removed hardcoded demo credentials from the client script.

## Quick Start
Open `index.html` with any static server (or GitHub Pages):

```bash
python3 -m http.server 8080
```

## Project Structure
```text
├── index.html
├── styles.css
├── config.js
├── data.js
├── features.js
├── app.js
└── README.md
```
