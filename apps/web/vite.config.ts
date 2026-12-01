import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, loadEnv } from "vite";

const root = fileURLToPath(new URL("../../", import.meta.url));

export default defineConfig(({ mode, command }) => {
  const env = loadEnv(mode, root, "VITE_");
  const target = env.VITE_DEV_PROXY_TARGET || "http://127.0.0.1:3001";
  const tls = resolve(root, process.env.TLS_DIR || ".skyjo/tls");
  return {
    plugins: [tailwindcss()],
    envDir: root,
    server: {
      ...(command === "serve" && { https: {
        cert: readFileSync(resolve(tls, "cert.pem")), key: readFileSync(resolve(tls, "key.pem")),
      } }),
      port: 5173,
      strictPort: true,
      proxy: {
        "/api": { target, changeOrigin: true, xfwd: true },
        "/socket.io": { target, changeOrigin: true, ws: true },
      },
    },
  };
});
