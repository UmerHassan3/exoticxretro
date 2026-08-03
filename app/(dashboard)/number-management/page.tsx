import { desc } from "drizzle-orm";

import { NumbersManager } from "@/components/numbers/numbers-manager";
import { db } from "@/db";
import { phoneNumbers } from "@/db/schema";

export const dynamic = "force-dynamic";

export default async function NumberManagementPage() {
  const rows = await db.query.phoneNumbers.findMany({
    orderBy: desc(phoneNumbers.createdAt),
  });

  return <NumbersManager initialNumbers={rows} />;
}
