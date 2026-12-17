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

`/events` is a curated selection of events Pope hosted with Tech@NYU — not the full Luma list. The sidebar shows the public Luma hosted count (`26 hosted on Luma · picks below`); bump that number in `app/events/page.tsx` if the profile changes.

Each event is one Markdown file in `content/events/`. To add one:

1. Copy `content/events/_template.md` to a new file such as `content/events/spring-kickoff.md` (the file name becomes the event's id).
2. Fill in `title` and `date` (`YYYY-MM-DD`). Everything else is optional: `tag` (e.g. `OpenAI × Tech@NYU`), `location`, `link` (the Luma page) and `image`.
3. Write the writeup under the `---` block: two or three sentences on what it was and how it went.
4. Set `featured: true` to put it in the cover flow at the top. Every event on the page is always in the list below, grouped by semester. If nothing is featured, the cover flow shows everything.

Cover art goes in `public/events/`; then `image: spring-kickoff.jpg`. Square images work best. Without an image, a poster is generated from the title and date, with a colour and pattern picked from the file name; set `color` and `motif` to choose them. `draft: true` hides an event without deleting it. Events dated today or later show as "Hosting soon".

If a file has a mistake, the build stops and names the file and the problem.

### Blog boilerplate

`/blog` is a minimal placeholder in `app/blog/page.tsx`. It is not linked from the homepage, is excluded from the sitemap, and requests that search engines do not index it.

When you are ready to write, replace the placeholder with posts, remove the page's `robots` override, add `/blog` to `app/sitemap.ts`, and add a Blog link to `content/intro.md`.

## Verify

```bash
npm run typecheck
npm run build
```
