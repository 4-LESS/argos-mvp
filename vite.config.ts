import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// base: "./" asegura rutas relativas limpias para GitHub Pages
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
});
