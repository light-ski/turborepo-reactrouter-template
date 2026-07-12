import dotenv from "dotenv";
import type { DrizzleConfig } from "drizzle-orm";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import path from "node:path";
import { Client } from "pg";

import { drizzleConfig } from "../src";

// For development, use ~/apps/react-router/.env so we don't have too many .env files around.
// In production, this won't do anything because that .env file won't exist.
dotenv.config({
  // Use `~/apps/react-router/.env`
  path: path.join(
    __dirname,
    "..", // ~/packages/database
    "..", // ~/packages
    "..", // ~/
    "apps", // ~/apps
    "react-router", // ~/apps/react-router
    ".env", // ~/apps/react-router/.env
  ),
});

// Connect directly to the DB for data migrations
// See https://jpcamara.com/2023/04/12/pgbouncer-is-useful.html
const CONNECTION_STRING = process.env.DIRECT_URL;
const DB_SSL_CERT_BASE64 = process.env.DATABASE_SSL_CERTIFICATE;

export type dbForScripts = ReturnType<
  typeof drizzle<(typeof drizzleConfig)["schema"], InstanceType<typeof Client>>
>;

// We need this wrapper function in order:
// - To use a direct DB connection instead of a pooled one
// - To ensure dotenv.config called in configure-dev-database.ts is run before we
//   initialize db with connectionString, without relying on import sort order.
// - To run `await client.connect()` since we can't do so in the top level
export async function withDb(migrateWithDb: (db: dbForScripts) => Promise<void>) {
  if (!CONNECTION_STRING) {
    throw new Error("Missing DIRECT_URL environment variable");
  }

  const sslObj =
    process.env.NODE_ENV === "production"
      ? // Prevents MITM attacks
        { ca: Buffer.from(DB_SSL_CERT_BASE64 ?? "", "base64").toString() }
      : undefined;
  const client = new Client({ connectionString: CONNECTION_STRING, ssl: sslObj });
  await client.connect();
  try {
    const db = drizzle(client, drizzleConfig);
    await migrateWithDb(db);
  } finally {
    await client.end();
  }
}
