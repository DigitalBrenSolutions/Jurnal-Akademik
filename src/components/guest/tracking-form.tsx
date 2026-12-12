"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";

/** Formulir pelacakan pesanan berdasarkan nomor pesanan pelanggan. */
export function TrackingForm() {
  const router = useRouter();
  const [orderNumber, setOrderNumber] = useState("");
  const trimmed = orderNumber.trim();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmed) return;
    router.push(`/lacak/${encodeURIComponent(trimmed)}`);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Field
        label="Nomor pesanan"
        htmlFor="tracking-order-number"
        hint="Nomor pesanan tercantum pada konfirmasi yang dikirim ke email dan WhatsApp Anda."
      >
        <Input
          id="tracking-order-number"
          value={orderNumber}
          onChange={(event) => setOrderNumber(event.target.value)}
          placeholder="ORD-20261211-0003"
          autoComplete="off"
          spellCheck={false}
        />
      </Field>
      <Button type="submit" disabled={!trimmed} className="w-fit">
        <Search className="h-4 w-4" aria-hidden="true" />
        Lacak pesanan
      </Button>
    </form>
  );
}
