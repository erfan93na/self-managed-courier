const { defineConfig } = require("eslint/config");
const expoConfig = require("eslint-config-expo/flat");
const prettierPlugin = require("eslint-plugin-prettier");
const unusedImports = require("eslint-plugin-unused-imports");

module.exports = defineConfig([
    expoConfig,
    {
        ignores: ["dist/*", "openapi/*"],

        plugins: {
            prettier: prettierPlugin,
            "unused-imports": unusedImports,
        },

        rules: {
            "prettier/prettier": [
                "warn",
                {
                    tabWidth: 4,
                    useTabs: false,
                    printWidth: 100,
                    endOfLine: "auto",
                },
            ],

            "unused-imports/no-unused-imports": "error",

            "unused-imports/no-unused-vars": [
                "warn",
                {
                    vars: "all",
                    varsIgnorePattern: "^_",
                    args: "after-used",
                    argsIgnorePattern: "^_",
                },
            ],
        },
    },
]);
