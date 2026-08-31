import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import path from "node:path";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const clientEnv = {
    VITE_API_MODE: env.VITE_API_MODE,
    VITE_API_URL: env.VITE_API_URL,
    VITE_DEFAULT_LANGUAGE: env.VITE_DEFAULT_LANGUAGE,
  };

  return {
    plugins: [react()],
    define: {
      __VITE_ENV__: JSON.stringify(clientEnv),
    },
    server: {
      headers: {
        "Content-Security-Policy": `default-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; img-src 'self' data: https: ${env.VITE_MEDIA_ORIGIN}; media-src 'self' ${env.VITE_MEDIA_ORIGIN}; style-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com; font-src 'self' https://cdnjs.cloudflare.com; script-src 'self'; connect-src 'self' https:; object-src 'none'; upgrade-insecure-requests`,
      },
      proxy: {
        "/api": {
          target: env.VITE_API_PROXY_TARGET,
          changeOrigin: true,
        },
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
        "@docs": path.resolve(__dirname, "docs"),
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
