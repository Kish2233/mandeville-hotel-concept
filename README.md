# The Mandeville Hotel — Concept Redesign

A pitch/portfolio concept redesign for **The Mandeville Hotel**, a boutique 4-star hotel in Marylebone, London. This is spec work — not a commissioned or live rebuild — built to show what a modern, design-led version of the hotel's website could look like.

## Design direction

**"French Riviera meets British apothecary."** A warm, editorial palette (cream, deep bottle green, terracotta, brass) paired with Fraunces (a characterful serif for headings) and Inter (body text). Full-bleed photography, generous whitespace, and large type carry the "quirky yet elegant" brand line without leaning on corporate blue/grey hotel-template conventions.

## Pages

- **`index.html`** — Home: hero, a "table of contents" into Rooms/Reform/Neighbourhood, brand story, Reform teaser with the Marie Claire quote, award strip, guest reviews, photo gallery.
- **`rooms.html`** — Rooms & Suites: three room cards (Rooms / Riviera Rooms / Suites) with icon-based specs, plus a full side-by-side comparison table.
- **`reform.html`** — Reform Bar: the apothecary-styled cocktail bar, The Forgotten List menu, press quote, live vinyl nights & masterclasses, guest reviews.
- **`neighbourhood.html`** — Marylebone Village guide (stretch page): a local's list of nearby restaurants and streets, plus a map placeholder.

All four pages share `styles.css` and `script.js` and cross-link through a persistent nav + sticky "Book Now" bar.

## Key features

- **Mock booking flow** — a sticky check-availability bar plus a 3-step modal (dates & guests → room choice → summary & confirmation with a generated booking reference). No live booking engine is called; a comment in `script.js` notes where a real integration (the hotel's existing HotelREZ / h-rez.com engine) would connect.
- **Room comparison** — icon-led spec cards and a full comparison table (size, bed, view, design, extras) for Rooms / Riviera Rooms / Suites.
- **Social proof** — guest review cards, the Marie Claire "dirty martini" press quote, and award badges (Condé Nast Johansens, HIP Hotels, Preferred Hotels & Resorts) placed near booking CTAs.
- **Accessibility-minded** — semantic HTML, skip link, visible focus states, `aria-expanded`/`aria-modal` on interactive nav and the booking dialog, keyboard-operable modal (Escape to close, focus management), `prefers-reduced-motion` support, alt text and explicit width/height on every image, lazy-loading below the fold.
- **No build step** — hand-written HTML/CSS/vanilla JS, no framework, no dependencies.

## Imagery

Placeholder photography from Unsplash, chosen and visually spot-checked (not just link-checked) to match the actual boutique-hotel/London/cocktail-bar content each caption describes, per the brief's "reuse existing photography OR free stock, styled to match" guidance for pitch purposes.

## How to preview

No build tools needed — it's static HTML/CSS/JS.

```bash
cd mandeville-concept
python3 -m http.server 8000
# then open http://localhost:8000/index.html
```

Or open `index.html` directly in a browser (some fetch/lazy-load behaviour works best served over HTTP rather than `file://`).

## Not included (by design — see BRIEF.md §8)

Live booking engine integration, CMS, real analytics, multi-language support. This is a concept sample, not a production build.
