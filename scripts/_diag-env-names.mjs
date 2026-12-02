import dotenv from "dotenv";
dotenv.config({ path: ".env.local" });
const names = Object.keys(process.env).filter((name) => /supabase|vercel|postgres|service|anon/i.test(name));
console.log(names.sort().join("\n") || "none");
