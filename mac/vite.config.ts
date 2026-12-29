import { fileURLToPath } from "node:url";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const path = (p: string) => fileURLToPath(new URL(p, import.meta.url));

export default defineConfig({
  root: path("./web"),
  base: "./",
  publicDir: false,
  plugins: [react()],
  resolve: { alias: { "@": path("..") } },
  build: { outDir: path("../build/mac/web"), emptyOutDir: true, chunkSizeWarningLimit: 4000 },
});
