import postgres from "postgres";
import { drizzle } from "drizzle-orm/postgres-js";
import { categories } from "./schema";
import * as schema from "./schema";

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is required");
}

const SEED_CATEGORIES = [
  {
    name: "React Hooks",
    slug: "react-hooks",
    description: "Custom React hooks for common UI patterns",
    icon: "⚓",
    color: "#61DAFB",
  },
  {
    name: "Form Components",
    slug: "form-components",
    description: "Input fields, validation, and form layouts",
    icon: "📝",
    color: "#7c3aed",
  },
  {
    name: "Data Display",
    slug: "data-display",
    description: "Tables, cards, lists, and data visualization",
    icon: "📊",
    color: "#2563eb",
  },
  {
    name: "Navigation",
    slug: "navigation",
    description: "Navbars, sidebars, breadcrumbs, and tabs",
    icon: "🧭",
    color: "#16a34a",
  },
  {
    name: "Layout",
    slug: "layout",
    description: "Grid systems, containers, and spacing utilities",
    icon: "🏗️",
    color: "#ea580c",
  },
  {
    name: "Auth Components",
    slug: "auth-components",
    description: "Login, signup, and OAuth button components",
    icon: "🔐",
    color: "#dc2626",
  },
  {
    name: "Payment UI",
    slug: "payment-ui",
    description: "Checkout flows, pricing tables, and billing UI",
    icon: "💳",
    color: "#0891b2",
  },
  {
    name: "Dashboard Widgets",
    slug: "dashboard-widgets",
    description: "Stats cards, KPI panels, and dashboard layouts",
    icon: "📈",
    color: "#9333ea",
  },
  {
    name: "Animation",
    slug: "animation",
    description: "Framer Motion, CSS animations, and transitions",
    icon: "✨",
    color: "#f59e0b",
  },
  {
    name: "Utilities",
    slug: "utilities",
    description: "Modals, toasts, tooltips, and helper components",
    icon: "🛠️",
    color: "#6b7280",
  },
];

async function main(): Promise<void> {
  console.log("Seeding database...");

  const client = postgres(connectionString!, { max: 1 });
  const db = drizzle(client, { schema });

  for (const category of SEED_CATEGORIES) {
    await db
      .insert(categories)
      .values(category)
      .onConflictDoNothing({ target: categories.slug });
    console.log(`  ✓ ${category.name}`);
  }

  await client.end();
  console.log("Seeding complete!");
}

main().catch((err: unknown) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
