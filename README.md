# iloveastro (IOAA sky practice)
Static site (no build step): `index.html`, `style.css`, `app.js`.

## Host on GitHub Pages
1. Create a repository and upload these files to the root.
2. Settings > Pages > Deploy from a branch > `main` / root.
3. Open `https://<username>.github.io/<repo>/`.

If you update a deployed copy and still see an old design, hard-refresh (Ctrl+Shift+R).
The header shows "Ready (v20)" when the latest script is loaded.

## Data
Constellation boundaries (IAU, J2000), stars (to mag 6) and constellation lines come from
[dieghernan/celestial_data](https://github.com/dieghernan/celestial_data) (derived from d3-celestial, BSD-3-Clause),
loaded from jsDelivr at runtime. To be self-contained, download `constellations.bounds.min.geojson`,
`stars.6.min.geojson` and `constellations.lines.min.geojson` from that repo's `data/` folder into a `data/` folder
next to `index.html`; the site tries `data/` first.

## RA/Dec guessing (Skyguessr extension)
Settings > "Guess RA/Dec instead of the constellation" replaces the constellation game with RA and Dec boxes (the constellation box, check button and accuracy counter are hidden; only the points average is kept). One guess per round; the true J2000 position is revealed and your guess is shown on
the sky (diamond, dashed line to the circled X). Points: 5000 within 30 arcminutes of the true position, then a Gaussian decay in the separation e beyond that:
5000 * (0.85 exp(-(e/12.5 deg)^2) + 0.15 exp(-(e/58 deg)^2)). The core holds up for a few degrees and then drops steeply (about 4480 at 5 deg, 3850 at 7.5 deg,
3100 at 10 deg, 1800 at 15 deg, 1040 at 20 deg), and the wide tail leaves a few hundred points out to 4-5 hours (about 600 at 30 deg, 260 at 60 deg, 145 at 75 deg, 70 at 90 deg). The page shows the average points per guess. The constants
(`GUESS_MAX`, `GUESS_PERFECT`, `GUESS_CORE`, `GUESS_TAIL`, `GUESS_TAILW`) are at the top of that section in `app.js`. RA may be given as `5h 35m 17s`, `5:35:17`, `5.588h` or in degrees (`83.8°`);
Dec as `+7 24 25`, `-7°24'25"` or `7.4`.

## NMPZ (Skyguessr)
Settings > "NMPZ" freezes the view like GeoGuessr's no moving, panning or zooming: the arrows, rotate buttons, step, field of view controls,
dragging, the mouse wheel and Reset view are disabled. Each round shows its starting view at the field of view you had set (combine it with "Random FOV each round" for variety).

## Constellation lines (Skyguessr)
The line patterns are the Sky & Telescope ones used on the IAU charts: Stellarium's `modern_st` sky culture
(`constellationship.fab`, pairs of Hipparcos numbers, fetched from GitHub at a fixed Stellarium commit) joined to the star
positions above. A few pattern stars are fainter than magnitude 6; for those the site also loads `stars.8.min.geojson`.
To work offline, put `constellationship.fab` (and optionally `stars.8.min.geojson`) in `data/`.
If the pattern file cannot be loaded or matched, the standard d3-celestial lines are used and the header says "fallback".

## IAU charts (Skyrace)
Skyrace shows the official IAU / Sky & Telescope constellation charts (CC BY 4.0) from Wikimedia Commons,
using file names of the form `<Constellation name> IAU.svg` (e.g. `Sagittarius IAU.svg`; Serpens uses
`Serpens Caput IAU.svg` and `Serpens Cauda IAU.svg`). If a chart fails to load, the page links to its Commons file page.
The file-name logic is the `chart()` function in `app.js`.

## Search tab
Look up a constellation by name, genitive (Orionis), abbreviation (Ori), English meaning (Hunter), or find a bright named star and its
Bayer designation (Betelgeuse = α Orionis; "alpha ori" works too). Selecting a row shows its neighbouring constellations and named stars
(click to jump), and "Greek letters" lists the Bayer alphabet. The tables live in `reference.js`.

## Charts tab (printable star charts)
Generates star charts with missing stars and solar system objects (Moon, planets) and a matching answer set, as two A4 PDFs
(`star-charts-blank.pdf`, `star-charts-answers.pdf`, built in the browser, no libraries). Up to 1000 charts per run (large runs take a few
minutes; press Stop to keep what has been made so far; the preview shows only the first 12, blank charts first, then the answers).
Options: limiting magnitude (max 6); missing stars (fixed or a random amount within a range, and how bright they must be); solar system objects
(a fixed number per chart, or no constraint: random field showing whatever is in view); date and time (UT), fixed or a random time per chart within
a range; and a fixed or varying field of view.
The blank sheets are only a star map (the missing stars and objects are simply not drawn: nothing marked or numbered, no compass letters, field of view
or coordinates). The answer sheets show the same chart with everything drawn in, the Sky & Telescope constellation figures, constellation names,
equator, ecliptic, N/E/S/W and labels for the missing objects, plus the FOV, the date and time, the J2000 coordinates of the chart centre and a list of what is missing.
Planet and Moon positions use a low-precision ephemeris (about half a degree), converted to J2000. Missing stars are named from the star data
(`starnames.csv` is loaded from the same source when you press Generate; put it in `data/` for offline use).

## Notes
- Saves: 3 slots in the browser's localStorage. Select a slot once; the whole site (both games, open tab, overlays, settings, field of view) is then autosaved to it and reopened on every visit. Settings > Save file exports/imports a slot as a `.json` file (also a way to move saves between browsers).
- Answers must be the full constellation name (no 3-letter abbreviations).
- Neighbours are computed from shared boundary vertices; Serpens is treated as one constellation.
- Skyrace "at least N moves away" means the shortest route has at least N moves.

- Each slot owns its progress. Selecting a different slot, or clearing the active one, resets the counters, settings and overlays to defaults (the first slot you pick keeps whatever you have already played).
- Skyrace score: 100 for a shortest route, minus 20 per extra move (minimum 0); skipping a race scores 0.
- Settings (header): size of the circled X in Skyguessr, random field of view each round (off by default).
