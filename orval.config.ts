import { defineConfig } from "orval";

export default defineConfig({
  moneyMinder: {
    input: {
      target: "https://raw.githubusercontent.com/callmerosendo/money-minder-api/main/openapi.json",
    },
    output: {
      indexFiles: false,
      clean: true,
      mode: "tags-split",
      target: "./src/app/api/generated/endpoints.ts",
      schemas: "./src/app/api/generated/models",
      client: "angular",
      override: {
        angular: {
          retrievalClient: "httpResource",
        },
      },
    },
  },
});
