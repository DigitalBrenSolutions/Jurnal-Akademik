"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/input";
import { siteConfig } from "@/lib/site";
import { cn } from "@/lib/utils";

const settingsSections = [
  { key: "umum", label: "Umum" },
  { key: "branding", label: "Branding" },
  { key: "beranda", label: "Beranda" },
  { key: "kontak", label: "Kontak" },
  { key: "pembayaran", label: "Pembayaran" },
  { key: "notifikasi", label: "Notifikasi" },
  { key: "seo", label: "SEO" },
  { key: "legal", label: "Legal" },
  { key: "keamanan", label: "Keamanan" },
  { key: "penyimpanan", label: "Penyimpanan" },
] as const;

type SettingsSectionKey = (typeof settingsSections)[number]["key"];

function SettingsSection({
  title,
  description,
  sectionLabel,
  canUpdate,
  children,
}: {
  title: string;
  description?: string;
  sectionLabel: string;
  canUpdate: boolean;
  children: React.ReactNode;
}) {
  const [saved, setSaved] = useState(false);

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaved(true);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description ? <CardDescription>{description}</CardDescription> : null}
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        {saved ? (
          <Alert variant="info" title="Belum tersimpan">
            Pengaturan {sectionLabel} telah divalidasi, namun belum tersimpan
            karena backend belum terhubung.
          </Alert>
        ) : null}
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="grid gap-4 sm:grid-cols-2">{children}</div>
          {canUpdate ? (
            <div>
              <Button type="submit">Simpan pengaturan</Button>
            </div>
          ) : (
            <p className="text-sm text-muted">
              Role Anda hanya dapat melihat pengaturan.
            </p>
          )}
        </form>
      </CardContent>
    </Card>
  );
}

function ToggleField({
  id,
  label,
  defaultChecked = false,
  disabled,
}: {
  id: string;
  label: string;
  defaultChecked?: boolean;
  disabled: boolean;
}) {
  return (
    <label
      htmlFor={id}
      className="flex items-center gap-2 text-sm text-foreground sm:col-span-2"
    >
      <input
        id={id}
        type="checkbox"
        defaultChecked={defaultChecked}
        disabled={disabled}
        className="h-4 w-4 rounded border-border"
      />
      {label}
    </label>
  );
}

