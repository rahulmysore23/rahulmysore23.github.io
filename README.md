# rwxrahul

Use Node 24, curl and Python 3. Run `npm ci`, then `npm start` to build and serve at http://127.0.0.1:3000. Run `npm run build` after edits and refresh. The build replaces dist/ and never publishes.

Add posts under content/blogs/ as Markdown with YAML front matter. Use the filename for the URL slug. Every Markdown file in content/ is included in search and the site, so keep drafts elsewhere. Only use trusted Markdown as inline HTML is enabled.

```yaml
---
title: "My new post"
date: 2026-04-15
tags: [linux, shell]
categories: [linux]
---
```

Edit home.html for the intro, layout.html for the shared shell, and public/site.css for the palette. public/ contains locally served fonts, images and JavaScript. The media embeds contact YouTube and SoundCloud when loaded. The RSS links use the original domain.

Replace public/profile.jpg to update the portrait. Edit projects.json to maintain the project cards. Each post uses Markdown headings for its contents timeline. Total reading time assumes 220 words per minute and the remaining estimate uses scroll position.


Live feeds require Python 3 and curl. npm start serves the standalone app and public feed endpoints. The Now page polls while visible every 60 seconds with a shared server cache of 45 seconds. The server fetches only the configured public MyAnimeList watching list and Letterboxd RSS. npm run build refreshes the saved snapshot and artwork for fallback. Static hosting alone (including GitHub Pages) only shows the snapshot unless you supply the two API routes.

The home sticker order and labels are in home.html. Sticker art includes Simple Icons (Go, Docker, Kubernetes), Devicon (Linux, Neovim, Red Hat), movie artwork from TMDB and Letterboxd, and the Blackbird cover from Wikipedia. Hybrid Theory cover from Wikimedia (Linkin Park). Interstellar is an illustrative pick. Projects use an illustrated gallery with full-size screenshot previews. Update projects.json for metadata and project-art.mjs for illustrations.

## Using Studio

Press Ctrl+K, Cmd+K or / to search. Press the backtick key to open the simulated terminal and type help. The terminal only handles predefined site commands. Article reading positions stay in browser local storage. A section link takes priority over a saved position.

GitHub stars and forks refresh during npm run build for available public repositories. Run node build.mjs to build offline from saved data. Set SITE_URL to the final origin before building to change canonical links, RSS, sitemap and social previews.

## Hosting recommendation

Use one Render Docker web service when ready to publish. The Dockerfile builds the static site and serves it alongside both live feeds through Gunicorn and WhiteNoise. Use / as the health check and set SITE_URL for the build. No deployment is configured. The production app has no built-in login, so keep using the authenticated private preview until publication is intended.

To test locally with Docker, run `docker build -t rwxrahul .` and `docker run --rm -p 127.0.0.1:3001:3000 rwxrahul`. Review contact details, screenshots and embedded third-party media before publishing.

## GitHub Pages

Run `npm run pages` and commit the refreshed docs/ directory with your edits. This preserves the existing CNAME. The Daily watch lists workflow checks both feeds at 06:17 UTC every day and updates the media-cache branch. Pages reads those JSON files and falls back to the last built lists if unavailable. To refresh on demand, run the workflow from Actions. For live polling, run the Python service with dist/ instead.
