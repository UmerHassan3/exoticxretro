"use client";

import { useActionState, useEffect, useRef } from "react";
import { toast } from "sonner";

import { createPhoneNumber, type PhoneNumberActionState } from "@/actions/numbers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { PhoneNumber } from "@/db/schema";

export function SingleEntryForm({
  onAdded,
}: {
  onAdded: (row: PhoneNumber) => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const [state, formAction, pending] = useActionState<
    PhoneNumberActionState,
    FormData
  >(createPhoneNumber, undefined);

  useEffect(() => {
    if (state?.success && state.data) {
      toast.success("Number added successfully.");
      formRef.current?.reset();
      onAdded(state.data);
    } else if (state?.error) {
      toast.error(state.error);
    }
    // Only fire when a fresh action result comes in.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="flex flex-col gap-4">
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="number">Number</Label>
        <Input
          id="number"
          name="number"
          type="tel"
          placeholder="+120518788"
          pattern="^\+?[0-9]{6,15}$"
          required
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <Label htmlFor="accessLink">Access Link</Label>
        <Input
          id="accessLink"
          name="accessLink"
          type="url"
          placeholder="https://api.sms8.net/api/record?token=..."
          required
        />
      </div>

      <Button type="submit" disabled={pending} className="mt-2">
        {pending ? "Adding..." : "Add number"}
      </Button>
    </form>
  );
}
