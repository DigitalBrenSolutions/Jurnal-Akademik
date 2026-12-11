"use client";

import { useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { Alert } from "@/components/ui/alert";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/input";
import type { CustomerProfile } from "@/types/order";

/**
 * Formulir profil pelanggan (PRD 5.7).
 *
 * Seluruh formulir menjalankan validasi di sisi klien, kemudian melaporkan
 * status apa adanya karena backend akun dan penyimpanan foto belum terhubung
 * (PRD 26 poin 5: dilarang membuat formulir yang hanya bersifat dekoratif).
 */
export function ProfileForms({ profile }: { profile: CustomerProfile }) {
  return (
    <div className="flex flex-col gap-6">
      <ProfilePhotoCard name={profile.fullName} />
      <AccountInfoCard profile={profile} />
      <PasswordCard />
      <NotificationCard profile={profile} />
      <DeleteAccountCard />
    </div>
  );
}

function ProfilePhotoCard({ name }: { name: string }) {
  const [fileName, setFileName] = useState("");
  const [message, setMessage] = useState("");
  const initial = name.trim().charAt(0).toUpperCase();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Foto profil</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-primary text-xl font-semibold text-primary-foreground">
          {initial}
        </span>
        <div className="flex flex-col gap-2">
          <label
            htmlFor="profil-foto"
            className={`${buttonVariants({ variant: "outline", size: "sm" })} w-fit cursor-pointer`}
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            {fileName || "Pilih foto"}
            <input
              id="profil-foto"
              type="file"
              accept="image/png,image/jpeg"
              className="sr-only"
              onChange={(event) => {
                const selected = event.target.files?.[0];
                if (!selected) return;
                setFileName(selected.name);
                setMessage(
                  `Foto "${selected.name}" belum dapat disimpan karena penyimpanan berkas belum terhubung.`,
                );
              }}
            />
          </label>
          <p className="text-xs text-muted">PNG atau JPG · maksimal 2 MB.</p>
        </div>
      </CardContent>
      {message ? (
        <CardContent className="pt-0">
          <Alert variant="warning">{message}</Alert>
        </CardContent>
      ) : null}
    </Card>
  );
}

function AccountInfoCard({ profile }: { profile: CustomerProfile }) {
  const [fullName, setFullName] = useState(profile.fullName);
  const [email, setEmail] = useState(profile.email);
  const [phone, setPhone] = useState(profile.phone);
  const [institution, setInstitution] = useState(profile.institution ?? "");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSubmit = () => {
    if (!fullName.trim() || !email.trim() || !phone.trim()) {
      setError("Nama, email, dan nomor telepon wajib diisi.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Format email tidak valid.");
      return;
    }
    setError("");
    setSaved(true);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Data profil</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nama lengkap" htmlFor="profil-nama">
            <Input
              id="profil-nama"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
            />
          </Field>
          <Field label="Nomor telepon" htmlFor="profil-telepon">
            <Input
              id="profil-telepon"
              type="tel"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </Field>
          <Field label="Email" htmlFor="profil-email">
            <Input
              id="profil-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
            />
          </Field>
          <Field label="Institusi" htmlFor="profil-institusi">
            <Input
              id="profil-institusi"
              value={institution}
              onChange={(event) => setInstitution(event.target.value)}
              placeholder="Nama kampus atau institusi"
            />
          </Field>
        </div>

        {error ? <p className="text-xs text-danger">{error}</p> : null}
        {saved ? (
          <Alert variant="warning" title="Perubahan belum tersimpan">
            Data profil tidak dapat disimpan karena backend akun belum terhubung.
            Setelah autentikasi dan database tersedia, perubahan akan tersimpan
            pada akun Anda.
          </Alert>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            className={`${buttonVariants()} w-fit`}
          >
            Simpan perubahan
          </button>
        )}
      </CardContent>
    </Card>
  );
}

