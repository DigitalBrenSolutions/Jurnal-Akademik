import type { Metadata } from "next";
import { HomeExperience } from "@/components/public/home-experience";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  description: siteConfig.description,
};

export default function HomePage() {
  return <HomeExperience />;
}
