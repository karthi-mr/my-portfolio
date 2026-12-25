## Portfolio website

**Demo URL: https://karthi-22.web.app**

Personal portfolio of Karthi – Senior Data Scientist (AI/ML), with a background in QA and test automation, data analysis, and Java & Python engineering.

### Features
- **Light & dark theme** – follows the system theme by default; the navbar toggle switches System → Light → Dark and remembers the choice
- **Living dots on Home** – one dot per day of the career (from `ExperienceData.ts`) spells the name, then sorts itself by job, then shows the certificates by year while scrolling; drawn on a canvas by `src/utils/careerDots.ts`, still for visitors who prefer reduced motion; in the by-job view, pointing at (or tapping) a dot shows its date and job
- **Bold, modern UI** – big type, flat bright colors, a floating menu and project cards that stack while scrolling; the colors are at the top of `src/index.css`
- **Projects** – cards with screenshots (or a generated cover when there are none) and a details modal with an image slider; every project has its own address (e.g. `/projects/trackly`) to share; pointing at SkillForge, Trackly or Pathway plays a short clip of the app
- **Résumé** – `/resume` is built from the same data as the rest of the site and prints cleanly or saves as PDF
- **Notes** – short write-ups, written as Markdown files
- **Skills & certificates filters** – search plus a multi-select filter; categories and platforms are built from the data automatically
- **Brand-colored icons** – every skill logo uses its original color, certificate platforms show their own icon
- **Contact form** – sends email through EmailJS, with spam protection
- **SEO & sharing** – every page is a finished HTML file with its own title, description and link-preview image, so Google, LinkedIn and WhatsApp see the right page; the sitemap is made by the build
- **Accessibility** – every page is checked automatically (axe) in both themes, on desktop and mobile
- **Page not found** – mistyped or old links show a 404 page with links to every page (kept out of search results)
- **Fast** – each page is loaded only when opened, fonts are bundled with the site, screenshots load as small WebP thumbnails
- **Responsive** – works on mobile, tablet and desktop

### Tech used
- TypeScript
- React
- Tailwind CSS
- Lucide React & React Icons (icons)
- React router dom
- Framer motion
- Swiper
- Email js
- Firebase Hosting (deployed by GitHub Actions on every merge to `main`)

### Run locally
```bash
npm install
npm run dev
```

Other scripts: `npm run build` (production build into `dist/`, including one HTML file per page), `npm run preview` (serve the build), `npm run lint`,
`npm run test:e2e` (build + browser tests with Playwright, using your installed Google Chrome),
`npm run screenshots` (build + retake the README screenshots below and the "Personal Portfolio" project images),
`npm run og-images` (build + remake the link-preview images in `public/og/`).

The browser tests in `e2e/` also run in GitHub Actions before every deploy, on desktop and mobile screen sizes.

