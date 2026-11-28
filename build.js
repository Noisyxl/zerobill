// Generates one HTML file per page so every address works as a real file on any static host.
// Run: node build.js   (after editing data.js or index.html)
const fs = require("fs");
const data = fs.readFileSync("data.js", "utf8");
const { SITE, DIRS, GUIDES, PATHS } = new Function(data + ";return {SITE,DIRS,GUIDES,PATHS};")();
const base = fs.readFileSync("index.html", "utf8");
const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const pages = [
  ...DIRS.map(d => [d.id, `${d.title} (${d.items.length})`, d.blurb]),
  ...GUIDES.map(g => ["guide-" + g.id, g.title, g.sum]),
  ...PATHS.map(p => ["path-" + p.id, p.title, p.who]),
  ["all", "Everything free", "Every page of free and open stand-ins for paid AI products, courses and study tools."],
  ["guides", "Guides", "Short, practical guides written to be followed with a terminal open."],
  ["paths", "Learning paths", "Ordered checklists built only from free material."],
  ["tools", "Tools", "Small calculators that run in your browser."],
  ["tool-vram", "VRAM calculator", "See how much memory a local model needs and which cards it fits."],
  ["tool-cost", "Subscription or API", "Compare a flat monthly plan against paying per token."],
  ["tool-stack", "Stack builder", "Three questions, one free AI coding stack."],
  ["tool-post", "Post writer", "Short post variants for any page."],
  ["glossary", "Glossary", "AI terms in plain words."],
  ["advertise", "Advertise", "Three sponsor slots, one brand at a time."],
  ["about", "How rows are checked", "What gets a row and what every row says."],
  ["saved", "Saved", "Rows you saved in this browser."],
  // old addresses
  ["directory", "Everything free", ""], ["learn-paths", "Learning paths", ""], ["university", "Every free alternative to college", ""], ["learn", "Free books and courses", ""], ["image", "Every free alternative to Midjourney", ""]
];
for (const [id, title, desc] of pages) {
  let h = base
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(title)} · ${SITE}</title>`)
    .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${esc(title)} · ${SITE}"`)
    .replace(/(<meta property="og:url" content=")[^"]*"/, `$1https://${SITE}/${id}"`);
  if (desc) h = h.replace(/(<meta name="description" content=")[^"]*"/, `$1${esc(desc)}"`).replace(/(<meta property="og:description" content=")[^"]*"/, `$1${esc(desc)}"`);
  fs.writeFileSync(id + ".html", h);
}
console.log("wrote", pages.length, "pages");
