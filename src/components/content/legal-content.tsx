import type { ContentSection } from "@/lib/data/content";

export function LegalContent({ sections }: { sections: ContentSection[] }) {
  return (
    <div className="flex flex-col gap-9">
      {sections.map((section) => (
        <section key={section.heading} className="flex flex-col gap-3">
          <h2 className="text-lg font-semibold text-foreground sm:text-xl">
            {section.heading}
          </h2>
          {section.paragraphs?.map((paragraph) => (
            <p key={paragraph} className="text-sm leading-relaxed text-muted sm:text-base">
              {paragraph}
            </p>
          ))}
          {section.bullets ? (
            <ul className="flex list-disc flex-col gap-2 pl-5 text-sm leading-relaxed text-muted sm:text-base">
              {section.bullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}
    </div>
  );
}
