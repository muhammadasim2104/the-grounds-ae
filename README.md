# the-grounds.ae

Static marketing site for **The Grounds by Aldar** — Dubai’s first vitality community.

## Structure

- `index.html` — Homepage (hero, homes preview, vitality, lifestyle, FAQ, register form)
- `townhouses.html` — Property types and starting prices
- `location.html` — Dubai Silicon Oasis
- `prices.html` — Buyer overview hub
- `brochure.html` — Printable local brochure (THE GROUNDS™)
- `floor-plans.html` — Indicative schematic floor plans
- `payment-plans.html` — Off-plan payment structure
- `price-list.html` — Full indicative price table
- `assets/` — Local WebP imagery (no CDN)
- `css/styles.css` — Site styles (system fonts only)
- `js/main.js` — Navigation, FAQ accordion, registration (localStorage)

## Run locally

```bash
cd /Users/muhammadasim/Sites/the-grounds.ae
python3 -m http.server 8080
```

Open `http://localhost:8080` in your browser.

## Notes

- All links are internal; no third-party scripts or font CDNs.
- Registration saves to `localStorage` until a backend is added.
- Imagery is indicative marketing material.