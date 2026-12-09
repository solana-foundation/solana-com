import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@workspace/ui/accordion";
import {
  QUANTUM_CAMPAIGNS,
  QUANTUM_FAQ,
  QUANTUM_SOURCES,
  QUANTUM_TECHNICAL_RESOURCES,
  QUANTUM_UPDATE_CHANNELS,
  QUANTUM_UPDATES,
  QUANTUM_VIDEOS,
  type LearnLink,
  type QuantumSourceId,
  type UpdateItem,
  type UpdateKind,
} from "@/data/quantum";
import { Container } from "@/component-library/container";
import {
  Disclosure,
  SectionHeader,
  SmartLink,
  SourceLinks,
  Status,
  focusRingClass,
  formatDate,
  sectionClass,
} from "./quantum-shared";
import { ReadinessUpdatesLink } from "./quantum-today";

const KIND_LABELS: Record<UpdateKind, string> = {
  official: "Solana Foundation",
  coreDeveloper: "Core developers",
  ecosystem: "Ecosystem",
};

const LATEST_COUNT = 5;

function UpdateRow({ update }: { update: UpdateItem<QuantumSourceId> }) {
  const source = QUANTUM_SOURCES[update.sourceId];
  const href = update.url ?? source.url;
  return (
    <li className="grid gap-1 border-t border-nd-border-light py-5 md:grid-cols-[160px_1fr] md:gap-8">
      <time dateTime={update.date} className="text-sm text-nd-mid-em-text">
        {formatDate(update.date)}
      </time>
      <div className="flex flex-col items-start gap-1">
        {update.correction && (
          <span className="text-sm text-nd-highlight-gold">
            <Status tone="attention">Correction</Status>
          </span>
        )}
        <SmartLink href={href}>{update.title}</SmartLink>
        <span className="text-sm text-nd-mid-em-text">
          {KIND_LABELS[update.kind]}
          {href !== source.url && (
            <>
              {", dated by "}
              <SmartLink href={source.url}>{source.publisher}</SmartLink>
            </>
          )}
        </span>
      </div>
    </li>
  );
}

export function QuantumUpdates() {
  const updates: UpdateItem<QuantumSourceId>[] = [...QUANTUM_UPDATES].sort(
    (a, b) => b.date.localeCompare(a.date),
  );
  const latest = updates.slice(0, LATEST_COUNT);
  const earlier = updates.slice(LATEST_COUNT);
  return (
    <section
      id="updates"
      aria-labelledby="updates-title"
      className={`${sectionClass} border-t border-nd-border-light`}
    >
      <Container className="flex flex-col gap-10 md:gap-14">
        <div className="flex flex-col gap-6">
          <SectionHeader
            id="updates-title"
            title="Latest work on post-quantum Solana"
          >
            <p>
              Official announcements appear on{" "}
              <SmartLink href={QUANTUM_UPDATE_CHANNELS.news}>
                Solana News
              </SmartLink>{" "}
              and in the{" "}
              <SmartLink href={QUANTUM_UPDATE_CHANNELS.newsletter}>
                Solana newsletter
              </SmartLink>
              . Instructions will be linked on this page once published.
            </p>
          </SectionHeader>
          <ReadinessUpdatesLink className="self-start" />
        </div>
        <div className="flex max-w-5xl flex-col gap-4">
          <ol>
            {latest.map((update) => (
              <UpdateRow
                key={`${update.date}-${update.title}`}
                update={update}
              />
            ))}
          </ol>
          {earlier.length > 0 && (
            <Disclosure summary={`Show ${earlier.length} earlier updates`}>
              <ol>
                {earlier.map((update) => (
                  <UpdateRow
                    key={`${update.date}-${update.title}`}
                    update={update}
                  />
                ))}
              </ol>
            </Disclosure>
          )}
        </div>
      </Container>
    </section>
  );
}

function LinkList({
  title,
  links,
}: {
  title: string;
  links: readonly LearnLink[];
}) {
  if (!links.length) return null;
  return (
    <div className="flex flex-col gap-4">
      <h3 className="nd-heading-xs text-white">{title}</h3>
      <ul className="flex flex-col">
        {links.map((link) => (
          <li
            key={link.url}
            className="flex flex-col gap-0.5 border-t border-nd-border-light py-3"
          >
            <SmartLink href={link.url}>{link.title}</SmartLink>
            <span className="text-sm text-nd-mid-em-text">
              {link.publisher}
              {link.published && `, ${formatDate(link.published)}`}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function QuantumLearn() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className={`${sectionClass} border-t border-nd-border-light`}
    >
      <Container className="flex flex-col gap-10 md:gap-14">
        <SectionHeader id="faq-title" title="Learn and take part" />
        <div className="grid gap-12 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)] lg:gap-16">
          <div className="flex flex-col gap-8">
            <Accordion type="multiple">
              {QUANTUM_FAQ.map((item) => (
                <AccordionItem
                  key={item.id}
                  value={item.id}
                  className="border-b-0 border-t border-nd-border-light"
                >
                  <AccordionTrigger
                    className={`py-5 text-base font-medium text-white hover:no-underline ${focusRingClass}`}
                  >
                    {item.question}
                  </AccordionTrigger>
                  <AccordionContent className="flex max-w-[680px] flex-col gap-3 text-base leading-relaxed text-nd-mid-em-text">
                    <p>{item.answer}</p>
                    {"underDevelopment" in item && item.underDevelopment && (
                      <p className="text-sm text-white">
                        <Status tone="unknown">
                          Guidance is still under development
                        </Status>
                      </p>
                    )}
                    <SourceLinks ids={item.sourceIds} />
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          <aside
            id="resources"
            aria-labelledby="resources-title"
            className="flex scroll-mt-24 flex-col gap-10 rounded-xl bg-nd-border-light p-6 md:p-8"
          >
            <LinkList
              title="Hackathons and campaigns"
              links={QUANTUM_CAMPAIGNS}
            />
            <LinkList title="Videos" links={QUANTUM_VIDEOS} />
            <div className="flex flex-col gap-6">
              <h3 id="resources-title" className="nd-heading-xs text-white">
                Technical resources
              </h3>
              <ul className="flex flex-col">
                {QUANTUM_TECHNICAL_RESOURCES.map((id) => {
                  const source = QUANTUM_SOURCES[id];
                  return (
                    <li
                      key={id}
                      className="flex flex-col gap-0.5 border-t border-nd-border-light py-3"
                    >
                      <SmartLink href={source.url}>{source.title}</SmartLink>
                      <span className="text-sm text-nd-mid-em-text">
                        {source.publisher}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        </div>
      </Container>
    </section>
  );
}
