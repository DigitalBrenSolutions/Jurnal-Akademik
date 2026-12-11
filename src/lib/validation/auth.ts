import { z } from "zod";

/** PRD 11.2 — Validasi formulir autentikasi pelanggan. */
export const loginSchema = z.object({
  email: z.email("Masukkan alamat email yang valid."),
  password: z.string().min(8, "Kata sandi minimal 8 karakter."),
});

export type LoginValues = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    fullName: z.string().min(3, "Nama lengkap minimal 3 karakter."),
    email: z.email("Masukkan alamat email yang valid."),
    phone: z
      .string()
      .regex(
        /^(\+62|62|0)8[1-9][0-9]{6,11}$/,
        "Masukkan nomor telepon Indonesia yang valid, contoh 08123456789.",
      ),
    password: z.string().min(8, "Kata sandi minimal 8 karakter."),
    confirmPassword: z.string(),
    terms: z.boolean().refine((value) => value, {
      error: "Anda harus menyetujui syarat dan ketentuan.",
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    error: "Konfirmasi kata sandi tidak cocok.",
  });

export type RegisterValues = z.infer<typeof registerSchema>;

export const forgotPasswordSchema = z.object({
  email: z.email("Masukkan alamat email yang valid."),
});

export type ForgotPasswordValues = z.infer<typeof forgotPasswordSchema>;

export const resetPasswordSchema = z
  .object({
    password: z.string().min(8, "Kata sandi minimal 8 karakter."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    error: "Konfirmasi kata sandi tidak cocok.",
  });

export type ResetPasswordValues = z.infer<typeof resetPasswordSchema>;
