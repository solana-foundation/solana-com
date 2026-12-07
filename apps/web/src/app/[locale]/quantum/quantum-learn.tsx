import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@workspace/ui/accordion";
import {
  QUANTUM_FAQ,
  QUANTUM_SOURCES,
  QUANTUM_TECHNICAL_RESOURCES,
  QUANTUM_UPDATE_CHANNELS,
  QUANTUM_UPDATES,
  type QuantumSourceId,
  type UpdateItem,
  type UpdateKind,
} from "@/data/quantum";
import { Container } from "@/component-library/container";
import {
  SectionHeader,
  SmartLink,
  SourceLinks,
  StatusChip,
  cardClass,
  formatDate,
  labelClass,
  sectionClass,
} from "./quantum-shared";
import { ReadinessUpdatesLink } from "./quantum-today";

const KIND_LABELS: Record<UpdateKind, string> = {
  official: "Solana Foundation",
  coreDeveloper: "Core developers",
  ecosystem: "Ecosystem",
};

export function QuantumUpdates() {
  const updates: UpdateItem<QuantumSourceId>[] = [...QUANTUM_UPDATES].sort(
    (a, b) => b.date.localeCompare(a.date),
  );
  return (
    <section
      id="updates"
      aria-labelledby="updates-title"
      className={sectionClass}
    >
      <Container className="flex flex-col gap-10">
        <SectionHeader id="updates-title" eyebrow="Updates" title="Latest work">
          <p>
            Follow official announcements on{" "}
            <SmartLink href={QUANTUM_UPDATE_CHANNELS.news}>
              Solana News
            </SmartLink>{" "}
            or sign up for the{" "}
            <SmartLink href={QUANTUM_UPDATE_CHANNELS.newsletter}>
              Solana newsletter
            </SmartLink>
            . Registration and migration instructions will be linked here once
            published.
          </p>
        </SectionHeader>
        <ReadinessUpdatesLink className="self-start" />
        <ol className="flex flex-col">
          {updates.map((update) => {
            const source = QUANTUM_SOURCES[update.sourceId];
            const href = update.url ?? source.url;
            return (
              <li
                key={`${update.date}-${update.title}`}
                className="grid gap-1 border-t border-nd-border-light py-4 md:grid-cols-[140px_1fr] md:gap-6"
              >
                <time dateTime={update.date} className={labelClass}>
                  {formatDate(update.date)}
                </time>
                <div className="flex flex-col items-start gap-1">
                  {update.correction && (
                    <StatusChip tone="attention">Correction</StatusChip>
                  )}
                  <SmartLink href={href}>{update.title}</SmartLink>
                  <span className="text-sm text-nd-mid-em-text">
                    {KIND_LABELS[update.kind]}
                    {href !== source.url && (
                      <>
                        {" · Date from "}
                        <SmartLink href={source.url}>
                          {source.publisher}
                        </SmartLink>
                      </>
                    )}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}

export function QuantumLearn() {
  return (
    <section id="faq" aria-labelledby="faq-title" className={sectionClass}>
      <Container className="grid gap-12 xl:grid-cols-[1.4fr_1fr]">
        <div className="flex flex-col gap-8">
          <SectionHeader id="faq-title" eyebrow="FAQ" title="Questions" />
          <Accordion
            type="multiple"
            className="border-t border-nd-border-light"
          >
            {QUANTUM_FAQ.map((item) => (
              <AccordionItem
                key={item.id}
                value={item.id}
                className="border-nd-border-light"
              >
                <AccordionTrigger className="py-5 text-base text-white hover:no-underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white">
                  {item.question}
                </AccordionTrigger>
                <AccordionContent className="flex flex-col gap-3 text-base leading-relaxed text-nd-mid-em-text">
                  {"underDevelopment" in item && item.underDevelopment && (
                    <span>
                      <StatusChip tone="unknown">
                        Guidance under development
                      </StatusChip>
                    </span>
                  )}
                  <p>{item.answer}</p>
                  <SourceLinks ids={item.sourceIds} />
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>

        <aside
          id="resources"
          aria-labelledby="resources-title"
          className={`${cardClass} flex scroll-mt-24 flex-col gap-4 self-start p-6 md:p-8`}
        >
          <h2 id="resources-title" className="nd-heading-s text-white">
            Technical resources
          </h2>
          <ul className="flex flex-col gap-3">
            {QUANTUM_TECHNICAL_RESOURCES.map((id) => {
              const source = QUANTUM_SOURCES[id];
              return (
                <li key={id} className="flex flex-col">
                  <SmartLink href={source.url}>{source.title}</SmartLink>
                  <span className="text-sm text-nd-mid-em-text">
                    {source.publisher}
                    {"published" in source &&
                      ` · ${formatDate(source.published)}`}
                  </span>
                </li>
              );
            })}
          </ul>
        </aside>
      </Container>
    </section>
  );
}
