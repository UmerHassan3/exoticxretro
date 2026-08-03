import { z } from "zod";

export const NUMBER_REGEX = /^\+?[0-9]{6,15}$/;

export const NewPhoneNumberSchema = z.object({
  number: z
    .string()
    .trim()
    .regex(NUMBER_REGEX, { message: "Enter a valid number." }),
  accessLink: z
    .string()
    .trim()
    .url({ message: "Enter a valid access link." }),
});

export type NewPhoneNumberInput = z.infer<typeof NewPhoneNumberSchema>;

export const BULK_LINE_SEPARATOR = "----";

export const UpdatePhoneNumberExpirySchema = z.object({
  id: z.string().uuid(),
  expiryDate: z
    .string()
    .trim()
    .optional()
    .or(z.literal("").transform(() => undefined)),
});

export type UpdatePhoneNumberExpiryInput = z.infer<
  typeof UpdatePhoneNumberExpirySchema
>;

export const TogglePhoneNumberStatusSchema = z.object({
  id: z.string().uuid(),
  status: z.enum(["unlinked", "linked"]),
});

export type TogglePhoneNumberStatusInput = z.infer<
  typeof TogglePhoneNumberStatusSchema
>;

export type BulkImportLineResult =
  | { line: number; ok: true; number: string; accessLink: string }
  | { line: number; ok: false; raw: string; error: string };

export function parseBulkImportLines(text: string): BulkImportLineResult[] {
  const lines = text.split(/\r?\n/);
  const results: BulkImportLineResult[] = [];

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) return;

    const separatorIndex = line.indexOf(BULK_LINE_SEPARATOR);
    if (separatorIndex === -1) {
      results.push({
        line: index + 1,
        ok: false,
        raw: line,
        error: `Missing "${BULK_LINE_SEPARATOR}" separator.`,
      });
      return;
    }

    const number = line.slice(0, separatorIndex).trim();
    const accessLink = line
      .slice(separatorIndex + BULK_LINE_SEPARATOR.length)
      .trim();

    const parsed = NewPhoneNumberSchema.safeParse({ number, accessLink });
    if (!parsed.success) {
      results.push({
        line: index + 1,
        ok: false,
        raw: line,
        error: parsed.error.issues[0]?.message ?? "Invalid line.",
      });
      return;
    }

    results.push({
      line: index + 1,
      ok: true,
      number: parsed.data.number,
      accessLink: parsed.data.accessLink,
    });
  });

  return results;
}
