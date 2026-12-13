# Muhammad Mushhood Afridi — Portfolio

Personal portfolio website. Plain HTML, CSS and JavaScript: no frameworks, no build step.

## What's on the page
- **8 colour themes + a custom hue slider** (palette button, top right, or press `T`). The choice is saved.
- **Command palette**: `Ctrl/⌘ + K` or `/`. Jump to sections, copy email, download CV, save a vCard, share, print as résumé, switch themes.
- **Terminal**: press `` ` ``. Try `help`, `neofetch`, `cat certs.log`, `theme sunset`, `hire`.
- **Interactive bits**: cursor-reactive particle field (click for a shockwave), custom cursor, magnetic hero name, tilt cards, drag-and-throw skill bubbles, certificate viewer with ←/→.
- **Practical touches**: live Peshawar time with a "good time to reach out?" status and your time difference, a quick message composer (email or WhatsApp), downloadable contact card, print stylesheet.
- **Cricket mini-game** (About section) with a saved best score. Konami code for party mode.
- **Motion toggle** in the theme panel; `prefers-reduced-motion` is respected automatically.

## Editing content
- Text lives in `index.html`. Skill bubbles (names, sizes, notes) are the `SK` list in `assets/js/main.js`.
- Typed hero roles: the `roles` list in `main.js`. Themes: `[data-theme=…]` blocks at the top of `style.css` plus the `THEMES` list in `main.js`.

## Folder structure
```
.
├── index.html                      All page content (edit text here)
├── assets/
│   ├── css/style.css               Styles and colour themes
│   ├── js/main.js                  Interactions
│   ├── images/                     Profile photo, university logo, favicon
│   ├── certificates/               Certificate PDFs
│   │   └── previews/               JPG previews of each certificate
│   └── docs/                       Downloadable CV
├── _originals/                     Raw source files (not deployed or committed)
├── .nojekyll                       GitHub Pages setting
└── README.md
```

## Run locally
- Double-click `index.html`, **or**
- `npx serve .` and open http://localhost:3000, **or**
- VS Code **Live Server** extension → right-click `index.html` → *Open with Live Server*

## Publish on GitHub Pages
1. Create a new repository on GitHub. For the address `https://<username>.github.io/`, name it `<username>.github.io`.
2. Upload or push everything in this folder. `_originals/` is excluded by `.gitignore`.
3. Go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, and select `main` and `/ (root)`. Save.
4. The site goes live in about a minute at `https://<username>.github.io/` (or `https://<username>.github.io/<repo-name>/`).

## Add a certificate
1. Put the PDF in `assets/certificates/` and a JPG preview in `assets/certificates/previews/`.
2. In `index.html`, copy one `<li class="cert">…</li>` block in the Certifications section and change its details.
