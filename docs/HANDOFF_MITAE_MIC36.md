# MITAE v2.0 / MIC-36 MVP — Handoff Specification

## 1. Product Identity & Scope
- **Name:** 玄關尺 · Men's Individuation Compass (MIC-36 MVP)
- **Framework:** MITAE v2.0 Stage 1 (Self-Awareness funnel entry)
- **Audience:** Midlife and older men across East Asia (EA), Western markets (WM), and cross-cultural/hybrid leaders (HYBRID).
- **Tone & Boundaries:** Non-clinical, de-pathologized, bilingual (Traditional Chinese / English). Never label high-defense responses as "lying," "deception," or "disorder." Maintain `spiritual_bypassing_guard` awareness in downstream S3/S4 roadmap.
- **Visual Direction:** Noto Sans TC typography, generous whitespace, deep purple (`#4a2c6d`) and gold (`#b88b2a`) accents.

## 2. Ten-School Foundations & Funnel
- **Schools (SCH_01–SCH_10):** Jungian & Archetypal, Harvard Adult Development, Stanford SST, Gender Role Conflict (GRCS), Covert Depression & Relational, Hegemonic Masculinity, German SOC, East Asian Indigenous Psychology, Japanese Aging & Isolation, Public Health / Men's Sheds.
- **Funnel Stages:** `S1` Self-Awareness (36-item web test) -> `S2` Online Peer Dialogue -> `S3` Weekend Retreat -> `S4` Transcendence & Renewal.

## 3. Scoring, Calibration & Circuit Breaker Rules
- **Likert Scale:** `1–6` across `MOD_A`, `MOD_B`, `MOD_C`, `MOD_D` (9 items each, 36 items total; 14 reverse-scored items).
- **Alignment:** Invert `reverse_scored: true` via `7 - raw`; convert `protective_factor` to aligned risk via `7 - inverted`.
- **Calibration Pairs:** Compare `PAIR_DEFENSE_01`, `PAIR_DEFENSE_02`, `PAIR_DEFENSE_03` on aligned risk scores. Flag `abs_gap >= 2.5` as a calibration gap for S2 scenario review (do not accuse of deception).
- **RED_LOCKED Circuit Breaker:** Trigger when `S1_SCH05_01 >= 5` AND corroboration holds (`S1_SCH08_01 >= 6` OR `S1_SCH02_01 >= 5` OR `S1_SCH05_03 >= 5`). On `RED_LOCKED`, block `S2–S4` advancement, hide self-service upsells, and surface crisis/human-review routing.
- **Approximate T-Score:** `50 + (weighted_mean - 3.5) * 8` until empirical `Norm Pack` mean/SD replaces it.

## 4. Required Artifacts & Acceptance Checks
1. **Single-file / Static Web App:** Preserve all 36 `ITEMS` IDs, weights, polarities, and `reverse_scored` flags.
2. **Persistence & Export:** Add `localStorage` save/clear and JSON snapshot export.
3. **Presets:** Provide 3 synthetic test presets: `balanced`, `armor` (high defense / calibration gap), and `redlock` (`RED_LOCKED`).
4. **Verification:** Confirm `RED_LOCKED` locks `S2–S4`, `PAIR_DEFENSE` gaps compute accurately, and reload keeps state.
