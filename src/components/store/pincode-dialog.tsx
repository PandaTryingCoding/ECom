"use client";

import { useState } from "react";
import { ChevronDown, MapPin } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { savePincode, usePincode } from "@/lib/local-store";

export function isValidPincode(value: string) {
  return /^[1-9][0-9]{5}$/.test(value);
}

export function PincodeDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const pincode = usePincode();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delivery location</DialogTitle>
          <DialogDescription>Enter a pin code to see delivery dates.</DialogDescription>
        </DialogHeader>
        <form
          key={pincode}
          className="flex gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const value = String(new FormData(event.currentTarget).get("pincode") ?? "").trim();
            if (!isValidPincode(value)) {
              toast.error("Enter a valid 6-digit pin code");
              return;
            }
            savePincode(value);
            onOpenChange(false);
          }}
        >
          <input
            name="pincode"
            inputMode="numeric"
            maxLength={6}
            defaultValue={pincode}
            placeholder="Pin code"
            aria-label="Pin code"
            className="h-10 flex-1 rounded-md border px-3 text-sm outline-none focus:border-primary"
          />
          <Button type="submit" className="h-10 px-5">
            Apply
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function DeliveryBar() {
  const pincode = usePincode();
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-2 border-b bg-background px-4 py-2 text-sm lg:hidden"
      >
        <MapPin className="size-4 text-primary" />
        <span className="font-medium text-primary">Deliver to</span>
        <span className="truncate">{pincode || "Select pin code"}</span>
        <ChevronDown className="size-4" />
      </button>
      <PincodeDialog open={open} onOpenChange={setOpen} />
    </>
  );
}
