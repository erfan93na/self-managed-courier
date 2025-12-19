const { execSync } = require("child_process");
const dotenv = require("dotenv");

dotenv.config();

process.env.NODE_TLS_REJECT_UNAUTHORIZED = "0";

const API_BASE_URL = `${process.env.EXPO_PUBLIC_BASE_URL}/api`;
const OPENAPI_URL = `${API_BASE_URL}/openapi.json`;
const OUTPUT_DIR = "./openapi";

function generateClient() {
    console.log("⚡ Generating TypeScript client from OpenAPI spec...");
    execSync(
        `npx @hey-api/openapi-ts -i ${OPENAPI_URL} -o ${OUTPUT_DIR} --client @hey-api/client-axios`,
        {
            stdio: "inherit",
        },
    );

    console.log("✅ Done!");
}

generateClient();
