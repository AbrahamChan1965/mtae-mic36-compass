# 玄關尺 · Men's Individuation Compass (MIC-36 MVP)

MITAE v2.0 Stage 1 is a Traditional Chinese and English, non-clinical self-reflection pilot for men in midlife and later adulthood.

## Run and deploy

Use Node 22.12 or later.

```sh
npm ci
npm test
npm run dev
npm run build
npm run preview
```

The build embeds the application, styles, Noto Sans TC and item-bank checksum in `dist/index.html`. For Cloudflare Pages, set the build command to `npm run build` and the output directory to `dist`. The file can be served offline on localhost.

## Revised 36-item men’s experience

`MIC36-MEN-R1` is the active questionnaire. The [revised item bank](src/data/mens-pilot.ts) covers eight content areas and retains the original wording for the ten safety and calibration anchors. The results link individual difficulty, resource and context responses to the bilingual [Concept Bible](docs/CONCEPT_BIBLE_MIC36_MENS_R1.md). The eight areas are descriptive pending validation. They have no standardized score or common cultural norm.

The [R1 snapshot schema](schemas/mic36-mens-pilot-r1.schema.json) distinguishes unanswered items from items marked not applicable. It records measured per-item and cumulative response time and binds the revised bank checksum. Drafts and R1 results use new browser-local keys. Older local records can be viewed and exported in the same browser. Real pilot timing and missingness can inform the later approximately 120-item version.

## Previous four-module edition and scoring API

- [Handoff specification](docs/HANDOFF_MITAE_MIC36.md)
- [Authoritative item source](src/data/s1-authoritative.json)
- [Knowledge graph](kg/mtae-mic36-kg.jsonld)
- [Concept Bible and item mappings](docs/CONCEPT_BIBLE_MIC36.md)

The source has 36 items, with 9 per module and 15 reverse-scored items. The manifest reports both the declared count and the count calculated from the original item flags. `stem_direction` is an editorial annotation for wording-effect analysis.

`src/engine/scorer.ts` is deterministic TypeScript with no browser state or network access. Its main entry point is `scoreS1(items, answers, qualityConfig?, options?)`. Responses contain `item_id`, `raw_score` and optional `response_ms`. `buildSnapshot(items, answers, options, qualityConfig?)` emits `MITAE_MIC36_SNAPSHOT_V2`. The previous app used `buildProReadySnapshot` to export `MITAE_MIC36_SNAPSHOT_V2_PRO_READY` with a bank manifest. Both envelopes and the Master Index are covered by the JSON Schema.

Previous-edition missingness uses all 36 items. R1 uses the count of applicable items. Straightlining uses the share of valid answers with the most frequent rating and requires at least six answers. Each measured duration below 1200 ms is flagged by default. The median uses measured answers only. If valid duplicate scores disagree, scoring keeps the highest raw score so the safety check can see the stronger signal. Data-quality issues and pairwise calibration prompts are independent of the safety state.

## Norm Pack

The default `provisional_linear` value is a pilot index, pending empirical calibration. Each module uses its weighted aligned mean and the placeholder formula `50 + (mean − 3.5) × 8`. This transform has no empirical variance, skew, or cross-cultural adjustment.

To add reviewed empirical parameters, place a `NormPack` JSON file in `src/data/norm-packs` named `EA.json`, `WM.json` or `HYBRID.json`. Supply the item-bank checksum, the matching cultural context, the empirical reference, and a mean and positive SD for all four modules. A valid pack activates `empirical_norm` and uses `50 + 10 × (module mean − norm mean) / norm SD`. The manifest checksum binds the ordered bilingual items, scoring keys, pair assignments and wording annotations. The instrument retains its pilot status with either mode.

## Safety and local governance

The raw RED_LOCKED rule pauses S2–S4 and MOD_E and displays human and crisis-support guidance. A high primary response without corroboration still yields AMBER and surfaces the same support resources. Item rules marked `amber_review_only` can also produce AMBER. The supplied item rows contain no such rules. These thresholds are pilot triage rules pending clinical review. Pairwise flags are soft prompts for S2 conversation and carry a single-item reliability warning in the export.

`evaluateBypassingGuard(s1State, s3Inputs)` reserves the S3/S4/MOD_E integration contract. An unresolved crisis, relationship rupture or RED_LOCKED blocks the guard regardless of a later input. The current app provides the roadmap and applies the guard inside S1. Trusted admission and human-review clearance remain future backend work.

This is a local-only, de-identified pilot. The app stores a random `subject_pseudonym_id` and no name, email or clinical identifier. A submitted snapshot is frozen in the app and can be manually exported. The browser owner controls browser storage. Clearing the data erases the local copy. Cross-device continuity and tamper-evident audit require the future Worker/D1 backend. `server_audit_hash` is reserved as null on client exports.

## Acceptance checks

- Load `balanced` and submit. Expect GREEN and no calibration flags.
- Clear local data, load `armor` and submit. Expect GREEN and three soft S2 scenario-review flags.
- Clear again, load `redlock` and submit. Expect RED_LOCKED, locked S2–S4, and visible support guidance. The export records the corroboration and null reviewer clearance.
- Clear the result, choose a language and cultural context, answer an item and reload. Verify that the draft is restored. After submission, compare a JSON export before and after reload.

All three presets export `synthetic: true` and `validation_scope: "engineering_state_machine_only"`. Before a public cohort launch, run bilingual cognitive interviews and estimate means and SDs from defined target cohorts. Evaluate internal consistency, test–retest stability, factor structure and wording effects, measurement invariance, and differential item functioning. Review positive and negative escalation errors and the human-review protocol.
