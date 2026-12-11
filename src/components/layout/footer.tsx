import Link from "next/link";
import Image from "next/image";
import { footerNav, siteConfig } from "@/lib/site";

export function Footer() {
  return (
    <footer
      id="kontak"
      className="relative z-[6] bg-[#0f2f5c] px-[clamp(16px,3vw,44px)] pb-[30px] pt-16 text-[#eaf1fb]"
    >
      <div className="ft grid gap-[34px] md:grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <div className="about md:col-span-2 lg:col-span-1">
          <div className="logo flex items-center gap-3">
            <Image
              src="/pustakin.png"
              alt=""
              width={36}
              height={36}
              className="h-9 w-9 shrink-0 rounded-full object-contain"
            />
            <small className="max-w-[120px] text-[8.5px] font-medium uppercase leading-[1.35] tracking-[.04em]">
              Pustakin
              <br />
              Layanan Akademik
            </small>
          </div>
          <p className="mt-4 max-w-[30em] text-[12.5px] leading-[1.7] opacity-70">
            {siteConfig.description}
          </p>
          <address className="mt-5 text-[12.5px] not-italic leading-[1.9] opacity-90">
            {siteConfig.contact.address}
            <br />
            <a href={`mailto:${siteConfig.contact.email}`} className="hover:underline">
              {siteConfig.contact.email}
            </a>
            <br />
            <a
              href={siteConfig.contact.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="hover:underline"
            >
              {siteConfig.contact.whatsapp}
            </a>
            <br />
            {siteConfig.contact.hours}
          </address>
        </div>

        {footerNav.map((group) => (
          <div key={group.title}>
            <h4 className="mb-[18px] text-[9.5px] font-bold uppercase tracking-[.1em] opacity-55">
              {group.title}
            </h4>
            <ul className="grid gap-2.5 text-[13px]">
              {group.links.map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="hover:underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="copy mt-14 grid gap-1.5 border-t border-white/15 pt-5 text-[11px] opacity-60">
        <span>© {siteConfig.legalName}. Seluruh hak dilindungi.</span>
        <span>
          Skor atau hasil pemeriksaan ditentukan oleh penyedia layanan pemeriksaan dan tidak
          dijamin oleh platform.
        </span>
      </div>
    </footer>
  );
}
