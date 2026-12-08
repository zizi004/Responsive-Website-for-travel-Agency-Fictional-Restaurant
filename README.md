# Bootstrap Checkpoints — Restaurant & Travel Agency

Two school projects built with plain HTML5, CSS3 and vanilla JavaScript (ES6+),
Bootstrap 5.3 + Bootstrap Icons from jsDelivr. No React, no build tools, no npm.
Both sites work opened directly from disk and served via GitHub Pages (relative paths only).

## Live links

- **Home (chooser):** https://zizi004.github.io/Responsive-Website-for-travel-Agency-Fictional-Restaurant/
- **Restaurant — Zi’s Kitchen:** https://zizi004.github.io/Responsive-Website-for-travel-Agency-Fictional-Restaurant/restaurant/
- **Travel agency — Zi’s Voyages:** https://zizi004.github.io/Responsive-Website-for-travel-Agency-Fictional-Restaurant/travel-agency/

Repository: https://github.com/zizi004/Responsive-Website-for-travel-Agency-Fictional-Restaurant

## How to run locally

Open `index.html` in a browser, or serve the repo root:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000/
```

## Project 1 — Zi’s Kitchen (Restaurant: "Bootstrap & Grid System")

Modern Nigerian restaurant: dusty-rose / cream / wine-red palette, Playfair Display
headlines, frosted-glass menu cards (circular plates, heart favourite, pill Add button),
category filter chips, a tall glass dish-detail modal, and a cart offcanvas with
localStorage persistence. Prices in Naira via `Intl.NumberFormat('en-NG', …NGN)`.

| Requirement | Where it is met |
|---|---|
| Sticky translucent navbar, 4 links + cart + Order pill, hamburger, Scrollspy | `restaurant/index.html` header (`navbar-expand-lg`, `data-bs-spy="scroll"`) |
| Full-viewport hero, centred flex, two-line serif headline, View Menu | `restaurant/index.html` `#home` hero section |
| Menu grid `row-cols-2 / md:3 / lg:4`, 25 dishes from `menu-data.js` (local Wikimedia Commons photos in `restaurant/images/dishes/`) | `#menu` section + `restaurant/js/menu-data.js` + `app.js` render |
| Seasonal Specials strip (col-lg-3 + col-lg-9) | `#specials` section |
| About Us two-column + stat card + 3-stat nested row | `#about` section |
| Contact floating-label form + validation + toast, beside details/map card | `#contact` section |
| Footer wordmark, year via JS, social icon buttons | `restaurant/index.html` footer |
| Cards, badges, modal, offcanvas, toasts, tooltips, button group | Throughout `restaurant/index.html` / `app.js` |

## Project 2 — Zi’s Voyages (Travel Agency: "Bootstrap Components")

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

## Image credits (restaurant dish photos)

Every dish photo in `restaurant/images/dishes/` — plus the root chooser's jollof photo in `images/` — is from [Wikimedia Commons](https://commons.wikimedia.org), downloaded at ~800px wide. Licences require attribution — author and licence for each file (via its Commons file page) are listed below. Files are resized/thumbnail crops of the Commons originals.

