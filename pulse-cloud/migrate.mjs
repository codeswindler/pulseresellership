import { readFile } from "node:fs/promises";
import { connectDatabase } from "./database.mjs";

const database = connectDatabase();
try {
  await database.query(await readFile(new URL("./schema.sql", import.meta.url), "utf8"));
  console.log("Lead schema is ready.");
} finally {
  await database.end();
}
