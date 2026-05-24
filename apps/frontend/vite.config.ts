import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  server: {
    port: Number(process.env.FRONTEND_PORT ?? 5173),
    proxy: {
      "/api/chat": {
        target: process.env.VITE_CHAT_API_URL ?? "http://localhost:3001",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/chat/, "/api/v1"),
      },
      "/api/ingestion": {
        target: process.env.VITE_INGESTION_API_URL ?? "http://localhost:3002",
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/ingestion/, "/api/v1"),
      },
    },
  },
});
