import path from "path";
import { defineConfig, loadEnv, type ProxyOptions } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const pair = env.VITE_FREE_CHECK_APP_ORIGIN;
  // A paired free check reads its own /api. Only its public funnel endpoints
  // are proxied to the selected app. Existing unpaired checkups keep their proxy.
  const proxy: Record<string, ProxyOptions> = pair
    ? { "^/api/(places|audit|leadgen|checkup)(/|$)": { target: new URL(pair).origin, changeOrigin: true } }
    : { "/api": { target: "https://app.getalloro.com", changeOrigin: true } };
  return {
    server: { port: 3002, host: "0.0.0.0", proxy },
    preview: { proxy },
    plugins: [react()],
    resolve: { alias: { "@": path.resolve(__dirname, ".") } },
  };
});
