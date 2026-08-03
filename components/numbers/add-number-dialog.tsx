"use client";

import { useState } from "react";
import { Plus } from "lucide-react";

import { BulkAddForm } from "@/components/numbers/bulk-add-form";
import { SingleEntryForm } from "@/components/numbers/single-entry-form";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { PhoneNumber } from "@/db/schema";
import { cn } from "@/lib/utils";

type Mode = "single" | "bulk";

export function AddNumberDialog({
  onAdded,
}: {
  onAdded: (rows: PhoneNumber[]) => void;
}) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("single");

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <Plus />
          Add Numbers
        </Button>
      </DialogTrigger>
      <DialogContent open={open}>
        <DialogHeader>
          <DialogTitle>Add numbers</DialogTitle>
        </DialogHeader>

        <div className="flex gap-1 rounded-lg bg-zinc-100 p-1 dark:bg-zinc-900/60">
          <button
            type="button"
            onClick={() => setMode("single")}
            className={cn(
              "flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              mode === "single"
                ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-50"
                : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            )}
          >
            Single Entry
          </button>
          <button
            type="button"
            onClick={() => setMode("bulk")}
            className={cn(
              "flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors",
              mode === "bulk"
                ? "bg-white text-zinc-900 shadow-sm dark:bg-zinc-800 dark:text-zinc-50"
                : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            )}
          >
            Bulk Add
          </button>
        </div>

        {mode === "single" ? (
          <SingleEntryForm
            onAdded={(row) => {
              onAdded([row]);
              setOpen(false);
            }}
          />
        ) : (
          <BulkAddForm
            onAdded={(rows, hadFailures) => {
              onAdded(rows);
              if (!hadFailures) setOpen(false);
            }}
          />
        )}
      </DialogContent>
    </Dialog>
  );
}
