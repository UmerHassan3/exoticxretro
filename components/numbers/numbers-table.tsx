"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import {
  togglePhoneNumberStatus,
  updatePhoneNumberExpiry,
} from "@/actions/numbers";
import { DeleteNumberDialog } from "@/components/numbers/delete-number-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { PhoneNumber } from "@/db/schema";
import { stripCountryCode } from "@/lib/phone-number-search";

function toDateInputValue(date: Date | string | null): string {
  if (!date) return "";
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return "";
  return d.toISOString().slice(0, 10);
}

function NumberCell({ number }: { number: string }) {
  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(stripCountryCode(number));
      toast.success("Number copied!");
    } catch {
      toast.error("Couldn't copy number.");
    }
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      title="Click to copy"
      className="truncate font-medium text-zinc-800 underline decoration-dotted decoration-zinc-300 underline-offset-4 transition-colors hover:text-red-600 dark:text-zinc-200 dark:decoration-zinc-700 dark:hover:text-red-400"
    >
      {number}
    </button>
  );
}

function ExpiryCell({
  row,
  onUpdated,
}: {
  row: PhoneNumber;
  onUpdated: (id: string, expiryDate: Date | null) => void;
}) {
  const [value, setValue] = useState(toDateInputValue(row.expiryDate));
  const [pending, startTransition] = useTransition();

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    const next = event.target.value;
    const previous = value;
    setValue(next);

    startTransition(async () => {
      const result = await updatePhoneNumberExpiry(row.id, next || null);
      if (result.error) {
        toast.error(result.error);
        setValue(previous);
        return;
      }
      onUpdated(row.id, next ? new Date(next) : null);
    });
  }

  return (
    <Input
      type="date"
      value={value}
      onChange={handleChange}
      disabled={pending}
      className="h-8 w-36 text-xs"
    />
  );
}

function StatusButton({
  row,
  onUpdated,
}: {
  row: PhoneNumber;
  onUpdated: (id: string, status: "unlinked" | "linked") => void;
}) {
  const [pending, startTransition] = useTransition();
  const linked = row.status === "linked";

  function handleToggle() {
    const next = linked ? "unlinked" : "linked";
    const previous = row.status;
    onUpdated(row.id, next);

    startTransition(async () => {
      const result = await togglePhoneNumberStatus(row.id, next);
      if (result.error) {
        toast.error(result.error);
        onUpdated(row.id, previous);
      }
    });
  }

  return (
    <Button
      type="button"
      size="sm"
      variant={linked ? "default" : "outline"}
      onClick={handleToggle}
      disabled={pending}
      className="w-fit"
    >
      {linked ? "Linked" : "Unlinked"}
    </Button>
  );
}

export function NumbersTable({
  numbers,
  onUpdated,
  onDeleted,
}: {
  numbers: PhoneNumber[];
  onUpdated: (id: string, patch: Partial<PhoneNumber>) => void;
  onDeleted: (id: string) => void;
}) {
  return (
    <div className="overflow-x-auto rounded-xl border border-zinc-200 dark:border-white/10">
      <table className="w-full min-w-[760px] border-collapse text-sm">
        <thead>
          <tr className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-medium uppercase tracking-wide text-zinc-400 dark:border-white/10 dark:bg-white/3 dark:text-zinc-500">
            <th className="px-5 py-3 text-left font-medium">Number</th>
            <th className="px-5 py-3 text-left font-medium">Access Link</th>
            <th className="px-5 py-3 text-left font-medium">Expiry Date</th>
            <th className="px-5 py-3 text-left font-medium">Status</th>
            <th className="px-5 py-3" />
          </tr>
        </thead>
        <tbody>
          {numbers.map((row) => (
            <tr
              key={row.id}
              className="border-b border-zinc-100 last:border-0 hover:bg-zinc-50 dark:border-white/5 dark:hover:bg-white/3"
            >
              <td className="max-w-[160px] px-5 py-3">
                <NumberCell number={row.number} />
              </td>
              <td className="max-w-[260px] px-5 py-3">
                <a
                  href={row.accessLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  title={row.accessLink}
                  className="block truncate text-red-600 hover:underline dark:text-red-400"
                >
                  {row.accessLink}
                </a>
              </td>
              <td className="px-5 py-3">
                <ExpiryCell
                  row={row}
                  onUpdated={(id, expiryDate) => onUpdated(id, { expiryDate })}
                />
              </td>
              <td className="px-5 py-3">
                <StatusButton
                  row={row}
                  onUpdated={(id, status) => onUpdated(id, { status })}
                />
              </td>
              <td className="px-5 py-3 text-right">
                <DeleteNumberDialog
                  id={row.id}
                  number={row.number}
                  onDeleted={onDeleted}
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
