import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath, URL } from "node:url";

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
  server: {
    port: 5173,
    strictPort: true,
    // Windows: watching dist/ locks it and breaks `vite build` while the dev server runs.
    watch: { ignored: ["**/dist/**", "**/scripts/**"] },
  },
  build: {
    target: "es2020",
    rollupOptions: {
      output: {
        // Le moteur 3D est isolé dans ses propres chunks, chargés uniquement par le Hero.
        manualChunks(id: string) {
          if (!id.includes("node_modules")) return undefined;
          if (/[\/]three[\/]/.test(id)) return "three";
          if (/@react-three|postprocessing|n8ao|three-stdlib|maath/.test(id)) return "r3f";
          if (/[\/]gsap[\/]/.test(id)) return "gsap";
          return undefined;
        },
      },
    },
  },
});
