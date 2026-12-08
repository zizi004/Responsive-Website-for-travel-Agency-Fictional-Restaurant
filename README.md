# Bootstrap Checkpoints — Restaurant & Travel Agency

Two school projects built with plain HTML5, CSS3 and vanilla JavaScript (ES6+),
Bootstrap 5.3 + Bootstrap Icons from jsDelivr. No React, no build tools, no npm.
Both sites work opened directly from disk and served via GitHub Pages (relative paths only).

## Live links

- **Home (chooser):** https://zizi004.github.io/Responsive-Website-for-travel-Agency-Fictional-Restaurant/
- **Restaurant — Ìdáná Kitchen:** https://zizi004.github.io/Responsive-Website-for-travel-Agency-Fictional-Restaurant/restaurant/
- **Travel agency — Pawtrail Voyages:** https://zizi004.github.io/Responsive-Website-for-travel-Agency-Fictional-Restaurant/travel-agency/

Repository: https://github.com/zizi004/Responsive-Website-for-travel-Agency-Fictional-Restaurant

## How to run locally

Open `index.html` in a browser, or serve the repo root:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000/
```

## Project 1 — Ìdáná Kitchen (Restaurant: "Bootstrap & Grid System")

Modern Nigerian restaurant: dusty-rose / cream / wine-red palette, Playfair Display
headlines, frosted-glass menu cards (circular plates, heart favourite, pill Add button),
category filter chips, a tall glass dish-detail modal, and a cart offcanvas with
localStorage persistence. Prices in Naira via `Intl.NumberFormat('en-NG', …NGN)`.

| Requirement | Where it is met |
|---|---|
| Sticky translucent navbar, 4 links + cart + Order pill, hamburger, Scrollspy | `restaurant/index.html` header (`navbar-expand-lg`, `data-bs-spy="scroll"`) |
| Full-viewport hero, centred flex, two-line serif headline, View Menu | `restaurant/index.html` `#home` hero section |
| Menu grid `row-cols-2 / md:3 / lg:4`, 26 dishes from `menu-data.js` | `#menu` section + `restaurant/js/menu-data.js` + `app.js` render |
| Seasonal Specials strip (col-lg-3 + col-lg-9) | `#specials` section |
| About Us two-column + stat card + 3-stat nested row | `#about` section |
| Contact floating-label form + validation + toast, beside details/map card | `#contact` section |
| Footer wordmark, year via JS, social icon buttons | `restaurant/index.html` footer |
| Cards, badges, modal, offcanvas, toasts, tooltips, button group | Throughout `restaurant/index.html` / `app.js` |

## Project 2 — Pawtrail Voyages (Travel Agency: "Bootstrap Components")

Warm-cream / terracotta claymorphic design. 12 countries (2 per continent), each with a
"window" page: perforated Pass card, CSS-3D rotatable diorama slab with upright pins,
live Open-Meteo weather, ticking local clock, REST Countries facts + currency converter,
Leaflet/OpenStreetMap map with dashed route, synced Top Experiences, Best-Time card,
phrase flip cards, related tours. My Trips: itinerary / saved / bookings / profile tabs
(deep-linked `#itinerary` etc.), all persisted in localStorage.

| Requirement | Where it is met |
|---|---|
| Navbar (brand left; Home, Destinations, Tours, Contact right) | Every travel page header |
| Jumbotron-equivalent hero (utilities) + CTA opens Countries + ghost "View tours" + glass search + trust stats | `travel-agency/index.html` hero |
| Destinations grid `row-cols-1/md:2/lg:3`, ≥6 cards, Learn More → `country.html?c=slug`, continent pills, heart save | `#destinations` + `js/main.js` |
| Tours accordion ≥5 from `tours.js`, badges, highlights, View Details modal → booking modal | `#tours` + `js/data/tours.js` + modals |
| Contact floating labels, optgroup select by continent, validation, toast, Support card | `#contact` section |
| Footer links, year via JS, socials | Footer on all travel pages |
| Offcanvas main menu with live counts + greeting, Countries directory, support modal + FAQ accordion | `js/main.js` shared shell |
| Mobile bottom tab bar with big centre Countries button | `js/main.js` + `css/style.css` |
| Country directory search + continent nav-pills with counts + `countries.html` page | `countries.html` + directory offcanvas |
| 3D diorama (drag, parallax, orientation, keys, reset/zoom, reduced-motion static) | `country.html` + `js/country.js` |
| Weather (Open-Meteo), clock (Intl timeZone), REST Countries facts, converter | `js/country.js` |
| Leaflet map, custom markers, dashed route, full-screen modal | `js/country.js` |
| My Trips 4 tabs, reorder, cancel/clear confirms, profile stats | `my-trips.html` + `js/my-trips.js` |

### APIs used (all free, no keys)

- Open-Meteo forecast — real current + hourly weather per country.
- REST Countries `alpha/{iso}` — capital, population, currency, languages (data file is fallback).
- Leaflet + OpenStreetMap tiles — interactive maps.
- Unsplash images — photography (each URL verified HTTP 200; `onerror` gradient fallback).

## Screenshots

_Add screenshots at 360 / 768 / 1024 / 1440px here after the QA pass._

## Notes

- State (cart, favourites, saved, itinerary, bookings, profile) lives in `localStorage`,
  wrapped in try/catch with in-memory fallback.
- `prefers-reduced-motion` disables tilt, parallax, auto-animation and reveal effects.
- Touch targets ≥ 44px; one `<h1>` per page; labelled fields; visible focus states.
