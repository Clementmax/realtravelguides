import { readFileSync } from "node:fs";

const text = readFileSync(".env.local", "utf8");
const names = [
  "NEXT_PUBLIC_SUPABASE_URL",
  "NEXT_PUBLIC_SUPABASE_ANON_KEY",
  "SUPABASE_SERVICE_ROLE_KEY",
  "DATABASE_URL",
  "SUPABASE_DB_URL",
  "POSTGRES_URL",
  "DIRECT_URL",
  "SUPABASE_ACCESS_TOKEN",
  "SUPABASE_DB_PASSWORD",
];

const present = new Set();
for (const line of text.split(/\r?\n/)) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith("#")) continue;
  const eq = trimmed.indexOf("=");
  if (eq < 1) continue;
  const name = trimmed.slice(0, eq).trim();
  const value = trimmed.slice(eq + 1).trim().replace(/^['"]|['"]$/g, "");
  if (value) present.add(name);
}

for (const name of names) {
  console.log(`${name}: ${present.has(name) ? "present" : "missing"}`);
}
console.log(`env_var_count ${present.size}`);
console.log(`env_names ${[...present].sort().join(",")}`);
