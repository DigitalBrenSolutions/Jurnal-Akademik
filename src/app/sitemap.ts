import type { MetadataRoute } from "next";
import { siteConfig } from "@/lib/site";
import { getServices } from "@/lib/data/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.url;

  const staticRoutes: { path: string; priority: number }[] = [
    { path: "", priority: 1 },
    { path: "/layanan", priority: 0.9 },
    { path: "/pesan", priority: 0.9 },
    { path: "/cara-pemesanan", priority: 0.7 },
    { path: "/lacak", priority: 0.6 },
    { path: "/tentang", priority: 0.6 },
    { path: "/faq", priority: 0.6 },
    { path: "/kontak", priority: 0.6 },
    { path: "/kebijakan-privasi", priority: 0.4 },
    { path: "/syarat-ketentuan", priority: 0.4 },
    { path: "/kebijakan-refund", priority: 0.4 },
    { path: "/login", priority: 0.3 },
  ];

  const staticEntries: MetadataRoute.Sitemap = staticRoutes.map((route) => ({
    url: `${base}${route.path}`,
    changeFrequency: "weekly",
    priority: route.priority,
  }));

  const services = await getServices();

  const serviceEntries: MetadataRoute.Sitemap = services.map((service) => ({
    url: `${base}/layanan/${service.slug}`,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  return [...staticEntries, ...serviceEntries];
}
