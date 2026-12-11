import Link from "next/link";
import Image from "next/image";
import { Clock, Mail, MapPin, MessageCircle } from "lucide-react";
import { Container } from "@/components/ui/container";
import { footerNav, siteConfig } from "@/lib/site";

export function Footer() {
  return (
    <footer
      id="kontak"
      className="border-t border-slate-800 bg-slate-900 text-slate-300"
    >
      <Container className="py-14 sm:py-16">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-[1.7fr_1fr_1fr_1fr]">
          <div className="md:col-span-2 lg:col-span-1">
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/pustakin.png"
                alt=""
                width={40}
                height={40}
                className="h-10 w-10 shrink-0 rounded-xl bg-white object-contain p-0.5"
              />
              <div className="flex flex-col">
                <span className="text-base font-bold tracking-tight text-white">
                  {siteConfig.name}
                </span>
                <span className="text-xs font-medium text-emerald-400">
                  Layanan Akademik
                </span>
              </div>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-400">
              {siteConfig.description}
            </p>
            <address className="mt-6 flex flex-col gap-2.5 text-sm not-italic text-slate-300">
              <span className="inline-flex items-center gap-2.5">
                <MapPin className="h-4 w-4 shrink-0 text-emerald-400" />
                {siteConfig.contact.address}
              </span>
              <a
                href={`mailto:${siteConfig.contact.email}`}
                className="inline-flex items-center gap-2.5 transition-colors hover:text-emerald-400"
              >
                <Mail className="h-4 w-4 shrink-0 text-emerald-400" />
                {siteConfig.contact.email}
              </a>
              <a
                href={siteConfig.contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 transition-colors hover:text-emerald-400"
              >
                <MessageCircle className="h-4 w-4 shrink-0 text-emerald-400" />
                {siteConfig.contact.whatsapp}
              </a>
              <span className="inline-flex items-center gap-2.5 text-slate-400">
                <Clock className="h-4 w-4 shrink-0 text-emerald-400" />
                {siteConfig.contact.hours}
              </span>
            </address>
          </div>

          {footerNav.map((group) => (
            <div key={group.title}>
              <h4 className="mb-4 text-xs font-bold uppercase tracking-wider text-emerald-400">
                {group.title}
              </h4>
              <ul className="grid gap-2.5 text-sm">
                {group.links.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-slate-300 transition-colors hover:text-white hover:underline underline-offset-4"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-slate-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <span>© {siteConfig.legalName}. Seluruh hak dilindungi.</span>
          <span className="max-w-xl sm:text-right">
            Skor atau hasil pemeriksaan ditentukan oleh penyedia layanan pemeriksaan dan tidak
            dijamin oleh platform.
          </span>
        </div>
      </Container>
    </footer>
  );
}
