# pope.dev

A minimal, static personal site for Pope Cruz. Built with the Next.js App Router, TypeScript, and Geist.

## Run locally

```bash
npm install
npm run dev
```

## Update the page

Edit `content/intro.md`. The first heading becomes the display name, regular Markdown paragraphs become the introduction, and a Markdown link list becomes the links at the bottom.

The page intentionally supports a small Markdown subset: one top-level heading, paragraphs, inline links, and one link list. This keeps the site static and dependency-free while leaving the writing in a portable format.

### Events

`/events` shows a cover flow of events from `content/events.json`, newest first, with a list of all of them underneath. Each entry takes:

- `slug`, `title`, `date` (`YYYY-MM-DD`): required
- `kicker`: the small line above the title, e.g. `OpenAI × Tech@NYU`
- `location`, `blurb`: shown under the focused cover
- `href`: the Luma page; the focused cover and its title link there
- `image`: cover art in `public/`, e.g. `/events/hackdays.png`. Square images work best.
- `poster`: without an `image`, a poster is generated from the title and date. Set its `background`, `ink` and `motif` (`circle`, `grid`, `stripes` or `arcs`).

An event dated today or later is labelled "Hosting soon".

### Blog boilerplate

`/blog` is a minimal placeholder in `app/blog/page.tsx`. It is not linked from the homepage, is excluded from the sitemap, and requests that search engines do not index it.

When you are ready to write, replace the placeholder with posts, remove the page's `robots` override, add `/blog` to `app/sitemap.ts`, and add a Blog link to `content/intro.md`.

## Verify

```bash
npm run typecheck
npm run build
```
