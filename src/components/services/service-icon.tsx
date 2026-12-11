import {
  ScanSearch,
  Bot,
  FileSearch,
  PenLine,
  GraduationCap,
  BookOpenCheck,
  Library,
  Layers,
  type LucideIcon,
} from "lucide-react";

const iconBySlug: Record<string, LucideIcon> = {
  "pemeriksaan-similarity": ScanSearch,
  "ai-detection": Bot,
  "pemeriksaan-drillbit": FileSearch,
  "parafrase-dan-penyuntingan": PenLine,
  "konsultasi-skripsi": GraduationCap,
  "konsultasi-tesis": BookOpenCheck,
  "pendampingan-jurnal": Library,

  "pemeriksaan-dokumen": ScanSearch,
  "pengolahan-penyuntingan": PenLine,
  "konsultasi-akademik": GraduationCap,
  "pendampingan-publikasi": Library,
};

export function ServiceIcon({
  slug,
  className,
}: {
  slug: string;
  className?: string;
}) {
  const Icon = iconBySlug[slug] ?? Layers;
  return <Icon className={className} aria-hidden="true" />;
}
