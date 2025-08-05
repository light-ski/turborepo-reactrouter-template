import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";

// Add new tables in four places:
// 1. `import * as ...` below
// 2. `schema` in `drizzleConfig`
// 3. `src/schema/index.ts`
// 4. 2 spots in `load-tsx-repl.ts`
import { postgresConnectionString, postgresSslObj } from "../databases";
import * as Users from "../schema/users";

const pool = new Pool({
  connectionString: postgresConnectionString,
  ssl: postgresSslObj,
});
export const drizzleConfig = {
  schema: {
    // Don't forget to add schemas to load-tsx-repl.ts
    ...Users,
    // Don't forget to add schemas to load-tsx-repl.ts
  },
};

export const db = drizzle(pool, drizzleConfig);
