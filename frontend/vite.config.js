import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // The API only allows this port, so stop instead of picking another one.
  server: { port: 3000, strictPort: true },
});
