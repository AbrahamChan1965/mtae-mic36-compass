# 玄關尺 · Men's Individuation Compass (MIC-36 MVP)

MITAE v2.0 Stage 1 is a bilingual, non-clinical self-reflection instrument for men in midlife and later adulthood.

## Run and deploy

Use Node 22.12 or later.

```sh
npm ci
npm test
npm run dev
npm run build
npm run preview
```

The build creates `dist/index.html` with the application, styles and Noto Sans TC embedded. For Cloudflare Pages, use `npm run build` as the build command and `dist` as the output folder. The HTML can be served offline over localhost for local testing. Use HTTPS or localhost for browser storage and the Web Crypto checksum. Responses, timings and snapshots stay in browser storage. Export and any sharing are initiated by the user.

## Instrument source and Norm Packs

The repository's initial revision contained only a README. The current build ships a synthetic demonstration bank with 36 bilingual items, 9 per module and 14 reverse-scored. It carries the 10 item IDs required by the supplied breaker and calibration rules. The other IDs begin with `S1_DEMO_`. Prompts and scoring keys in the demo are engineering fixtures. The UI and exported manifest identify the bank as `synthetic_demo` and use version `S1-36-v2.0.0-DEMO`.

Place the verified rows from `docs/HANDOFF_MITAE_MIC36.md` in `src/data/s1-authoritative.json` as an array of `S1Item` objects. Preserve source order and the original IDs, exact bilingual prompts, school provenance, polarities, reverse keys and weights. Reload the app to validate the bank against the module quotas and governed IDs. The SHA-256 manifest binds the ordered canonical JSON rows, including scoring keys and both prompt translations. The `authorized` manifest uses `S1-36-v2.0.0`. Both variants retain `pilot_provisional` status.

Load a reviewed empirical Norm Pack by adding `src/data/norm-packs/EA.json`, `WM.json` or `HYBRID.json` with the `NormPack` shape from `src/types/mtae.ts`. A pack must match the exported item-bank checksum and cultural context and supply a reference and valid mean/SD for all four modules. A valid pack uses `50 + 10 × (module mean − norm mean) / norm SD`. The default uses `50 + (module mean − 3.5) × 8`, rounded to one decimal and marked provisional.

## Quality and safety

Missingness uses all 36 items as its denominator. Straightlining uses the share of valid answers with the most frequent rating. The speed check evaluates each measured duration below 1200 ms. The median uses measured answers only. Presets leave timings absent. Duplicated records are flagged. If duplicates disagree, the higher valid raw rating is retained so the breaker can still see the higher raw response.

The KG stores the three calibration pairs and the raw RED_LOCKED rule. RED_LOCKED pauses S2 through S4, routes to crisis and human-review guidance, and also denies MOD_E. An unaddressed crisis or relationship rupture pauses S3, S4 and MOD_E. In the absence of an AMBER rule table, the pilot treats a high primary raw response, a declared unresolved concern, a calibration gap or a quality flag as AMBER when RED_LOCKED does not apply. AMBER calibration gaps point to S2 scenario review.

Submission freezes the snapshot and the selected norm binding. Changing presentation language does not change the stored snapshot. Confirmation is required to clear the saved draft and snapshot. A static app enforces these rules within its own flows. It does not collect reviewer clearance or provide an authenticated access gate for future stages. Any later service that admits participants must verify eligibility in a trusted system and retain human review decisions there.

## Acceptance checks

- Load `balanced` and submit. Expect GREEN and no calibration flags.
- Clear the local result, load `armor` and submit. Expect AMBER and all three calibration pairs marked for S2 scenario review.
- Clear again, load `redlock` and submit. Expect RED_LOCKED, locked S2 through S4, and guidance to seek support and human review. The exported JSON records corroboration, an active bypass guard and null reviewer clearance.
- Clear the result, select a language and cultural context, answer an item and reload. Check that the response and position are preserved. After submission, export before and after reload and compare the files.

Before a public cohort launch, confirm the authorized bilingual bank, conduct cognitive interviews and translation review, estimate module means and SDs in defined target samples, and evaluate reliability, test–retest stability, cross-cultural and language measurement invariance and item-level differential functioning. Validate thresholds, observed escalation patterns and the human-review operating procedure before cohort intake.
