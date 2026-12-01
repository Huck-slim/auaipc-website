# American University AI Policy Collective — website

Static site built with [Astro](https://astro.build) and hosted on GitHub Pages.
**Status: not published.** Nothing goes live until the "Going live" steps below are done.

---

## 1. Where to put your copy

Every word a visitor reads lives in one of these files. Each one starts filled with
labeled placeholders like `[Home headline]`. Replace the text inside the quotes and keep the quotes.

| What | File |
| --- | --- |
| Home page (intro, featured-event heading, fellowship blurb…) | `copy/pages/home.md` |
| About page (mission, activities, leadership) | `copy/pages/about.md` |
| Events page intro and headings | `copy/pages/events.md` |
| Fellowship page (overview, format, eligibility, timeline, apply text) | `copy/pages/fellowship.md` |
| Publications page intro | `copy/pages/publications.md` |
| "Page not found" page | `copy/pages/not-found.md` |
| **Shared labels**: club name, nav labels, buttons, footer, the "Coming Soon ;)" message | `copy/shared-labels.yml` |
| **Settings**: social/contact links, fellowship application open/closed + URL | `site-settings.yml` |

How the page files work:

- Short fields (headlines, button labels) sit between the two `---` lines at the top.
- The long text **below** the second `---` is the page's main body: the club introduction on Home,
  the mission on About, the overview on Fellowship, and the intros on Events and Publications.
  It's normal Markdown: `**bold**`, `*italic*`, `[link text](/about/)`.
- Leave any field empty (`""`) and that element is simply hidden.
- **Empty sections are hidden** and show the shared `coming_soon` message ("Coming Soon ;)") instead.
  This covers no upcoming events, no publications, no leaders listed, and so on. The past-events
  archive is hidden entirely until there is at least one past event.
- Write internal links as `/events/`, `/fellowship/`, etc. They work on both the github.io
  address and a custom domain automatically.

To change the fellowship **Apply** button, open `site-settings.yml`:

```yaml
fellowship:
  applications_open: true
  application_url: "https://forms.gle/..."
```

The button appears only when **both** are set. The button text is `buttons.apply` in `copy/shared-labels.yml`.

**LinkedIn and Instagram**: paste the full profile URLs into `links.linkedin` and
`links.instagram` in `site-settings.yml`. Their icons then appear in the header (and the
mobile menu) and, with labels, in the footer. On the live site an icon stays hidden until
its URL is filled in. In the local preview both always show so you can see the design.

---

## 2. Posting events and articles (for club officers, no coding needed)

All of this works in the browser on github.com:

1. Open the repository and go to the folder (`content/events` or `content/articles`).
2. Click **Add file → Create new file**.
3. Name it, e.g. `2027-02-18-speaker-night.md`.
4. Paste the template from `content/events/_template/README.md` or
   `content/articles/_template/README.md` and fill it in.
5. Click **Commit changes**. The site rebuilds and updates in about 2 minutes
   (check progress under the repo's **Actions** tab).

**Events**: `date` is `YYYY-MM-DD`. Upcoming events show on the Events page. Events move to the
past-events archive automatically the day after they end (the site rebuilds every morning).
Set `featured: true` on one event to put it on the home page; otherwise the next upcoming
event is featured.

**Articles**: each gets its own page at `/publications/<file-name>/`. To include images,
make a folder instead of a single file. Use **Add file → Upload files**, upload the images,
and then create `content/articles/<name>/index.md` that refers to them as `./photo.jpg`.
Articles use a minimal single-column, Substack-style layout. `## Heading` lines become section headings, `> text` becomes a quote, and footnotes use `[^1]`.
Add `draft: true` to keep an article off the live site.

**Editing or removing** a post: open the file and click the pencil (edit) or the
⋯ menu → **Delete file**.

---

## 3. Sample entries

Files named `sample-*` in `content/events` and `content/articles` are clearly labeled
demonstrations. They appear **only in the local preview** and are excluded from every
production build (pages and images). Delete them whenever you like.

---

## 4. Previewing on your computer

Requires [Node.js](https://nodejs.org) 22.23 or newer.

```bash
npm install
npm run dev            # http://localhost:4321, with samples and placeholder highlighting
npm run build          # production build into dist/ (no samples)
npm run preview        # view that production build
```

In `npm run dev`, any remaining `[Placeholder]` text is outlined in red so it's easy to spot.
Screenshots of the design are in `previews/`.

---

## 5. Going live (GitHub Pages)

1. Create a GitHub repository (e.g. `auaipc-website`) and push this folder to its `main` branch.
2. **Settings → Pages → Build and deployment → Source: GitHub Actions.**
3. **Settings → Secrets and variables → Actions → Variables → New repository variable**:
   name `PUBLISH_SITE`, value `true`. *(This is the safety switch. Without it the workflow does nothing.)*
4. **Actions → Deploy site → Run workflow.**

The site appears at `https://<owner>.github.io/<repo>/`. The workflow
(`.github/workflows/deploy.yml`) detects the address and repository subpath automatically.
It also runs `scripts/check-links.mjs`, which fails the deploy if any page, link, image or
stylesheet is broken.

To take the site offline again, set `PUBLISH_SITE` to `false` and, under Settings → Pages,
unpublish the site.

---

## 6. Connecting a custom .com domain later

1. Buy the domain (e.g. `auaipolicy.com`).
2. At the domain registrar, add DNS records:
   - `A` records for `@` → `185.199.108.153`, `185.199.109.153`, `185.199.110.153`, `185.199.111.153`
   - `CNAME` record for `www` → `<owner>.github.io`
3. In GitHub: **Settings → Pages → Custom domain** → enter `auaipolicy.com` → Save.
   Tick **Enforce HTTPS** once it becomes available (can take up to a day).
4. **Actions → Deploy site → Run workflow** once.

No code changes are needed. The next build detects the domain and serves the site from the
root (`https://auaipolicy.com/`) instead of the `/<repo>/` subpath. No `CNAME` file is
required with this GitHub Actions setup. It's also good practice to
[verify the domain](https://docs.github.com/en/pages/configuring-a-custom-domain-for-your-github-pages-site/verifying-your-custom-domain-for-github-pages)
in your GitHub account settings.

To test both setups locally:

```bash
BASE_PATH=/auaipc-website npm run build && node scripts/check-links.mjs dist /auaipc-website
npm run build && node scripts/check-links.mjs dist /
```

---

## Where things live (for whoever maintains the code)

```
copy/                 page copy + shared labels (edit freely)
content/events/       one Markdown file per event
content/articles/     one Markdown file (or folder) per article
site-settings.yml     links + fellowship settings
src/assets/logo.png   official logo (do not recolor or crop)
src/pages/            page templates
src/components/       logo, event card, publication row, etc.
src/styles/           global.css (design system) and article.css
scripts/              link/asset checker used by the deploy workflow
```

Design notes: minimal layout on a warm off-white background. Navy `#00264F` and red `#CC1220`
are sampled from the logo, and the thin circuit traces echo its linework. Type is Schibsted
Grotesk (headings and text) with IBM Plex Mono for dates and small labels, both self-hosted.
