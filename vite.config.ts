import path from "path";
import { execSync } from "child_process";
import { defineConfig, loadEnv, type ProxyOptions } from "vite";
import react from "@vitejs/plugin-react";
import { shortBuildSha } from "./src/lib/freeCheckVersion";

/** This checkout's commit, or undefined outside a git checkout. */
function gitHead(): string | undefined {
  try {
    return execSync("git rev-parse HEAD", { stdio: ["ignore", "pipe", "ignore"] }).toString();
  } catch {
    return undefined;
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "VITE_");
  const pair = env.VITE_FREE_CHECK_APP_ORIGIN;
  // A paired free check reads its own /api. Only its public funnel endpoints
  // are proxied to the selected app. Existing unpaired checkups keep their proxy.
  const proxy: Record<string, ProxyOptions> = pair
    ? { "^/api/(places|audit|leadgen|checkup)(/|$)": { target: new URL(pair).origin, changeOrigin: true } }
    : { "/api": { target: "https://app.getalloro.com", changeOrigin: true } };
  // Which free check a visitor saw: the build's short git SHA, sent with each
  // session (alloro plans/12072026-c9-free-check-version). GitHub Actions sets
  // GITHUB_SHA in the deploy run; a local build reads git. `define` wins over
  // any VITE_FREE_CHECK_VERSION in .env, so the value always comes from the build.
  const freeCheckVersion = shortBuildSha(process.env.GITHUB_SHA, gitHead());
  return {
    define: { "import.meta.env.VITE_FREE_CHECK_VERSION": JSON.stringify(freeCheckVersion) },
    server: { port: 3002, host: "0.0.0.0", proxy },
    preview: { proxy },
    plugins: [react()],
    resolve: { alias: { "@": path.resolve(__dirname, ".") } },
  };
});
