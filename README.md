# GRIDWORKS

Consumer concept site for GRIDWORKS, a luxury housing company that builds houses in a factory with robots.

Eight house designs: Ridge 1850, River 1500, Tide 1350, Usonian 5000, Mesa 1650, Grove 1400, Orchard 2200, and Loft 1900. Each design has a five-render gallery and a full specification. The page also has a side-by-side comparison table, a plan configurator with a live target estimate, and an FAQ section.

All prices, energy values, and schedules are design targets, not quotes or measured results. All images are concept renders, not photos of built homes.

## Files

- `index.html`: the page
- `styles.css`, `config.css`: styles
- `app.js`: gallery and configurator logic
- `*.jpg`: exterior concept renders
- `gal/`: interior and outdoor gallery renders, four per design plus the exterior
- `robots.txt`, `sitemap.xml`: search engine crawl files
- `llms.txt`: plain summary for answer engines

## Search and answer engines

- Canonical URL and Open Graph tags point at https://kylewhitevc.github.io/gridworks/.
- JSON-LD in `index.html` carries the Organization, WebSite, the eight designs as an ItemList of Products with Offer prices, and the FAQPage.
- The FAQ answers on the page match the FAQPage schema text.

## Configurator

- Pick a base design, rooms, add-ons, a finish package, extra modules, a second home, or a land match.
- "Customize this design" on any design opens the configurator on that design.
- Choices stay in the browser (local storage). "Copy plan link" shares the plan as a URL query.
- "Print this plan" opens a print-ready summary.

Static site. No build step. Open `index.html` or serve the folder.
