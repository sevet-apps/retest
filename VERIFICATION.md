# Verification notes

Checked December 13, 2026 on the [public guest site](https://sevet-apps.github.io/retest/) using fresh Chrome 157 browser contexts. Source and data files deployed from commit `6b9907f`. The final competition commit adds documentation.

| Check | Observed outcome |
| --- | --- |
| Public route at 1440 × 900 | City coordinates loaded. Directory, Longfellow, Room 9 and all task steps passed. |
| Public route at 390 × 844 | With a simulated error from the city service, all 30 school locations remained available from the saved data. The same workflow passed. |
| Source trace | The five linked Longfellow PDFs were compared to the copies used during development. The archived figure is on PDF p. 5. Action Plan pp. 4–5 distinguish Room 9 from Room 16. |
| Persistence | The task survived reload while open, with the right sample attached, and after confirmation. A second fixture’s task was separate. |
| Rejection | Room 16 sample `WA-11001-2790-005DW` pointed to `LFES-041-CDF`. It could not unlock confirmation or export for Room 9. |
| Review | Room 9 sample `WA-11001-2790-006DW` matched `LFES-028-CDF`. Removing the sample before confirmation returned to the picker. |
| Export | `Retest-LFES-028-CDF.csv` contained 3 rows, 4 → 23 → <1 ppb, report URLs, PDF pages and the district’s final status. PBS raw value `<1.0` was retained. |
| Placement | Both floors opened. Historical and recent IDs stayed separate. A test image accepted pin placement, confirmation, reload and local removal. |
| Responsive and input | Local checks covered widths 320, 360, 390, 768, 820, 1024, 1280, 1440 and 1920. Keyboard navigation, simulated touch, zoom, panning and reduced motion were exercised. |

Node’s four data and workflow tests passed. The [browser checks](tools/browser-check.cjs) use a clean context per viewport and write screenshots and CSVs locally. No registration or production account is required.

These checks cover Chrome, including its mobile emulation. They do not establish physical-device, screen reader or cross-browser conformance. The application cannot assess current conditions, verify an installer’s work or infer that two IDs in one classroom belong to an identical installation.