| Local file | Dish | Wikimedia Commons source | Author | Licence |
|---|---|---|---|---|
| `restaurant/images/dishes/puff-puff.jpg` | Puff-Puff | [File:Nigerian-puff-puff-recipe.jpg](https://commons.wikimedia.org/wiki/File:Nigerian-puff-puff-recipe.jpg) | Afrolems | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/akara-pap.jpg` | Akara with Pap | [File:Akara with yagi.jpg](https://commons.wikimedia.org/wiki/File:Akara_with_yagi.jpg) | Matino183 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/peppered-snail.jpg` | Peppered Snail | [File:Peppered Snail . 1.jpg](https://commons.wikimedia.org/wiki/File:Peppered_Snail_._1.jpg) | Aderiqueza | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/spring-rolls.jpg` | Spring Rolls | [File:Golden Vegetable Spring Rolls Served with Dipping Sauce.jpg](https://commons.wikimedia.org/wiki/File:Golden_Vegetable_Spring_Rolls_Served_with_Dipping_Sauce.jpg) | Srujanabotcha | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/party-jollof.jpg` | Party Jollof Rice | [File:Jollof rice and Dodo.jpg](https://commons.wikimedia.org/wiki/File:Jollof_rice_and_Dodo.jpg) | Skarfmacaronne | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/ofada.jpg` | Ofada Rice & Ayamase | [File:Ofada Rice.jpg](https://commons.wikimedia.org/wiki/File:Ofada_Rice.jpg) | Ijeoma | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/coconut-fried-rice.jpg` | Coconut Fried Rice | [File:Coconut Fried Rice.jpg](https://commons.wikimedia.org/wiki/File:Coconut_Fried_Rice.jpg) | Aderiqueza | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/egusi.jpg` | Egusi Soup | [File:Egusi soup with pounded yam and assorted meats.jpg](https://commons.wikimedia.org/wiki/File:Egusi_soup_with_pounded_yam_and_assorted_meats.jpg) | Onyenachi64 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/efo-riro-amala.jpg` | Efo Riro with Amala | [File:Efo riro (Vegetable Soup).jpg](https://commons.wikimedia.org/wiki/File:Efo_riro_(Vegetable_Soup).jpg) | Aderiqueza | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/ogbono.jpg` | Ogbono Soup with Eba | [File:Ogbono soup 20th April.jpg](https://commons.wikimedia.org/wiki/File:Ogbono_soup_20th_April.jpg) | Sasu photography | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/banga-starch.jpg` | Banga Soup with Starch | [File:Banga Soup.jpg](https://commons.wikimedia.org/wiki/File:Banga_Soup.jpg) | Ehinomen55 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/catfish-pepper-soup.jpg` | Catfish Pepper Soup | [File:Catfish pepper soup with vegetables.jpg](https://commons.wikimedia.org/wiki/File:Catfish_pepper_soup_with_vegetables.jpg) | Halima Waziri | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/beef-suya.jpg` | Beef Suya | [File:Suya with pepper sauce.jpg](https://commons.wikimedia.org/wiki/File:Suya_with_pepper_sauce.jpg) | Bukky658 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/asun.jpg` | Asun | [File:Goat meat Asun.jpg](https://commons.wikimedia.org/wiki/File:Goat_meat_Asun.jpg) | Edriiic | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/grilled-fish.jpg` | Grilled Fish | [File:Grilled fish in Northern Nigeria.jpg](https://commons.wikimedia.org/wiki/File:Grilled_fish_in_Northern_Nigeria.jpg) | Zahraswaty | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/nkwobi.jpg` | Nkwobi | [File:Meat sauce ( Nkwobi) Nigerian dish).jpg](https://commons.wikimedia.org/wiki/File:Meat_sauce_(_Nkwobi)_Nigerian_dish).jpg) | Beendy234 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/dodo.jpg` | Dodo | [File:Fried Plantain (Dòdò).jpg](https://commons.wikimedia.org/wiki/File:Fried_Plantain_(D%C3%B2d%C3%B2).jpg) | Aderiqueza | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/moi-moi.jpg` | Moi Moi | [File:Moi-moi with stew.jpg](https://commons.wikimedia.org/wiki/File:Moi-moi_with_stew.jpg) | MOIBARDE | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/ewa-agoyin.jpg` | Ewa Agoyin & Agege Bread | [File:Ewa agoyin and bread.jpg](https://commons.wikimedia.org/wiki/File:Ewa_agoyin_and_bread.jpg) | Fatimah Bello | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/chapman.jpg` | Chapman | [File:Chapman drink.jpg](https://commons.wikimedia.org/wiki/File:Chapman_drink.jpg) | secretlondon123 | [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0) |
| `restaurant/images/dishes/zobo.jpg` | Zobo | [File:Zobo (hibiscus drink or hibiscus tea).jpg](https://commons.wikimedia.org/wiki/File:Zobo_(hibiscus_drink_or_hibiscus_tea).jpg) | Bembety | [CC0](http://creativecommons.org/publicdomain/zero/1.0/deed.en) |
| `restaurant/images/dishes/kunu.jpg` | Kunu | [File:Kunu.jpg](https://commons.wikimedia.org/wiki/File:Kunu.jpg) | Agan56 | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/palm-wine.jpg` | Palm Wine (0%) | [File:Palm wine in a local jar.jpg](https://commons.wikimedia.org/wiki/File:Palm_wine_in_a_local_jar.jpg) | Iwai-Dialax | [CC BY 4.0](https://creativecommons.org/licenses/by/4.0) |
| `restaurant/images/dishes/chin-chin.jpg` | Chin Chin | [File:Bowl of fried Chin-Chin.jpg](https://commons.wikimedia.org/wiki/File:Bowl_of_fried_Chin-Chin.jpg) | Ceentia | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |
| `restaurant/images/dishes/coconut-candy.jpg` | Coconut Candy | [File:Coconut Candy (52311610055).jpg](https://commons.wikimedia.org/wiki/File:Coconut_Candy_(52311610055).jpg) | Choo Yut Shing from Singapore, Singapore | [CC BY 2.0](https://creativecommons.org/licenses/by/2.0) |
| `images/jollof-spread.jpg` | Root chooser — Zi’s Kitchen card | [File:Jollof (Jollof- Rice).jpg](https://commons.wikimedia.org/wiki/File:Jollof_(Jollof-_Rice).jpg) | DromoTetteh | [CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0) |

## Screenshots

_Add screenshots at 360 / 768 / 1024 / 1440px here after the QA pass._

## Notes

- State (cart, favourites, saved, itinerary, bookings, profile) lives in `localStorage`,
  wrapped in try/catch with in-memory fallback.
- `prefers-reduced-motion` disables tilt, parallax, auto-animation and reveal effects.
- Touch targets ≥ 44px; one `<h1>` per page; labelled fields; visible focus states.
