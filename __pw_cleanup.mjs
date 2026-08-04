import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import { inArray, ne } from "drizzle-orm";
import * as schema from "./db/schema.ts";

const sql = neon(process.env.DATABASE_URL);
const db = drizzle(sql, { schema });
const { phoneNumbers } = schema;

// Keep only the pre-existing manual test row; wipe everything my automated
// script created so re-runs start from a known state.
const testNumbers = ["+120518788", "+120603429", "+120518691", "+12063368"];
const deleted = await db
  .delete(phoneNumbers)
  .where(inArray(phoneNumbers.number, testNumbers))
  .returning();
console.log(`Deleted ${deleted.length} test rows.`);

const remaining = await db.query.phoneNumbers.findMany();
console.log("Remaining rows:", remaining.map((r) => r.number));
