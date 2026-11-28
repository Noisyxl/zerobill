# nopay.dev

An independent directory of free and open stand-ins for paid AI tools, courses and study tools. Static site, no build step.

## Files

- `index.html` page shell and styles
- `data.js` all content: directories, guides, learning paths, glossary. Edit this to add rows.
- `art.js` illustrations and book covers, drawn in code
- `app.js` router (real paths such as `/claude-code`), 3D stage, tools
- `build.js` writes one HTML file per page. Run `node build.js` after editing `data.js` or `index.html`, then commit.
- `vercel.json` clean URLs and a fallback to the app

## Deploy on Vercel

1. Import this repository in Vercel.
2. Framework preset: Other. Build command: none. Output directory: `./`.
3. Add the domain nopay.dev in Vercel project settings.

## Run locally

Any static server from this folder, for example `npx serve .`

## Before launch

- Click through every external link in `data.js`. They were not machine-checked.
- Add a real Open Graph image per page if you post page links.
