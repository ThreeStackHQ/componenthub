import { migrate } from "drizzle-orm/postgres-js/migrator";
import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is required");
}

async function main(): Promise<void> {
  console.log("Running migrations...");

  const migrationClient = postgres(connectionString!, { max: 1 });
  const db = drizzle(migrationClient, { schema });

  await migrate(db, { migrationsFolder: "./drizzle" });

  await migrationClient.end();
  console.log("Migrations complete!");
}

main().catch((err: unknown) => {
  console.error("Migration failed:", err);
  process.exit(1);
});
