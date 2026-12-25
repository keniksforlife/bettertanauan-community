import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";
export default defineConfig({
  resolve: {
    alias: [
      { find: /^react\/jsx-runtime$/, replacement: "preact/jsx-runtime" },
      { find: /^react$/, replacement: "preact/compat" },
      {
        find: /^\.\.\/createLucideIcon\.js$/,
        replacement: fileURLToPath(new URL("./src/icon.ts", import.meta.url)),
      },
    ],
  },
});
