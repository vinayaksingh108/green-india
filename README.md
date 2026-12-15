# Green India

Every Tree Starts With a Place.

An independent field guide built by Samarth Sharma, Vanshiv Garg and Vinayak Singh, students at IIIT Una. The Uttar Pradesh pilot covers 75 districts.

[Open the guide](https://green-india-ten.vercel.app/) · [Explore Uttar Pradesh](https://green-india-ten.vercel.app/#/explore/uttar-pradesh)

## Run locally

Use Node.js 22 or later and pnpm with the included lockfile.

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Run the checks and preview the production build with the following commands.

```sh
node --test tests/guide.test.js
pnpm build
pnpm preview
```

The project has no separate lint or type-check command. The frontend uses Vite, React, Tailwind CSS, Leaflet, Lucide and locally served fonts. Build output goes to `dist/`.

## Navigation and map

All page modules and the two boundary datasets are available at startup. The app uses hash routes so deep links open on static hosts. District shapes remain available when external street or satellite tiles are slow.

- `#/explore` opens India. Select Uttar Pradesh to see district coverage.
- `#/explore/uttar-pradesh/records` lists records. The filters apply to markers, results and CSV exports.
- `#/explore/uttar-pradesh/lakhimpur-kheri` opens a district. Select a record to see permission, verification and activity separately.
- `#/species` and `#/recommend` compare ecological needs. `#/assistant` searches the guide with rules in Hindi and English.

## Data and publication

- `src/data/plantationLocations.json` contains 11 historical references and 8 landscape proposals. The NRSC / DoLR Wastelands Atlas of India 2010, UP Table 62, used 2005–06 observations. Allahabad is now Prayagraj. Review changes in land use, ownership, flood risk, wildlife corridors and community consent before field work.
- The bundled markers are approximate. The app requires published verification, explicit exact precision and valid coordinates before offering directions. Keep private information and sensitive locations out of public records. A marker cannot grant permission.
- `src/data/initiatives.json` is a regional archive of 2026 reports and targets. Figures do not measure Green India planting or tree survival.
- The district index in `src/data/districtNames.json` must match the bundled boundaries. Additional states require corresponding geography, translated names, routes and reviewed data.
- `public/art` contains original generated illustrations. Treat them as editorial artwork. For species identification, consult the source references and a local specialist.

## Backend and hosting

The frontend defaults to the Green India public Supabase project. Local changes can reach live services. Configure a separate project for test submissions. Copy `.env.example` to `.env.local` for overrides. Keep service keys, email secrets and private credentials on the backend.

- The Vercel project builds with Vite and serves `dist/`. `vercel.json` routes two public requests through the site domain for the default project. Alternate Supabase URLs use direct requests. Change the rewrites before deploying a fork.
- Suggest a Location and Contact Us use the public submission function. Successful submissions receive a reference. The administrator queue and CSV require an authorised role. Email delivery needs a separately configured provider.
- See `backend/README.md` for migrations and service configuration. A functioning database, deployed functions and a provisioned user are required to test protected workflows. A paused backend can prevent submissions while the local guide remains readable.
