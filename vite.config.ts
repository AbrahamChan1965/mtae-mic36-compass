import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";
import { buildMensPilotManifest } from "./src/data/mens-pilot";

export default defineConfig(async () => ({
  define: { __MIC36_MEN_MANIFEST__: JSON.stringify(await buildMensPilotManifest()) },
  plugins: [react(), viteSingleFile()],
}));
