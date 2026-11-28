import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    // Allow Cloudflare quick tunnels (cloudflared tunnel --url ...) for testing on phones.
    // The leading dot matches any *.trycloudflare.com name, since each tunnel gets a new one.
    allowedHosts: [".trycloudflare.com"],
  },
});
