"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";

const contactSchema = z.object({
  name: z.string().min(3, "Nama minimal 3 karakter."),
  email: z.email("Masukkan alamat email yang valid."),
  subject: z.string().min(3, "Subjek minimal 3 karakter."),
  message: z.string().min(10, "Pesan minimal 10 karakter."),
});

type ContactValues = z.infer<typeof contactSchema>;

export function ContactForm() {
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ContactValues>({
    resolver: zodResolver(contactSchema),
    defaultValues: { name: "", email: "", subject: "", message: "" },
  });

  const onSubmit = handleSubmit(() => {
    // Tahap mock: belum terhubung ke backend/layanan email.
    setSubmitted(true);
    reset();
  });

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      {submitted ? (
        <Alert variant="success" title="Pesan Anda tercatat">
          Formulir telah tervalidasi. Pengiriman pesan akan aktif setelah layanan
          backend dihubungkan.
        </Alert>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nama" htmlFor="contact-name" error={errors.name?.message}>
          <Input
            id="contact-name"
            autoComplete="name"
            placeholder="Nama lengkap"
            {...register("name")}
          />
        </Field>
        <Field label="Email" htmlFor="contact-email" error={errors.email?.message}>
          <Input
            id="contact-email"
            type="email"
            autoComplete="email"
            placeholder="nama@email.com"
            {...register("email")}
          />
        </Field>
      </div>

      <Field label="Subjek" htmlFor="contact-subject" error={errors.subject?.message}>
        <Input id="contact-subject" placeholder="Topik yang ingin ditanyakan" {...register("subject")} />
      </Field>

      <Field label="Pesan" htmlFor="contact-message" error={errors.message?.message}>
        <Textarea
          id="contact-message"
          placeholder="Tuliskan pertanyaan atau kebutuhan Anda"
          {...register("message")}
        />
      </Field>

      <Button type="submit" size="lg" className="self-start" disabled={isSubmitting}>
        <Send className="h-4 w-4" />
        Kirim pesan
      </Button>
    </form>
  );
}
