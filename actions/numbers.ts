"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

import { db } from "@/db";
import { phoneNumbers, type PhoneNumber } from "@/db/schema";
import { requireAdmin } from "@/lib/auth/session";
import { ActionError } from "@/lib/errors";
import { mutationRateLimit } from "@/lib/ratelimit";
import {
  type BulkImportLineResult,
  NewPhoneNumberSchema,
  parseBulkImportLines,
  TogglePhoneNumberStatusSchema,
  UpdatePhoneNumberExpirySchema,
} from "@/lib/validations/number";

const PAGE_PATH = "/number-management";

async function enforceRateLimit(email: string) {
  const { success } = await mutationRateLimit.limit(email);
  if (!success) throw new ActionError("Too many requests. Please slow down.");
}

export type PhoneNumberActionState =
  | { error?: string; success?: boolean; data?: PhoneNumber }
  | undefined;

export async function createPhoneNumber(
  _prevState: PhoneNumberActionState,
  formData: FormData
): Promise<PhoneNumberActionState> {
  const session = await requireAdmin();

  try {
    await enforceRateLimit(session.user!.email!);

    const parsed = NewPhoneNumberSchema.safeParse({
      number: formData.get("number"),
      accessLink: formData.get("accessLink"),
    });
    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
    }

    const [row] = await db
      .insert(phoneNumbers)
      .values({
        number: parsed.data.number,
        accessLink: parsed.data.accessLink,
      })
      .returning();

    revalidatePath(PAGE_PATH);
    return { success: true, data: row };
  } catch (error) {
    if (error instanceof ActionError) return { error: error.message };
    throw error;
  }
}

export type BulkImportState =
  | {
      error?: string;
      success?: boolean;
      imported?: number;
      failed?: { line: number; raw: string; error: string }[];
      data?: PhoneNumber[];
    }
  | undefined;

export async function bulkImportPhoneNumbers(
  _prevState: BulkImportState,
  formData: FormData
): Promise<BulkImportState> {
  const session = await requireAdmin();

  try {
    await enforceRateLimit(session.user!.email!);

    const text = String(formData.get("bulkText") ?? "");
    const results = parseBulkImportLines(text);

    const valid = results.filter(
      (r): r is Extract<BulkImportLineResult, { ok: true }> => r.ok
    );
    const failed = results
      .filter(
        (r): r is Extract<BulkImportLineResult, { ok: false }> => !r.ok
      )
      .map((r) => ({ line: r.line, raw: r.raw, error: r.error }));

    if (valid.length === 0) {
      return {
        error: "No valid lines found to import.",
        failed,
      };
    }

    const inserted = await db
      .insert(phoneNumbers)
      .values(
        valid.map((v) => ({
          number: v.number,
          accessLink: v.accessLink,
        }))
      )
      .returning();

    revalidatePath(PAGE_PATH);
    return { success: true, imported: inserted.length, failed, data: inserted };
  } catch (error) {
    if (error instanceof ActionError) return { error: error.message };
    throw error;
  }
}

export async function updatePhoneNumberExpiry(
  id: string,
  expiryDate: string | null
): Promise<{ error?: string; success?: boolean }> {
  const session = await requireAdmin();

  try {
    await enforceRateLimit(session.user!.email!);

    const parsed = UpdatePhoneNumberExpirySchema.safeParse({
      id,
      expiryDate: expiryDate ?? undefined,
    });
    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
    }

    let parsedDate: Date | null = null;
    if (parsed.data.expiryDate) {
      parsedDate = new Date(parsed.data.expiryDate);
      if (Number.isNaN(parsedDate.getTime())) {
        return { error: "Enter a valid date." };
      }
    }

    const row = await db.query.phoneNumbers.findFirst({
      where: eq(phoneNumbers.id, parsed.data.id),
    });
    if (!row) return { error: "Number not found." };

    await db
      .update(phoneNumbers)
      .set({ expiryDate: parsedDate, updatedAt: new Date() })
      .where(eq(phoneNumbers.id, parsed.data.id));

    revalidatePath(PAGE_PATH);
    return { success: true };
  } catch (error) {
    if (error instanceof ActionError) return { error: error.message };
    throw error;
  }
}

export async function togglePhoneNumberStatus(
  id: string,
  status: "unlinked" | "linked"
): Promise<{ error?: string; success?: boolean }> {
  const session = await requireAdmin();

  try {
    await enforceRateLimit(session.user!.email!);

    const parsed = TogglePhoneNumberStatusSchema.safeParse({ id, status });
    if (!parsed.success) {
      return { error: parsed.error.issues[0]?.message ?? "Invalid input." };
    }

    const row = await db.query.phoneNumbers.findFirst({
      where: eq(phoneNumbers.id, parsed.data.id),
    });
    if (!row) return { error: "Number not found." };

    await db
      .update(phoneNumbers)
      .set({ status: parsed.data.status, updatedAt: new Date() })
      .where(eq(phoneNumbers.id, parsed.data.id));

    revalidatePath(PAGE_PATH);
    return { success: true };
  } catch (error) {
    if (error instanceof ActionError) return { error: error.message };
    throw error;
  }
}

export async function deletePhoneNumber(
  id: string
): Promise<{ error?: string; success?: boolean }> {
  const session = await requireAdmin();

  try {
    await enforceRateLimit(session.user!.email!);

    const row = await db.query.phoneNumbers.findFirst({
      where: eq(phoneNumbers.id, id),
    });
    if (!row) return { error: "Number not found." };

    await db.delete(phoneNumbers).where(eq(phoneNumbers.id, id));

    revalidatePath(PAGE_PATH);
    return { success: true };
  } catch (error) {
    if (error instanceof ActionError) return { error: error.message };
    throw error;
  }
}
