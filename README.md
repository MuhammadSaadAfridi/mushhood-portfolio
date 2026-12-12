# Muhammad Mushhood Afridi — Portfolio

Personal portfolio website. Plain HTML, CSS and JavaScript: no frameworks, no build step.

## Folder structure
```
.
├── index.html                      All page content (edit text here)
├── assets/
│   ├── css/style.css               Styles, light and dark themes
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
