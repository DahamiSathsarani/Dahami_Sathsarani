# Dahami Sathsarani · Portfolio

The personal portfolio website of **Dahami Sathsarani**, Associate Software Engineer at Laugfs Holdings with 2+ years of experience building enterprise web applications using Laravel, PHP, React, Vue.js, Next.js, Flutter and SQL.

![HTML5](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS-1572B6?logo=css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![GitHub Pages](https://img.shields.io/badge/GitHub%20Pages-222222?logo=githubpages&logoColor=white)

**Live site:** https://dahamisathsarani.github.io/Dahami_Sathsarani/

![Home section in the Midnight Emerald theme](docs/images/home.jpg)

![Featured projects with category filters](docs/images/projects.jpg)

---

## Features

- **Five themes:** Midnight Emerald (default), Clean Light, Ocean Slate, Royal Indigo and Espresso Rose Gold, chosen from the palette button in the navbar.
  - Every colour comes from CSS custom properties in `[data-theme]` blocks, so a switch repaints the whole page instantly.
  - The choice is saved in `localStorage` and applied before the first paint on every page, so there's no flash of the wrong theme.
  - It stays in sync across open tabs.
  - All themes meet WCAG AA contrast.
- **Zero-config contact section:**
  - A portrait card with the email address and copy button laid over it, above an even 2 × 2 grid of tiles for email, location, LinkedIn and GitHub. The message form sits alongside, and everything stacks on small screens.
  - A **one-click Copy Email** button with toast feedback. It uses the Clipboard API, with a fallback for older or restricted browsers.
  - A validated message form that opens the visitor's email app through an encoded `mailto:` link, with the subject and body pre-filled from their name, email and message.
  - No backend, API keys or third-party email service.
- **"More on GitHub" auto-sync:** every public repository loads live from the GitHub REST API.
  - Nothing is filtered out. Forks and archived repos carry a small `Fork` or `Archived` badge.
  - Each card shows the description, a language colour dot, the last update and links.
  - **Language filter chips** with live counts are built from whichever languages the list contains, so new languages appear by themselves. They work with both the live data and the snapshot, and announce the result to screen readers.
  - The list is fetched fresh on every page load, so new repos appear as soon as they are public. The last loaded list (kept in `localStorage`) or a built-in snapshot shows first, and stays if GitHub is offline or rate-limited.
- **Eleven featured projects** as image-free cards (category pills, tech stack, details link, and Live/Code links where the source is public; private client work is labelled as such), all the same size with a centred last row, and with a filter bar showing counts per category (Web, Mobile, UI/UX, Research, Collaborative) and a detail page for each:
  1. Sales Force Automation (SFA) System
  2. Vehicle Service Center Management System (private repository)
  3. QR-Based Digital Gift Card Mobile Application
  4. Symphonys Bakery System
  5. Vibration-based Real-time Sound Sensing System (Android app, MobileNetV2 trained on 50 sound types, ESP32 bracelet)
  6. Personal Portfolio Website
  7. Arana Products: Ceylon Cinnamon & Spices Store ([live site](https://aranaproducts-7485c.web.app/), private repository)
  8. Flora Bloom & Craft Store ([live site](https://florabloom-e7e78.web.app/), private repository)
  9. TripFund Pro: Budget Management System ([source code](https://github.com/PulasthiTharaka/Budget-Management-System), .NET 10, Blazor and SQL Server)
  10. TeaMate: Office Tea Counting System ([live site](https://tea-mate-1dac5.web.app/), [source code](https://github.com/PulasthiTharaka/TeaMate-Office-Tea-Counting-System))
  11. Grand Elite Gem Sales System (PHP, HTML5, CSS)
- **Full CV content:** professional summary, experience timeline, skills, education (academic cards on a timeline) and five certifications. A downloadable CV is included, without references or phone numbers.
  - **Laugfs Holdings:** Associate Software Engineer, Feb 2026 – Present
  - **Sri Lions Software Solutions:** Associate Software Engineer, Mar 2025 – Jan 2026
  - **Enigma Solutions (Pvt) Ltd:** Software Engineer Trainee, Sep 2024 – Feb 2025
- **Freelance callout:** an "Available for freelance & custom projects" card at the top of the contact section, with buttons that jump to the message form (focusing the first field) or open a pre-addressed email.
- **Polished visuals and micro-interactions:**
  - An animated aurora background (soft drifting gradient blobs over a faint grid, with fine film grain) on the hero and project page headers. It adapts to every theme, animates only `transform`, and pauses while off screen.
  - One shared card surface (top-lit gradient, light edge, layered shadow) across all sections, built from the theme colours.
  - An "Available for opportunities" status badge, a staggered hero entrance, a slow gradient drift across the name, and a rotating ring and orbiting light around the portrait. The portrait, chips and aurora shift slightly with the cursor for depth.
  - Floating tech chips (Laravel, React, Vue.js, Flutter) that pop in one by one, then drift gently.
  - Cards and skill badges cascade in as each row scrolls into view, icons pop in after their card, and there are light-sweep, press, arrow and underline effects on buttons and links.
  - Project and repository filters glide cards to their new positions and fade returning cards in.
  - An experience timeline that draws itself while scrolling (in browsers with scroll-driven animations), with a pulsing marker on the current role.
  - Project cards tilt in 3D towards the cursor with a moving sheen, and buttons, nav links and filter chips pull gently towards it (mouse only, off on touch devices).
  - A reading-progress bar with a bright tip at the top of every page and a floating back-to-top button.
  - A sliding nav pill with a glowing marker that follows the section in view.
  - A cursor-following spotlight glow on project, GitHub, skill, experience, education, certification and contact cards (mouse only, off on touch devices).
  - A print stylesheet, so printing or "Save as PDF" gives a clean, light, CV-like page with the link URLs written out.
- **Responsive, accessible UI:** tested at 320px, 375px, 768px, 1200px and 1440px+.
  - Mobile navigation drawer and scroll-spy navigation.
  - Scroll-reveal animations with `IntersectionObserver`. All motion, including the aurora and portrait ring, stops under `prefers-reduced-motion`.
  - Keyboard-accessible menus, a skip link, alt text, and SEO and Open Graph meta tags.

## Tech stack

| Area | Technology |
|---|---|
| Markup & styling | HTML5, CSS3 (custom properties, Grid, Flexbox, `color-mix`), no framework |
| Scripting | Vanilla JavaScript (ES6+), no build step, no dependencies |
| Data | GitHub REST API (public, unauthenticated) for "More on GitHub" |
| Fonts & icons | Plus Jakarta Sans, JetBrains Mono (Google Fonts), Font Awesome 6 |
| Hosting & CI | GitHub Pages, deployed by GitHub Actions |

There is no `package.json`, bundler or build step. Fonts and icons are the only things loaded from CDNs.

## Folder structure

```
.
├── index.html                    # Main single-page portfolio
├── style.css                     # Shared design system: theme tokens, layout, components
├── script.js                     # Shared JS: themes, nav, reveal, filters, contact, GitHub sync
├── Projects/
│   ├── project.css               # Styles for the project detail pages
│   └── project1.html, project3.html … project12.html
├── Images/
│   ├── profile-hero.jpg          # Hero portrait (square, shown in a circle)
│   ├── profile-about.jpg         # About section photo (4:5)
│   ├── profile-contact.jpg       # Contact section portrait card
│   ├── og-image.jpg              # Social sharing preview (1200×630)
│   └── favicon.svg
├── docs/images/                  # Screenshots for this README
├── CV/
│   └── Dahami_Sathsarani_CV.pdf
└── .github/workflows/static.yml  # GitHub Pages deployment
```

## Run locally

The site is static, so any local web server works:

- **VS Code:** open the folder and click **Go Live** in the Live Server extension (port 5501 is configured in `.vscode/settings.json`).
- **Python:** run `python -m http.server 5501` in the repo root, then open http://localhost:5501.

All paths are relative, so the site works the same locally and under `/Dahami_Sathsarani/` on GitHub Pages.

## Editing content

- **Text, experience, skills, featured projects:** edit `index.html`.
- **Project detail pages:** The pages in `Projects/` (`project1.html`, then `project3.html` to `project12.html`) share one template. File numbers stay fixed so existing links keep working. Keep their structure identical when editing, and keep each page's previous/next links in a loop (12 → 1).
- **Themes:** each theme is a `[data-theme="…"]` block at the top of `style.css`. To add one, add a block there, an entry in the `THEMES` list in `script.js`, and its id in the small inline `<head>` script on every page.
- **More on GitHub:** new public repos appear automatically. Descriptions come from GitHub. To give a repo a nicer title, a different language label or a live-site link, add it to `REPO_META` in `script.js`. `REPO_FALLBACK` is the offline snapshot; when you refresh it, update `REPO_SNAPSHOT_TIME` too. The filter chips use the same language as the cards: `lang` in `REPO_META` if set, otherwise the one GitHub reports.
- **Contact details:** the email address appears in the portrait card, the email tile, the freelance button, the hero links and the `data-copy` attribute in `index.html`, and in the `TO` constant in `script.js`.
- **CV:** replace `CV/Dahami_Sathsarani_CV.pdf`, keeping the file name and leaving out references and phone numbers, then bump the `?v=` on the **Download CV** link in `index.html`.
- **Photos:** replace the files in `Images/` at the same proportions, then bump the `?v=` on the photo links in `index.html`. Full-size originals belong in `_originals/`, which is git-ignored.
- **Cache busting:** CSS and JS are linked with a `?v=YYYYMMDD` query. Bump it in `index.html` and the project pages after changing `style.css`, `script.js` or `project.css`, so returning visitors get the new files right away.

## Deployment

Every push to `main` runs `.github/workflows/static.yml`, which uploads the repository to GitHub Pages. The new version is usually live within a minute or two. You can also start the workflow manually from the **Actions** tab (`workflow_dispatch`).

## Contact

- Email: dahamisathsarani99@gmail.com
- LinkedIn: https://www.linkedin.com/in/dahami-sathsarani-721587259/
- GitHub: https://github.com/DahamiSathsarani

## Credits

Designed and built by [Dahami Sathsarani](https://github.com/DahamiSathsarani). Icons by [Font Awesome](https://fontawesome.com) and fonts from [Google Fonts](https://fonts.google.com).
