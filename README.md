# Retest

[Try Room 9 as a guest](https://sevet-apps.github.io/retest/) · [Open the Pasco school map](https://sevet-apps.github.io/retest/#map) · [Check the district record](https://resources.finalsite.net/images/v1743805356/psd1org/ewg4vovascxdtj9yacpt/LONGFELLOW_ES-2024-LISDW-ACTION-PLAN.pdf#page=4)

**A drinking fountain tested at 4 ppb of lead. After replacement it tested at 23 ppb.** A January retest was below 1 ppb. So was the sample from a different classroom. Which result belongs in this fixture’s record?

Retest is a historical, browser-based demonstration built for the [Blind Spot Hackathon](https://www.blindspothack.io/). It uses public documents from Longfellow Elementary in Pasco, Washington. The demo opens on the October 2024 sampling round. It does not report current water conditions or authorize any fixture to reopen.

## Try it in about a minute

1. Start on **Room 9**, or go to **School map**, search for Longfellow, select the school and click **Explore 3D school plan**.
2. Select the orange-ringed Room 9 marker. Review the October result and open the sample or the **Longfellow Action Plan** to inspect the supporting row.
3. Choose **Create retest task** for `LFES-028-CDF`. Reload or open **Tasks** to see it persists.
4. Choose **Room 16** first. Its sample `WA-11001-2790-005DW` belongs to `LFES-041-CDF`. The task stays open.
5. Choose **Room 9**. Compare `WA-11001-2790-006DW` with the source row. Click **Confirm sample**, then **Export record**. The CSV keeps the less-than sign, the three sample IDs and the district’s service decision.
6. Use **Replay October 2024** or the question-mark guide to repeat the case. Each browser has its own tasks. No account is needed.

Drag to orbit, Shift-drag to pan and scroll to zoom. On touch screens use a two-finger pan or pinch. Focus the plan for arrows, Shift + arrows, plus, minus and Home. **Fountains** also lists markers that coincide at low zoom. **Layers** switches between the 2016 survey and the recent rooms.

## Which sample belongs to Room 9?

All three rows are tied to `LFES-028-CDF` by the [district action plan, p. 4](https://resources.finalsite.net/images/v1743805356/psd1org/ewg4vovascxdtj9yacpt/LONGFELLOW_ES-2024-LISDW-ACTION-PLAN.pdf#page=4). The dates are sample collection dates. The [event summary, p. 1](https://resources.finalsite.net/images/v1743805356/psd1org/ewg4vovascxdtj9yacpt/LONGFELLOW_ES-2024-LISDW-ACTION-PLAN.pdf#page=1) records when the district received results.

| Collected | Sample ID | Lead | Results received | Original report |
| --- | --- | ---: | --- | --- |
| June 5, 2024 | 371665 | 4 ppb | July 12, 2024 | [WA Department of Health, PDF p. 1](https://resources.finalsite.net/images/v1734552215/psd1org/enyhto8wbftvmo0djoxu/LONGFELLOWESE-2024-06-05DOHLeadTestResultsLFES.pdf#page=1) |
| Oct 9, 2024 | 389596 | 23 ppb | Nov 15, 2024 | [WA Department of Health, PDF p. 3](https://resources.finalsite.net/images/v1734552235/psd1org/swvfogj3ieri1nnbw6y6/LONGFELLOWESE-2024-10-09DOHTestResultsLFES.pdf#page=3) |
| Jan 16, 2025 | WA-11001-2790-006DW | &lt;1 ppb | Jan 29, 2025 | [PBS, PDF p. 2](https://resources.finalsite.net/images/v1738985722/psd1org/akcxtdvrfuwm157ryxwg/LONGFELLOW_ES-2025-01-16PBSTestResultsLFES.pdf#page=2) |

PBS prints `<1.0`. Its quantitation limit is 1.0 ppb. The district writes `<1`. The CSV retains both representations. [OnSite’s laboratory table, PDF p. 5](https://resources.finalsite.net/images/v1738985722/psd1org/akcxtdvrfuwm157ryxwg/LONGFELLOW_ES-2025-01-16PBSTestResultsLFES.pdf#page=5) connects the PBS client sample to laboratory ID `01-177-06`. The comparison sample from Room 16 is on [action plan p. 5](https://resources.finalsite.net/images/v1743805356/psd1org/ewg4vovascxdtj9yacpt/LONGFELLOW_ES-2024-LISDW-ACTION-PLAN.pdf#page=5).

The district recorded remediation complete and the fixture returned to service. The plan lists Feb 7, 2025 as its last update and March 25, 2025 as board adoption. It does not give a precise reopening day. Guest confirmation accepts a sample match in the demo. It does not make that district decision.

## Why this step?

After Flint brought lead in drinking water into the headlines, schools still had to verify that fixes worked at each individual drinking fountain. Retest turns scattered lab reports into follow-up tasks and links each reopening decision to the test result for that specific fixture.

[GAO’s school water report](https://www.gao.gov/products/gao-18-382) describes the attention after Flint. [Pasco](https://www.psd1.org/departments/safety-risk-management/drinking-water) already tests fixtures and publishes action plans. [MassDEP Water-Smart](https://www.mass.gov/water-smart) provides a management tool for lead sampling and follow-up. Retest focuses on a specific handoff between a replacement, a lab result and a staff record. Four Longfellow classroom fountains share the same reported January value. A room, number or date alone cannot identify the right sample.

This prototype uses an explicit, reviewed table of sample and fixture IDs. It does not parse arbitrary reports. A useful next test would ask facilities staff to reconcile a second school’s records and measure mistakes and time with and without this view.

## Data, versions and limits

- The [City of Pasco Schools GeoJSON](https://gis.pasco-wa.gov/gs/rest/services/Citybase_Published_Layers/Schools/MapServer/0/query?where=1%3D1&outFields=*&outSR=4326&f=geojson) includes 31 features. Columbia Basin College is a community college. The directory shows the other 30 K–12 locations, including private schools. The city labels Sageview with the typo `HIGH SHOOL`. The [district map](https://resources.finalsite.net/images/v1757524190/psd1org/x76ivgaio6xrrltyl1jy/2025-26PSDCalendar_Map.pdf) identifies it as a high school. City addresses and coordinates are preserved. For New Horizons and Columbia River, the directory shows the conflicting district address separately.
- [Saved coordinates](data/schools.geojson) load first. Matching live city coordinates can replace them in memory. An invalid or unavailable API leaves the saved layer in use. The [report index](data/directory.json) has 83 direct document links for 20 mapped schools. For 10 schools the checked directory had no matching report. Missing records carry no water-quality inference. Only Longfellow has a 3D view.
- The [2016 sampling plan, Figure 1, PDF p. 5](https://resources.finalsite.net/images/v1766453690/psd1org/uu3m7v14x7agg4tsd6yw/Fulcrum-PSDLongfellowElementaryWinter2016DrinkingWaterSamplingResults.pdf#page=5) was published with the July 21, 2017 report. [Table 1, PDF pp. 9–10](https://resources.finalsite.net/images/v1766453690/psd1org/uu3m7v14x7agg4tsd6yw/Fulcrum-PSDLongfellowElementaryWinter2016DrinkingWaterSamplingResults.pdf#page=9) gives historical results. The [letter, p. 1](https://resources.finalsite.net/images/v1766453690/psd1org/uu3m7v14x7agg4tsd6yw/Fulcrum-PSDLongfellowElementaryWinter2016DrinkingWaterSamplingResults.pdf#page=1) gives Nov 11, 2016 for sampling while the lab appendix records receipt Nov 10. The archive follows the letter and discloses the difference.
- Two floors are reconstructed from the figure. The 20 plotted drinking-water points exclude taps, portable classrooms without a position, and laboratory controls. Heights, furniture, finishes and the fountain illustration are schematic. Historical `CDF-P-18` and modern `LFES-028-CDF` both name Room 9. There is no verified identity or installation-coordinate match. The modern marker indicates the room. Six documented recent fountain histories include four January follow-ups.
- **Layers → Upload floor plan** takes one PNG, JPEG or WebP up to 15 MB. Pick a recent fixture, place or adjust the pin and confirm. That annotation stays on its own plan in IndexedDB. The official drawing and the CSV remain unchanged. The demo stores tasks in localStorage. Clearing site data clears local work. No file is sent to Retest. GitHub hosts the site and the city receives coordinate refresh requests.
- On Dec 13, 2026 the [district water program](https://www.psd1.org/departments/safety-risk-management/drinking-water), [school site](https://longfellow.psd1.org/), [school news](https://longfellow.psd1.org/about/news) and [capital projects](https://www.psd1.org/departments/operations/capital-projects) were checked. No newer publicly listed Longfellow sampling, fixture repair record or floor plan was found there. The curated snapshot is separate from ongoing publications.
- The local map generalizes [U.S. Census Bureau TIGERweb streets and rail](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Transportation/MapServer), [hydrography](https://tigerweb.geo.census.gov/arcgis/rest/services/TIGERweb/Hydro/MapServer) and [FAA / USDOT runways](https://services.arcgis.com/xOi1kZaI0eWDREZv/arcgis/rest/services/Runways_View/FeatureServer/0). Open space washes and labels are illustrative. No external tile provider or key is needed.

## Run and verify

Static HTML, CSS and JavaScript modules. From this directory serve the files with `python -m http.server 8123 --bind 127.0.0.1` and open [localhost](http://127.0.0.1:8123/). There is no build or runtime package installation.

- `node --test` checks the school count, links, fixture IDs, task transitions, confirmation and CSV.
- With Playwright and Chrome already available, `node tools/browser-check.cjs` checks nine viewport sizes and runs the full guest path at 390 and 1440 pixels. Pass the public site URL as its first argument to run both guest paths there. Tests write local evidence under `browser-output/`, using a generated test image for manual pinning.
- [Reviewed fixture data](data/fixtures.js), [source URLs](data/sources.js), [matching rules](workflow.js), [floor geometry](blueprint.js) and [renderer](model.js) are separate so a reviewer can trace each decision.

[Read the browser verification notes](VERIFICATION.md).

## Attribution and contest scope

The repository and application were created during the December 12–13, 2026 contest window. No pre-existing application code, template, third-party 3D model or map renderer was reused. The renderer, model, fountain SVG and interface icons were made for this entry. Public records and geographic data are credited above. The locally hosted [Inter typeface](https://rsms.me/inter/) is supplied under the [SIL Open Font License](assets/OFL.txt). Python, PyMuPDF, Node, Chrome and Playwright were development and testing tools. The pre-existing SOL design workflow guided design review and QA. The video-shotcraft planning guide informed the storyboard. Neither is bundled with the site.

Astra 6.3 was not used. We used OpenAI Codex (GPT-6) for source research and cross-checking, interface design, code, the 3D model and illustrations, browser testing, and drafting the submission and narration. Independent Codex reviewers checked the design and guest workflow.

The competition snapshot is identified by the `blind-spot-2026` tag. Subsequent work belongs in a separate fork.
