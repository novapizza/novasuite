// Kept apart from vite.config.ts: the Lovable/TanStack Start plugins there
// build the app and are not needed to run unit tests.
import tsConfigPaths from "vite-tsconfig-paths";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [tsConfigPaths()],
  test: {
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
});
