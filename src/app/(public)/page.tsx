import type { Metadata } from "next";
import { Suspense } from "react";
import { HomeExperience } from "@/components/public/home-experience";
import { getCatalog } from "@/lib/data/catalog";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  description: siteConfig.description,
};

async function HomeContent() {
  const { services, categories } = await getCatalog();

  return <HomeExperience services={services} categories={categories} />;
}

function HomeFallback() {
  return (
    <div className="min-h-svh bg-white" aria-hidden="true">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-24">
        <div className="h-8 w-64 animate-pulse rounded-full bg-muted-soft" />
        <div className="h-16 w-full max-w-2xl animate-pulse rounded-2xl bg-muted-soft" />
        <div className="h-5 w-full max-w-xl animate-pulse rounded bg-muted-soft" />
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeContent />
    </Suspense>
  );
}
