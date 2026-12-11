"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { resetPasswordSchema, type ResetPasswordValues } from "@/lib/validation/auth";

export function ResetPasswordForm() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = handleSubmit(() => {
    // Tahap mock: pembaruan kata sandi backend belum dihubungkan.
    setSubmitted(true);
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {submitted ? (
        <Alert variant="success" title="Kata sandi tervalidasi">
          Penyimpanan kata sandi baru akan aktif setelah layanan autentikasi dihubungkan.
        </Alert>
      ) : null}

      <Field label="Kata sandi baru" htmlFor="reset-password" error={errors.password?.message}>
        <Input
          id="reset-password"
          type="password"
          autoComplete="new-password"
          placeholder="Minimal 8 karakter"
          {...register("password")}
        />
      </Field>

      <Field
        label="Konfirmasi kata sandi"
        htmlFor="reset-confirm"
        error={errors.confirmPassword?.message}
      >
        <Input
          id="reset-confirm"
          type="password"
          autoComplete="new-password"
          placeholder="Ulangi kata sandi"
          {...register("confirmPassword")}
        />
      </Field>

      <Button type="submit" size="lg" disabled={isSubmitting}>
        <KeyRound className="h-4 w-4" />
        Simpan kata sandi
      </Button>
    </form>
  );
}
