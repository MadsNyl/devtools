import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "vite"

export default defineConfig({
  plugins: [tailwindcss()],
  // The page reads the Lua scripts one folder up (src/scripts.ts).
  server: { fs: { allow: [".."] } }
})
