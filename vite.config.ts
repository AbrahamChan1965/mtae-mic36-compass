import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import { buildInstrumentManifest } from "./src/data/s1-items";

export default defineConfig(async () => ({
  define: { __MIC36_INSTRUMENT_MANIFEST__: JSON.stringify(await buildInstrumentManifest()) },
  plugins: [react(), viteSingleFile()],
}));
