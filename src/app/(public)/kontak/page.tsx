import type { Metadata } from "next";
import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import { Container } from "@/components/ui/container";
import { PageHeader } from "@/components/layout/page-header";
import { ContactForm } from "@/components/content/contact-form";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Kontak",
  description:
    "Hubungi tim Academic Services Platform melalui email, WhatsApp, atau formulir kontak untuk pertanyaan seputar layanan dan pesanan.",
};

const contactChannels = [
  {
    icon: Mail,
    label: "Email",
    value: siteConfig.contact.email,
    href: `mailto:${siteConfig.contact.email}`,
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: siteConfig.contact.whatsapp,
    href: siteConfig.contact.whatsappUrl,
  },
  {
    icon: MapPin,
    label: "Lokasi",
    value: siteConfig.contact.address,
  },
  {
    icon: Clock,
    label: "Jam layanan",
    value: siteConfig.contact.hours,
  },
];

export default function KontakPage() {
  return (
    <>
      <PageHeader
        breadcrumbs={[{ label: "Beranda", href: "/" }, { label: "Kontak" }]}
        eyebrow="Kontak"
        title="Hubungi kami"
        description="Sampaikan pertanyaan atau kebutuhan Anda. Kami akan merespons pada jam layanan yang tersedia."
      />

      <Container className="grid gap-10 py-10 sm:py-12 lg:grid-cols-[1fr_1.3fr]">
        <div className="flex flex-col gap-4">
          {contactChannels.map((channel) => (
            <div
              key={channel.label}
              className="flex items-start gap-3 rounded-2xl border border-border bg-surface p-5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <channel.icon className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-xs font-medium uppercase tracking-wide text-muted">
                  {channel.label}
                </span>
                {channel.href ? (
                  <a
                    href={channel.href}
                    target={channel.href.startsWith("http") ? "_blank" : undefined}
                    rel={channel.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="text-sm font-medium text-foreground hover:text-secondary"
                  >
                    {channel.value}
                  </a>
                ) : (
                  <span className="text-sm font-medium text-foreground">{channel.value}</span>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-5 rounded-2xl border border-border bg-surface p-6 shadow-[var(--shadow-card)]">
          <div className="flex flex-col gap-1">
            <h2 className="text-lg font-semibold text-foreground">Kirim pesan</h2>
            <p className="text-sm text-muted">
              Lengkapi formulir berikut dan tim kami akan menindaklanjuti.
            </p>
          </div>
          <ContactForm />
        </div>
      </Container>
    </>
  );
}
