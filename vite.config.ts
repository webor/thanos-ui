import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import tailwindcss from "@tailwindcss/vite"
import path from "path"

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  server: {
    proxy: {
      "/api": {
        target: "http://localhost:8002", // portfolio-service
        changeOrigin: true,
      },
      "/market": {
        target: "http://localhost:8001", // market-ingestor
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/market/, "/api"), // /market/latest -> /api/market/latest
      },
      "/drift": {
        target: "http://localhost:8005", // drift-service
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/drift/, ""), // /drift/compute -> /compute (if your drift svc root differs)
      },
      "/rebalance": {
        target: "http://localhost:8003",
        changeOrigin: true,
        rewrite: (p) => p.replace(/^\/rebalance/, "")
      },
    },
  },
});