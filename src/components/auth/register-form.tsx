"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, FieldError, Input, Label } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { registerSchema, type RegisterValues } from "@/lib/validation/auth";

export function RegisterForm() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      fullName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
  });

  const onSubmit = handleSubmit(() => {
    // Tahap mock: pendaftaran backend belum dihubungkan.
    setSubmitted(true);
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {submitted ? (
        <Alert variant="success" title="Data akun tervalidasi">
          Pendaftaran akan aktif setelah layanan autentikasi dihubungkan. Setelah aktif,
          tautan verifikasi dikirim ke email Anda.
        </Alert>
      ) : null}

      <Field label="Nama lengkap" htmlFor="register-name" error={errors.fullName?.message}>
        <Input
          id="register-name"
          autoComplete="name"
          placeholder="Nama lengkap"
          {...register("fullName")}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" htmlFor="register-email" error={errors.email?.message}>
          <Input
            id="register-email"
            type="email"
            autoComplete="email"
            placeholder="nama@email.com"
            {...register("email")}
          />
        </Field>
        <Field label="Nomor telepon" htmlFor="register-phone" error={errors.phone?.message}>
          <Input
            id="register-phone"
            type="tel"
            autoComplete="tel"
            placeholder="08123456789"
            {...register("phone")}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Kata sandi" htmlFor="register-password" error={errors.password?.message}>
          <Input
            id="register-password"
            type="password"
            autoComplete="new-password"
            placeholder="Minimal 8 karakter"
            {...register("password")}
          />
        </Field>
        <Field
          label="Konfirmasi kata sandi"
          htmlFor="register-confirm"
          error={errors.confirmPassword?.message}
        >
          <Input
            id="register-confirm"
            type="password"
            autoComplete="new-password"
            placeholder="Ulangi kata sandi"
            {...register("confirmPassword")}
          />
        </Field>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="flex items-start gap-2">
          <input
            id="register-terms"
            type="checkbox"
            className="mt-1 h-4 w-4 rounded border-border text-primary"
            {...register("terms")}
          />
          <Label htmlFor="register-terms" className="font-normal text-muted">
            Saya menyetujui syarat dan ketentuan serta kebijakan privasi yang berlaku.
          </Label>
        </div>
        <FieldError>{errors.terms?.message}</FieldError>
      </div>

      <Button type="submit" size="lg" disabled={isSubmitting}>
        <UserPlus className="h-4 w-4" />
        Daftar
      </Button>
    </form>
  );
}