### How pages are built
`npm run build` builds the site, then `scripts/prerender.mjs` writes one HTML file per page (`about.html`,
`projects/trackly.html`, …), `404.html` and `sitemap.xml`. In the browser, React takes over that HTML. Two things to know:
- The first render must be the same for every visitor. For anything that depends on the visitor (saved theme, today's date, …)
  use `useHydrated()` from `src/hooks/`.
- A new page needs a route in `src/App.tsx` and its title and description in `src/utils/PageMeta.ts`.

### Environment variables
| Variable | Purpose |
| --- | --- |
| `VITE_EMAILJS_SERVICE_ID` | EmailJS service used by the contact form |
| `VITE_EMAILJS_TEMPLATE_ID` | EmailJS template used by the contact form |
| `VITE_EMAILJS_PUBLIC_KEY` | EmailJS public key |

### Security headers
`firebase.json` sends security headers on every page, including a Content-Security-Policy (CSP) that only allows
scripts, fonts and styles from this site, images from this site, GitHub, wsrv.nl and Google's favicon service,
and network requests to EmailJS. `npm run preview` and the browser tests use the same headers.
- Images from a **new external site** (e.g. screenshots hosted elsewhere) must be added to `img-src` in `firebase.json`;
  the "nothing is blocked by the Content-Security-Policy" test fails otherwise.
- If you edit the inline theme script in `index.html`, the build stops and prints the new `sha256-…` value to put in `script-src`.

### Dependency updates
Dependabot (`.github/dependabot.yml`) opens a weekly pull request with minor and patch updates and separate ones for
major versions and security fixes. Each runs lint, build and the browser tests; merge it when the checks are green.

### Updating content
All content lives in `src/data/`:
- **Skills** – `SkillsData.ts`. Any `category` works (e.g. `'AI/ML'`, `'Data Science'`); its filter option appears automatically.
  Brand colors for many tools (incl. TensorFlow, PyTorch, Pandas, NumPy, scikit-learn, …) are in `src/utils/SkillGlow.ts`.
- **Certificates** – `CertificatesData.ts`. Any `certificateProvider` works (e.g. `'Coursera'`, `'Kaggle'`); the filter shows it with the site's own icon.
  Add `issued: '2025-03'` (or `'2025-03-14'`) to show "Issued Mar 2025"; dated certificates are listed newest first.
  Add `highlight: true` to show a certificate first on the page and on the résumé (8 fill the grid).
  Platform colors are in `src/utils/CertificatesGlow.ts`.
- **Projects** – `ProjectsData.ts`. Screenshot links can be GitHub file links; projects without screenshots get a generated cover.
  Optional `category` (e.g. `'Full Stack'`, `'AI/ML'`) and `featured: true` (listed first and shown on the résumé). The three big cards on Home are the `SHOWCASE` list in `src/pages/Home.tsx`.
  Optional `coverImage` is the picture on the card and in link previews, instead of the first screenshot (drawn covers are 720×450 SVGs, `public/projects/*-cover.svg`), and `clip` a silent
  1280×800 MP4 of a few seconds (H.264, about 0.5 MB) that plays while a mouse points at the card, and from the "Play clip" button in the project's details.
  Optional `builtWith: 'Claude Code'` shows a "Built with Claude Code" badge for projects built with an AI coding tool.
  A project's address comes from its title (the part before " – "), so renaming a project changes its link.
  Run `npm run og-images` after adding a project or a local screenshot, and commit the new images (link preview and `public/projects/thumbs/`); without one, the general preview image is used.
- **Experience** – `ExperienceData.ts`. Optional `dotsLabel` is the shorter text next to the dots on Home. **Education** – `EducationData.ts`.
- **Résumé** – fills itself from the files above. Only its headline and summary are in `ResumeData.ts`.
- **Notes** – add a Markdown file to `src/content/notes/`. The file name is the address (`my-first-note.md` → `/notes/my-first-note`).
  Then run `npm run og-images`. Each file starts with:
  ```
  ---
  title: My first note
  date: 2026-12-24
  description: One or two sentences for the list, Google and link previews.
  tags: Python, SQL
  draft: true
  ---
  ```
  `tags` and `draft` are optional. Drafts are visible with `npm run dev` only and are never published.

### Screenshots
- Home
  ![Home](screenshots/home.png)
- Home (light theme)
  ![Home light](screenshots/home-light.png)
- About Me
  ![About Me](screenshots/about-me.png)
- Projects
  ![Projects](screenshots/projects.png)
- Experience
  ![Experience](screenshots/experience.png)
- Skills
  ![Skills](screenshots/skills.png)
- Skills (light theme)
  ![Skills light](screenshots/skills-light.png)
- Certificates
  ![Certificates](screenshots/certificates.png)
- Contact Me
  ![Contact Me](screenshots/contact-me.png)
- Résumé
  ![Résumé](screenshots/resume.png)
- Notes
  ![Notes](screenshots/notes.png)
- Mobile
  <img src="screenshots/mobile-home.png" alt="Mobile home" width="320" />