export function AdminSettingsForms({ canUpdate }: { canUpdate: boolean }) {
  const [active, setActive] = useState<SettingsSectionKey>("umum");
  const locked = !canUpdate;

  const renderSection = (key: SettingsSectionKey) => {
    switch (key) {
      case "umum":
        return (
          <SettingsSection
            title="Umum"
            description="Identitas dasar platform."
            sectionLabel="umum"
            canUpdate={canUpdate}
          >
            <Field label="Nama brand" htmlFor="umum-nama-brand">
              <Input
                id="umum-nama-brand"
                defaultValue={siteConfig.name}
                disabled={locked}
              />
            </Field>
            <Field label="Nama legal" htmlFor="umum-nama-legal">
              <Input
                id="umum-nama-legal"
                defaultValue={siteConfig.legalName}
                disabled={locked}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Tagline" htmlFor="umum-tagline">
                <Input
                  id="umum-tagline"
                  defaultValue={siteConfig.tagline}
                  disabled={locked}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Deskripsi" htmlFor="umum-deskripsi">
                <Textarea
                  id="umum-deskripsi"
                  defaultValue={siteConfig.description}
                  disabled={locked}
                />
              </Field>
            </div>
          </SettingsSection>
        );
      case "branding":
        return (
          <SettingsSection
            title="Branding"
            description="Warna dan aset visual platform."
            sectionLabel="branding"
            canUpdate={canUpdate}
          >
            <Field
              label="Warna utama"
              htmlFor="branding-warna-utama"
              hint="Format heksadesimal, contoh #2563EB."
            >
              <Input
                id="branding-warna-utama"
                defaultValue="#2563EB"
                disabled={locked}
              />
            </Field>
            <Field
              label="Warna sekunder"
              htmlFor="branding-warna-sekunder"
              hint="Format heksadesimal, contoh #0EA5E9."
            >
              <Input
                id="branding-warna-sekunder"
                defaultValue="#0EA5E9"
                disabled={locked}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="URL logo" htmlFor="branding-logo">
                <Input
                  id="branding-logo"
                  defaultValue={`${siteConfig.url}/logo.svg`}
                  disabled={locked}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="URL favicon" htmlFor="branding-favicon">
                <Input
                  id="branding-favicon"
                  defaultValue={`${siteConfig.url}/favicon.ico`}
                  disabled={locked}
                />
              </Field>
            </div>
          </SettingsSection>
        );
      case "beranda":
        return (
          <SettingsSection
            title="Beranda"
            description="Konten bagian hero halaman depan."
            sectionLabel="beranda"
            canUpdate={canUpdate}
          >
            <div className="sm:col-span-2">
              <Field label="Judul hero" htmlFor="beranda-judul">
                <Input
                  id="beranda-judul"
                  defaultValue={siteConfig.tagline}
                  disabled={locked}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Subjudul hero" htmlFor="beranda-subjudul">
                <Textarea
                  id="beranda-subjudul"
                  defaultValue={siteConfig.description}
                  disabled={locked}
                />
              </Field>
            </div>
            <Field label="Teks tombol CTA" htmlFor="beranda-cta">
              <Input
                id="beranda-cta"
                defaultValue="Pesan Sekarang"
                disabled={locked}
              />
            </Field>
            <Field label="Jumlah layanan unggulan" htmlFor="beranda-unggulan">
              <Input
                id="beranda-unggulan"
                type="number"
                defaultValue={3}
                disabled={locked}
              />
            </Field>
          </SettingsSection>
        );
      case "kontak":
        return (
          <SettingsSection
            title="Kontak"
            description="Informasi kontak yang tampil di website."
            sectionLabel="kontak"
            canUpdate={canUpdate}
          >
            <Field label="Email" htmlFor="kontak-email">
              <Input
                id="kontak-email"
                type="email"
                defaultValue={siteConfig.contact.email}
                disabled={locked}
              />
            </Field>
            <Field label="WhatsApp" htmlFor="kontak-whatsapp">
              <Input
                id="kontak-whatsapp"
                defaultValue={siteConfig.contact.whatsapp}
                disabled={locked}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Alamat" htmlFor="kontak-alamat">
                <Input
                  id="kontak-alamat"
                  defaultValue={siteConfig.contact.address}
                  disabled={locked}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Jam operasional" htmlFor="kontak-jam">
                <Input
                  id="kontak-jam"
                  defaultValue={siteConfig.contact.hours}
                  disabled={locked}
                />
              </Field>
            </div>
          </SettingsSection>
        );
      case "pembayaran":
        return (
          <SettingsSection
            title="Pembayaran"
            description="Rekening penerima dan penyedia pembayaran."
            sectionLabel="pembayaran"
            canUpdate={canUpdate}
          >
            <Field label="Nama bank" htmlFor="pembayaran-bank">
              <Input
                id="pembayaran-bank"
                defaultValue="Bank Contoh"
                disabled={locked}
              />
            </Field>
            <Field label="Nomor rekening" htmlFor="pembayaran-nomor">
              <Input
                id="pembayaran-nomor"
                defaultValue="1234567890"
                disabled={locked}
              />
            </Field>
            <Field label="Nama pemilik rekening" htmlFor="pembayaran-pemilik">
              <Input
                id="pembayaran-pemilik"
                defaultValue={siteConfig.legalName}
                disabled={locked}
              />
            </Field>
            <Field label="Penyedia QRIS" htmlFor="pembayaran-qris">
              <Input
                id="pembayaran-qris"
                defaultValue="QRIS Gateway"
                disabled={locked}
              />
            </Field>
          </SettingsSection>
        );
      case "notifikasi":
        return (
          <SettingsSection
            title="Notifikasi"
            description="Saluran notifikasi yang dikirim ke pengguna."
            sectionLabel="notifikasi"
            canUpdate={canUpdate}
          >
            <ToggleField
              id="notifikasi-email-pesanan"
              label="Kirim email saat pesanan baru masuk"
              defaultChecked
              disabled={locked}
            />
            <ToggleField
              id="notifikasi-wa-pesanan"
              label="Kirim WhatsApp saat pesanan baru masuk"
              defaultChecked={false}
              disabled={locked}
            />
            <ToggleField
              id="notifikasi-email-pembayaran"
              label="Kirim email saat pembayaran terverifikasi"
              defaultChecked
              disabled={locked}
            />
            <ToggleField
              id="notifikasi-wa-pembayaran"
              label="Kirim WhatsApp saat pembayaran terverifikasi"
              defaultChecked={false}
              disabled={locked}
            />
          </SettingsSection>
        );
      case "seo":
        return (
          <SettingsSection
            title="SEO"
            description="Metadata untuk mesin pencari."
            sectionLabel="SEO"
            canUpdate={canUpdate}
          >
            <div className="sm:col-span-2">
              <Field label="Meta title" htmlFor="seo-title">
                <Input
                  id="seo-title"
                  defaultValue={siteConfig.name}
                  disabled={locked}
                />
              </Field>
            </div>
            <div className="sm:col-span-2">
              <Field label="Meta description" htmlFor="seo-deskripsi">
                <Textarea
                  id="seo-deskripsi"
                  defaultValue={siteConfig.description}
                  disabled={locked}
                />
              </Field>
            </div>
            <Field label="Keyword" htmlFor="seo-keyword">
              <Input
                id="seo-keyword"
                defaultValue="similarity, ai detection, parafrase"
                disabled={locked}
              />
            </Field>
            <Field label="URL kanonik" htmlFor="seo-kanonik">
              <Input
                id="seo-kanonik"
                defaultValue={siteConfig.url}
                disabled={locked}
              />
            </Field>
          </SettingsSection>
        );
      case "legal":
        return (
          <SettingsSection
            title="Legal"
            description="Tautan dokumen legal platform."
            sectionLabel="legal"
            canUpdate={canUpdate}
          >
            <Field label="Kebijakan Privasi" htmlFor="legal-privasi">
              <Input
                id="legal-privasi"
                defaultValue="/kebijakan-privasi"
                disabled={locked}
              />
            </Field>
            <Field label="Syarat & Ketentuan" htmlFor="legal-syarat">
              <Input
                id="legal-syarat"
                defaultValue="/syarat-ketentuan"
                disabled={locked}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field label="Kebijakan Refund" htmlFor="legal-refund">
                <Input
                  id="legal-refund"
                  defaultValue="/kebijakan-refund"
                  disabled={locked}
                />
              </Field>
            </div>
          </SettingsSection>
        );
      case "keamanan":
        return (
          <SettingsSection
            title="Keamanan"
            description="Kebijakan keamanan akun dan sesi."
            sectionLabel="keamanan"
            canUpdate={canUpdate}
          >
            <Field label="Panjang minimal password" htmlFor="keamanan-password">
              <Input
                id="keamanan-password"
                type="number"
                defaultValue={8}
                disabled={locked}
              />
            </Field>
            <Field
              label="Durasi sesi (menit)"
              htmlFor="keamanan-sesi"
              hint="Sesi berakhir otomatis setelah tidak aktif."
            >
              <Input
                id="keamanan-sesi"
                type="number"
                defaultValue={60}
                disabled={locked}
              />
            </Field>
            <ToggleField
              id="keamanan-2fa"
              label="Wajibkan verifikasi dua langkah untuk staf"
              defaultChecked={false}
              disabled={locked}
            />
          </SettingsSection>
        );
      case "penyimpanan":
        return (
          <SettingsSection
            title="Penyimpanan"
            description="Batas unggahan dokumen."
            sectionLabel="penyimpanan"
            canUpdate={canUpdate}
          >
            <Field label="Ukuran unggahan maksimum (MB)" htmlFor="penyimpanan-ukuran">
              <Input
                id="penyimpanan-ukuran"
                type="number"
                defaultValue={20}
                disabled={locked}
              />
            </Field>
            <Field label="Jumlah berkas per pesanan" htmlFor="penyimpanan-jumlah">
              <Input
                id="penyimpanan-jumlah"
                type="number"
                defaultValue={5}
                disabled={locked}
              />
            </Field>
            <div className="sm:col-span-2">
              <Field
                label="Jenis berkas yang diizinkan"
                htmlFor="penyimpanan-jenis"
                hint="Pisahkan dengan koma."
              >
                <Input
                  id="penyimpanan-jenis"
                  defaultValue="pdf, doc, docx, jpg, png"
                  disabled={locked}
                />
              </Field>
            </div>
          </SettingsSection>
        );
      default:
        return null;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-2">
        {settingsSections.map((section) => (
          <button
            key={section.key}
            type="button"
            onClick={() => setActive(section.key)}
            aria-current={active === section.key ? "page" : undefined}
            className={cn(
              "rounded-lg px-3.5 py-2 text-sm font-medium transition-colors",
              active === section.key
                ? "bg-primary-soft text-primary"
                : "text-muted hover:bg-muted-soft hover:text-foreground",
            )}
          >
            {section.label}
          </button>
        ))}
      </div>

      {renderSection(active)}
    </div>
  );
}
