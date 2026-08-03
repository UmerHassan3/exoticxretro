"use client";

import { useMemo, useState } from "react";
import { PhoneOff, Search } from "lucide-react";

import { AddNumberDialog } from "@/components/numbers/add-number-dialog";
import { NumbersTable } from "@/components/numbers/numbers-table";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import type { PhoneNumber } from "@/db/schema";
import { matchesNumberQuery } from "@/lib/phone-number-search";
import { cn } from "@/lib/utils";

export function NumbersManager({
  initialNumbers,
}: {
  initialNumbers: PhoneNumber[];
}) {
  const [numbers, setNumbers] = useState(initialNumbers);
  const [query, setQuery] = useState("");

  const filtered = useMemo(
    () => numbers.filter((row) => matchesNumberQuery(row.number, query)),
    [numbers, query]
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
          query
            ? `${filtered.length} of ${numbers.length} number${numbers.length === 1 ? "" : "s"}`
            : `${numbers.length} number${numbers.length === 1 ? "" : "s"} total`
        }
        actions={
          <>
            <div className={cn("relative")}>
              <Search className="pointer-events-none absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-zinc-400" />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search e.g. +120518788 or +1...88"
                className="w-64 pl-8"
              />
            </div>
            <AddNumberDialog onAdded={handleAdded} />
          </>
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={PhoneOff}
          title={query ? "No matching numbers" : "No numbers yet"}
          description={
            query
              ? `No numbers found for "${query}".`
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
