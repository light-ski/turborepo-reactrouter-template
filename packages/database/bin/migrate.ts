import { count } from "drizzle-orm";
import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import { Client } from "pg";

import { dbUsers } from "../src";
import "./configure-database";

// Connect to DB directly when running migrations
// See https://jpcamara.com/2023/04/12/pgbouncer-is-useful.html
const CONNECTION_STRING = process.env.DIRECT_URL;
const DB_SSL_CERT_BASE64 = process.env.DATABASE_SSL_CERTIFICATE;

async function setupClient(
  performMigration: (
    db: NodePgDatabase<Record<string, unknown>> & { $client: Client },
  ) => Promise<void>,
) {
  if (!CONNECTION_STRING) {
    throw new Error("Missing DIRECT_URL environment variable");
  }
  // https://orm.drizzle.team/docs/get-started-postgresql#node-postgres
  const sslObj =
    process.env.NODE_ENV === "production"
      ? // Prevents MITM attacks
        { ca: Buffer.from(DB_SSL_CERT_BASE64 ?? "", "base64").toString() }
      : undefined;
  const client = new Client({ connectionString: CONNECTION_STRING, ssl: sslObj });
  await client.connect();
  try {
    const db = drizzle({ client });
    await performMigration(db);
  } finally {
    await client.end();
  }
}

async function applyMigrations() {
  await setupClient(async (db) => {
    await migrate(db, { migrationsFolder: "drizzle" });
  });
}

async function main() {
  const command = process.argv[2];
  switch (command) {
    case "apply":
      await applyMigrations();
      break;
    default:
      console.log(`Detected command: ${command}`);
      await setupClient(async (db) => {
        const [result] = await db.select({ count: count() }).from(dbUsers);
        console.log(`Successfully loaded client. Num Users: ${result.count}`);
      });
      console.log("If you're in the monorepo root, run one of the following:");
      console.log("  `npm run db:migrate -- -- apply` (if `turbo` is present)");
      console.log(
        "  `npm run db:migrate --workspace=@lightski/database -- apply` (if `turbo` is not present)",
      );
      console.log("If you're in packages/database, run one the following:");
      console.log(`  npm run db:migrate apply`);
      throw new Error("Unknown command.");
  }
}

// Top-level await not supported yet
main()
  .then(() => {
    console.log("Migration script has run; no errors encountered.");
    process.exit(0);
  })
  .catch((err) => {
    console.error(`migrate.ts ${err instanceof Error ? err.stack : err}`);
    process.exit(1);
  });
