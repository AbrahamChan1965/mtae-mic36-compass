import type { CulturalContext } from "../types/mtae";

const packs = import.meta.glob<unknown>("./norm-packs/*.json", { eager: true, import: "default" });

export function loadNormPack(context: CulturalContext): unknown {
  return packs[`./norm-packs/${context}.json`];
}
