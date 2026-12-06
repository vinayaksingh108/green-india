# GREEN INDIA — Phase 1 + 2
React + Vite + Tailwind v4 + Framer Motion + React Leaflet.
```
npm install
npm run dev
```
**Flow:** India → Uttar Pradesh → district → tree markers → popup → full details (hash routes, so Back/Forward work).
**Data (real, cited; zone-level)**
- `plantationLocations.json`: one zone record per district (11 major districts), from NRSC/DoLR *Wastelands Atlas of India 2010* (2005-06 satellite data), UP Table 62. Category areas are the atlas figures. Markers sit at a point inside each district (`"precision":"district"`, approximate). No public plot-level coordinates were found. To add a verified exact site, add a record with real `lat`/`lng` and no `precision` field: the map then zooms to it and uses it for directions.
- `initiatives.json`: UP government plantation figures reported in 2026 (Mahayagya 12 Jul 2026: 35,27,89,926 saplings; Aviral Dhara: 2,673 river-bank locations; Gorakhpur, Agra and Ganga Expressway targets).
- Gautam Buddha Nagar forest cover: FSI ISFR 2023. Boundaries: see `public/geo`.
- Atlas data is old (2005-06) and uses 2005 district names (Allahabad = Prayagraj). Verify with the District Forest Officer before field use.
**Add a state:** drop its districts GeoJSON in `public/geo/`, add it to `src/data/states.json`, add records.

**UP planning layer:** records with `landUse` are proposed screening zones for barren/ravine land, riverside corridors, urban parks and forest-edge restoration. They are not confirmed plots or permissions to plant. Before field use, validate land ownership, flood and wildlife constraints, native species, community consent and maintenance responsibility with the relevant district authorities.

**Current upgrade:** the app now includes separate district coverage and plantation-site map modes, separate verification/permission/activity statuses, Google Maps links only for exact coordinates, a bilingual persistent language switcher, searchable species library, rule-based species shortlist, browser-local location suggestions, transparency commitments and explicit empty states for nursery records. Secure server persistence, admin authentication, government-email ingestion, document extraction, clustering and authority workflows remain backend work and are intentionally not represented as live functionality.
