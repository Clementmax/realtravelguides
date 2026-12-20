import { readFileSync } from "node:fs";

const text = readFileSync(
  "C:\\Users\\carol\\AppData\\Local\\Cursor\\AgentStores\\cursor_agent_stores\\17dbfeb3-7e67-422b-a778-4e259b224abe\\files\\year-end\\paragraphs.txt",
  "utf8"
);
const chars = {
  curlyAp: (text.match(/\u2019/g) || []).length,
  straightAp: (text.match(/'/g) || []).length,
  curlyDqL: (text.match(/\u201C/g) || []).length,
  curlyDqR: (text.match(/\u201D/g) || []).length,
  straightDq: (text.match(/"/g) || []).length,
  en: (text.match(/\u2013/g) || []).length,
  em: (text.match(/\u2014/g) || []).length,
};
console.log(chars);
const sample = text.split("\n").find((line) => line.includes("It's been") || line.includes("It\u2019s been"));
console.log(JSON.stringify(sample));
