# WAWZN website

Website for WAWZN — AI agents, automation and complete IT solutions.

Plain static HTML, CSS and JavaScript. No framework, no build step.

## Run locally

Requires Node.js.

    npm run dev

Open http://127.0.0.1:5180/. Clean URLs work the same as on Vercel (`/about`, `/services/seo`, `/guides`).

## Deploy (Vercel)

Import this repository in Vercel. `vercel.json` publishes the `dist/` folder as-is, with clean URLs and security headers. There is no build command.

## Files

- `dist/index.html`, `about.html`, `services.html`, `how-we-work.html`, `contact.html`: main pages
- `dist/services/`: detailed service pages
- `dist/guides/`: guides
- `dist/site.css`, `dist/site.js`: styles and interactions (no libraries)
- `dist/robots.txt`, `sitemap.xml`, `llms.txt`: search and AI crawlers

Before going live on a real domain, replace the placeholder `https://wawzn.com` in the pages, `sitemap.xml`, `robots.txt` and `llms.txt`.
