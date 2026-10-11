import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

const DEV_CSP =
  "default-src 'self'; " +
  "script-src 'self' 'unsafe-inline' 'unsafe-eval'; " +
  "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; " +
  "font-src 'self' https://cdnjs.cloudflare.com data:; " +
  "img-src 'self' data: https: blob: http://localhost:* http://127.0.0.1:*; " +
  "media-src 'self' blob: http://localhost:* http://127.0.0.1:*; " +
  "connect-src 'self' ws: wss: http: https:; " +
  "frame-ancestors 'none'; " +
  "object-src 'none'";

const STRICT_CSP = (mediaOrigin) => {
  const origins = [mediaOrigin].filter(Boolean);
  const imgSrc = ["'self'", "data:", "https:"];
  const mediaSrc = ["'self'"];
  const connectSrc = ["'self'", "https:", "wss:"];

  for (const origin of origins) {
    if (/^https?:$/.test(origin)) {
      imgSrc.push(origin);
      mediaSrc.push(origin);
      connectSrc.push(origin);
    } else {
      imgSrc.push(origin);
      mediaSrc.push(origin);
    }
  }

  return [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    `img-src ${imgSrc.join(" ")}`,
    `media-src ${mediaSrc.join(" ")}`,
    "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com",
    "font-src 'self' https://cdnjs.cloudflare.com",
    "script-src 'self'",
    `connect-src ${connectSrc.join(" ")}`,
    "object-src 'none'",
    "upgrade-insecure-requests",
  ].join("; ");
};

const PREVIEW_CSP = (mediaOrigin) => {
  const origins = [mediaOrigin].filter(Boolean);
  const imgSrc = ["'self'", "data:", "https:"];
  const mediaSrc = ["'self'"];
  for (const origin of origins) {
    imgSrc.push(origin);
    mediaSrc.push(origin);
  }
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
    `img-src ${imgSrc.join(" ")}`,
    `media-src ${mediaSrc.join(" ")}`,
    "style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com",
    "font-src 'self' https://cdnjs.cloudflare.com",
    "script-src 'self'",
    "connect-src 'self' https: wss:",
    "object-src 'none'",
  ].join("; ");
};

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const clientEnv = {
    VITE_API_MODE: env.VITE_API_MODE,
    VITE_API_URL: env.VITE_API_URL,
    VITE_DEFAULT_LANGUAGE: env.VITE_DEFAULT_LANGUAGE,
    VITE_MOCK_DOMAINS: env.VITE_MOCK_DOMAINS,
  };

  const isDev = mode !== "production";
  const mediaOrigin = env.VITE_MEDIA_ORIGIN || "";

  return {
    plugins: [react()],
    define: {
      __VITE_ENV__: JSON.stringify(clientEnv),
    },
    server: {
      headers: isDev
        ? { "Content-Security-Policy": DEV_CSP }
        : { "Content-Security-Policy": STRICT_CSP(mediaOrigin) },
      proxy: {
        "/api": {
          target: env.VITE_API_PROXY_TARGET,
          changeOrigin: true,
        },
      },
    },
    preview: {
      headers: {
        "Content-Security-Policy": PREVIEW_CSP(mediaOrigin),
      },
    },
    esbuild: {
      loader: "jsx",
      include: /src\/.*\.[jt]sx?$/,
      exclude: [],
    },
    optimizeDeps: {
      esbuildOptions: {
        loader: {
          ".js": "jsx",
        },
      },
    },
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "src"),
        "@collections": path.resolve(__dirname, "collections"),
      },
    },
    build: {
      rollupOptions: {
        output: {
          manualChunks(id) {
            const normalizedId = id.replace(/\\/g, "/");
            if (normalizedId.includes("/node_modules/")) {
              return "vendor";
            }
            if (normalizedId.includes("/src/i18n/")) {
              return "i18n";
            }
            if (
              normalizedId.includes("/src/application/state/") ||
              normalizedId.includes("/src/application/auth/") ||
              normalizedId.includes("/src/application/routeShell/")
            ) {
              return "app-state";
            }
            return null;
          },
        },
      },
    },
  };
});
