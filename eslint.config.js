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
            "prettier/prettier": [
                "warn",
                {
                    tabWidth: 4,
                    useTabs: false,
                    printWidth: 100,
                },
            ],
        },
    },
]);
