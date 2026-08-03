"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";

import { bulkImportPhoneNumbers, type BulkImportState } from "@/actions/numbers";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import type { PhoneNumber } from "@/db/schema";
import { BULK_LINE_SEPARATOR } from "@/lib/validations/number";

export function BulkAddForm({
  onAdded,
}: {
  onAdded: (rows: PhoneNumber[], hadFailures: boolean) => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState<BulkImportState, FormData>(
    bulkImportPhoneNumbers,
    undefined
  );

  useEffect(() => {
    if (state?.success && state.data) {
      toast.success(
        `${state.imported} number${state.imported === 1 ? "" : "s"} imported successfully.`
      );
      formRef.current?.reset();
      onAdded(state.data, (state.failed?.length ?? 0) > 0);
    } else if (state?.error) {
      toast.error(state.error);
    }
    // Only fire when a fresh action result comes in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="bulkText">Paste numbers</Label>
        <Textarea
          id="bulkText"
          name="bulkText"
          rows={8}
          placeholder={`+120518788${BULK_LINE_SEPARATOR}https://api.sms8.net/api/record?token=...\n+120603429${BULK_LINE_SEPARATOR}https://api.sms8.net/api/record?token=...`}
          className="font-mono text-xs"
        />
        <p className="text-xs text-zinc-500 dark:text-zinc-400">
          One record per line: number{BULK_LINE_SEPARATOR}access link. Empty
          lines are ignored.
        </p>
      </div>

      {state?.failed && state.failed.length > 0 ? (
        <div className="flex flex-col gap-1 rounded-md border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-500/25 dark:bg-amber-500/10 dark:text-amber-400">
          <span className="font-medium">
            {state.failed.length} line{state.failed.length === 1 ? "" : "s"}{" "}
            skipped:
          </span>
          <ul className="list-inside list-disc">
            {state.failed.map((f) => (
              <li key={f.line}>
                Line {f.line}: {f.error}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      <Button type="submit" disabled={pending} className="mt-2">
        {pending ? "Importing..." : "Import numbers"}
      </Button>
    </form>
  );
}
