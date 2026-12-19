# Dahami Sathsarani · Portfolio

The personal portfolio website of **Dahami Sathsarani**, Associate Software Engineer at Laugfs Gas PLC. It presents her experience, skills, projects, education and certifications, and lets visitors get in touch through a contact form.

**Live site:** https://dahamisathsarani.github.io/Dahami_Sathsarani/

---

## Features

- **Multi-theme switcher:** five colour themes (Midnight Emerald, Clean Light, Ocean Slate, Royal Indigo, Espresso Rose Gold) built on CSS custom properties. The visitor's choice is saved in `localStorage` and applied before the first paint, so pages never flash the wrong theme.
- **Responsive layout:** tested at 320px, 375px, 768px, 1200px and 1440px+, with a mobile navigation drawer.
- **Contact form:** client-side validation, a "Sending…" state and theme-aware success/error dialogs. Messages are delivered with [EmailJS](https://www.emailjs.com/), so no backend is needed.
- **Filterable projects:** filter project cards by Web, Mobile, UI/UX or Research. Each project has its own detail page.
- **Experience timeline, skill groups, education and certifications**, all taken from the latest CV.
- **More on GitHub:** a section highlighting other public repositories.
- **Polish:** scroll-reveal animations with `IntersectionObserver` that respect `prefers-reduced-motion`, scroll-spy navigation, keyboard-accessible menus, a skip link, alt text, SEO and Open Graph meta tags.

## Tech stack

| Area | Technology |
|---|---|
| Markup & styling | HTML5, CSS3 (custom properties, Grid, Flexbox), no framework |
| Scripting | Vanilla JavaScript (ES6+), no build step |
| Fonts & icons | Plus Jakarta Sans, JetBrains Mono (Google Fonts), Font Awesome 6 |
| Contact form | EmailJS browser SDK v3, SweetAlert2 v11 |
| Hosting & CI | GitHub Pages, deployed by GitHub Actions |

All third-party libraries load from CDNs. There is no `package.json`, bundler or build step.

## Folder structure

```
.
├── index.html                  # Main single-page portfolio
├── style.css                   # Shared design system: theme tokens, layout, components
├── script.js                   # Shared JS: theme switcher, nav, reveal, filters, contact form
├── Projects/
│   ├── project.css             # Styles for the project detail pages
│   └── project1.html … project7.html
├── Images/
│   ├── profile-hero.jpg        # Hero portrait
│   ├── profile-about.jpg       # About section photo
│   ├── og-image.jpg            # Social sharing preview (1200×630)
│   └── favicon.svg
├── CV/
│   └── Dahami_Sathsarani_CV.pdf
└── .github/workflows/static.yml  # GitHub Pages deployment
```

## Run locally

The site is static, so any local web server works:

- **VS Code:** open the folder and click **Go Live** in the Live Server extension (port 5501 is configured in `.vscode/settings.json`).
- **Python:** run `python -m http.server 5501` in the repo root, then open http://localhost:5501.

All paths are relative, so the site works the same locally and under the `/Dahami_Sathsarani/` path on GitHub Pages.

## Editing content

- **Text, experience, skills, projects:** edit `index.html`.
- **Project detail pages:** `Projects/project1.html` to `project7.html` share one template. Keep their structure identical when you edit them.
- **Themes:** each theme is a `[data-theme="…"]` block at the top of `style.css`. To add one, add a block there, an entry in the `THEMES` list in `script.js`, and its id in the small inline `<head>` script on each page.
- **Contact form:** the EmailJS public key is in `index.html`. The service and template IDs are in `script.js`.

## Deployment

Every push to `main` runs `.github/workflows/static.yml`, which uploads the repository to GitHub Pages. The new version is usually live within a minute or two. You can also start the workflow manually from the **Actions** tab (`workflow_dispatch`).

## Contact

- Email: dahamisathsarani99@gmail.com
- LinkedIn: https://www.linkedin.com/in/dahami-sathsarani-721587259/
- GitHub: https://github.com/DahamiSathsarani
