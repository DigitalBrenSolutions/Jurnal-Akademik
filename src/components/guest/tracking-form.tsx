"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";

/** Formulir pembuka tautan aman berdasarkan token yang dikirim ke pelanggan. */
export function TrackingForm() {
  const router = useRouter();
  const [token, setToken] = useState("");
  const trimmed = token.trim();

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!trimmed) return;
    router.push(`/lacak/${encodeURIComponent(trimmed)}`);
  };

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      <Field
        label="Token tautan aman"
        htmlFor="tracking-token"
        hint="Token dikirim ke email dan WhatsApp Anda saat pesanan dibuat."
      >
        <Input
          id="tracking-token"
          value={token}
          onChange={(event) => setToken(event.target.value)}
          placeholder="TRK-XXXX-XXXX"
          autoComplete="off"
          spellCheck={false}
        />
      </Field>
      <Button type="submit" disabled={!trimmed} className="w-fit">
        <Search className="h-4 w-4" aria-hidden="true" />
        Buka pesanan
      </Button>
    </form>
  );
}