function PasswordCard() {
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  const handleSubmit = () => {
    if (!current || !next || !confirm) {
      setError("Seluruh kolom kata sandi wajib diisi.");
      return;
    }
    if (next.length < 8) {
      setError("Kata sandi baru minimal 8 karakter.");
      return;
    }
    if (next !== confirm) {
      setError("Konfirmasi kata sandi tidak cocok.");
      return;
    }
    setError("");
    setSaved(true);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ubah kata sandi</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Kata sandi saat ini" htmlFor="profil-sandi-lama">
            <Input
              id="profil-sandi-lama"
              type="password"
              value={current}
              onChange={(event) => setCurrent(event.target.value)}
              autoComplete="current-password"
            />
          </Field>
          <Field label="Kata sandi baru" htmlFor="profil-sandi-baru">
            <Input
              id="profil-sandi-baru"
              type="password"
              value={next}
              onChange={(event) => setNext(event.target.value)}
              autoComplete="new-password"
            />
          </Field>
          <Field label="Konfirmasi kata sandi" htmlFor="profil-sandi-konfirmasi">
            <Input
              id="profil-sandi-konfirmasi"
              type="password"
              value={confirm}
              onChange={(event) => setConfirm(event.target.value)}
              autoComplete="new-password"
            />
          </Field>
        </div>

        {error ? <p className="text-xs text-danger">{error}</p> : null}
        {saved ? (
          <Alert variant="warning" title="Kata sandi belum diubah">
            Perubahan kata sandi tidak dapat diproses karena layanan autentikasi
            belum terhubung.
          </Alert>
        ) : (
          <button
            type="button"
            onClick={handleSubmit}
            className={`${buttonVariants()} w-fit`}
          >
            Ubah kata sandi
          </button>
        )}
      </CardContent>
    </Card>
  );
}

function NotificationCard({ profile }: { profile: CustomerProfile }) {
  const [email, setEmail] = useState(profile.notifyEmail);
  const [whatsapp, setWhatsapp] = useState(profile.notifyWhatsapp);
  const [saved, setSaved] = useState(false);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Preferensi notifikasi</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={email}
            onChange={(event) => {
              setEmail(event.target.checked);
              setSaved(false);
            }}
            className="mt-0.5 h-4 w-4 rounded border-border"
          />
          <span className="flex flex-col">
            <span className="font-medium text-foreground">Notifikasi email</span>
            <span className="text-muted">
              Terima pemberitahuan status pesanan dan pembayaran melalui email.
            </span>
          </span>
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            checked={whatsapp}
            onChange={(event) => {
              setWhatsapp(event.target.checked);
              setSaved(false);
            }}
            className="mt-0.5 h-4 w-4 rounded border-border"
          />
          <span className="flex flex-col">
            <span className="font-medium text-foreground">Notifikasi WhatsApp</span>
            <span className="text-muted">
              Terima pemberitahuan penting melalui WhatsApp.
            </span>
          </span>
        </label>

        {saved ? (
          <Alert variant="warning" title="Preferensi belum tersimpan">
            Preferensi notifikasi tidak dapat disimpan karena backend akun belum
            terhubung.
          </Alert>
        ) : (
          <button
            type="button"
            onClick={() => setSaved(true)}
            className={`${buttonVariants()} w-fit`}
          >
            Simpan preferensi
          </button>
        )}
      </CardContent>
    </Card>
  );
}

function DeleteAccountCard() {
  const [requested, setRequested] = useState(false);

  return (
    <Card className="border-danger/30">
      <CardHeader>
        <CardTitle className="text-danger">Permintaan penghapusan akun</CardTitle>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <p className="text-sm text-muted">
          Penghapusan akun bersifat permanen dan menghapus data pribadi Anda.
          Data transaksi tertentu tetap disimpan sesuai kewajiban hukum dan
          kebijakan privasi.
        </p>
        {requested ? (
          <Alert variant="warning" title="Permintaan belum dapat diproses">
            Permintaan penghapusan akun tidak dapat diproses karena backend akun
            belum terhubung. Hubungi tim dukungan untuk penghapusan manual.
          </Alert>
        ) : (
          <button
            type="button"
            onClick={() => {
              if (
                window.confirm(
                  "Ajukan permintaan penghapusan akun? Tindakan ini tidak dapat dibatalkan.",
                )
              ) {
                setRequested(true);
              }
            }}
            className={`${buttonVariants({ variant: "danger" })} w-fit`}
          >
            <Trash2 className="h-4 w-4" aria-hidden="true" />
            Ajukan penghapusan akun
          </button>
        )}
      </CardContent>
    </Card>
  );
}
