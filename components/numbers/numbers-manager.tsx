"use client";

import { useMemo, useState } from "react";
import { PhoneOff, Search } from "lucide-react";

import { AddNumberDialog } from "@/components/numbers/add-number-dialog";
import { NumbersTable } from "@/components/numbers/numbers-table";
import { PageHeader } from "@/components/layout/page-header";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PhoneNumber } from "@/db/schema";
import {
  matchesFullNumberQuery,
  matchesPartialNumberQuery,
  sanitizeDigitsInput,
} from "@/lib/phone-number-search";
import { cn } from "@/lib/utils";

type StatusFilter = "all" | "linked" | "unlinked";

export function NumbersManager({
  initialNumbers,
}: {
  initialNumbers: PhoneNumber[];
}) {
  const [numbers, setNumbers] = useState(initialNumbers);
  const [fullQuery, setFullQuery] = useState("");
  const [firstTwo, setFirstTwo] = useState("");
  const [lastTwo, setLastTwo] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");

  const hasFilters = Boolean(fullQuery || firstTwo || lastTwo || status !== "all");

  const filtered = useMemo(
    () =>
      numbers.filter(
        (row) =>
          matchesFullNumberQuery(row.number, fullQuery) &&
          matchesPartialNumberQuery(row.number, firstTwo, lastTwo) &&
          (status === "all" || row.status === status)
      ),
    [numbers, fullQuery, firstTwo, lastTwo, status]
  );

  function handleAdded(rows: PhoneNumber[]) {
    setNumbers((prev) => [...rows, ...prev]);
  }

  function handleUpdated(id: string, patch: Partial<PhoneNumber>) {
    setNumbers((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ...patch } : row))
    );
  }

  function handleDeleted(id: string) {
    setNumbers((prev) => prev.filter((row) => row.id !== id));
  }

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title="Number Management"
        description={
          hasFilters
            ? `${filtered.length} of ${numbers.length} number${numbers.length === 1 ? "" : "s"}`
            : `${numbers.length} number${numbers.length === 1 ? "" : "s"} total`
        }
        actions={<AddNumberDialog onAdded={handleAdded} />}
      />

      <div className="flex flex-wrap items-end gap-3">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="full-number-search">Search number</Label>
          <div className="relative">
            <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
            <Input
              id="full-number-search"
              inputMode="numeric"
              value={fullQuery}
              onChange={(event) =>
                setFullQuery(sanitizeDigitsInput(event.target.value))
              }
              placeholder="e.g. 20518788 (without country code)"
              className={cn("w-64 pl-8")}
            />
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="first-two-digits">First 2 digits</Label>
          <Input
            id="first-two-digits"
            inputMode="numeric"
            maxLength={2}
            value={firstTwo}
            onChange={(event) =>
              setFirstTwo(sanitizeDigitsInput(event.target.value).slice(0, 2))
            }
            placeholder="20"
            className="w-24"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="last-two-digits">Last 2 digits</Label>
          <Input
            id="last-two-digits"
            inputMode="numeric"
            maxLength={2}
            value={lastTwo}
            onChange={(event) =>
              setLastTwo(sanitizeDigitsInput(event.target.value).slice(0, 2))
            }
            placeholder="88"
            className="w-24"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="status-filter">Status</Label>
          <Select
            value={status}
            onValueChange={(value) => setStatus(value as StatusFilter)}
          >
            <SelectTrigger id="status-filter" className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Numbers</SelectItem>
              <SelectItem value="linked">Linked</SelectItem>
              <SelectItem value="unlinked">Unlinked</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={PhoneOff}
          title={hasFilters ? "No matching numbers" : "No numbers yet"}
          description={
            hasFilters
              ? "No numbers match the current search and filters."
              : "Add your first number to get started."
          }
        />
      ) : (
        <NumbersTable
          numbers={filtered}
          onUpdated={handleUpdated}
          onDeleted={handleDeleted}
        />
      )}
    </div>
  );
}
