const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
const prettierPlugin = require("eslint-plugin-prettier");

module.exports = defineConfig([
  expoConfig,
  {
    ignores: ["dist/*", "openapi/*"],

    plugins: {
      prettier: prettierPlugin,
    },

    rules: {
      // Run Prettier as an ESLint rule
      "prettier/prettier": ["warn"],
    },
  },
]);
