import dotenv from "dotenv";
import type { Config } from "drizzle-kit";
import path from "node:path";

// For development, use ~/apps/react-router/.env so we don't have too many .env files around.
// In production, this won't do anything because that .env file won't exist.
dotenv.config({
  // Use `~/apps/react-router/.env`
  path: path.join(
    __dirname,
    "..", // ~/packages
    "..", // ~/
    "apps", // ~/apps
    "react-router", // ~/apps/react-router
    ".env", // ~/apps/react-router/.env
  ),
});
const connectionString = process.env.DIRECT_URL as string;

// Not sure if this check should be here
const IS_PROD = process.env.NODE_ENV === "production";
if (IS_PROD) {
  console.error("This script should not be run in production! Exiting...");
  process.exit(1);
}

export default {
  dialect: "postgresql",
  schema: "./src/schema/*.ts",
  out: "./drizzle",
  dbCredentials: {
    url: connectionString,
  },
} satisfies Config;
