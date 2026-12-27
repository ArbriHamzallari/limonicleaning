import { defineConfig } from "vitest/config";
import { fileURLToPath } from "node:url";

export default defineConfig({
  resolve: { alias: { "@": fileURLToPath(new URL("./", import.meta.url)) } },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
    // The integration tests share one database and empty its tables, so they run one file at a time.
    fileParallelism: !process.env.TEST_DATABASE_URL,
  },
});
