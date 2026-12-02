"use client";

import type { ReactNode } from "react";
import { useTranslations } from "next-intl";
import { ChevronRight } from "@boxicons/react/ChevronRight";
import { InlineHtml } from "@workspace/ui/landing";
import { cn } from "@/app/components/utils";
import { DocsCode, DocsHtml } from "./migration-docs-layout";

/**
 * Block-based guide content. Structure, code, and URLs live in the data file;
 * every reader-facing string lives in the i18n catalog under
 * `sections.<sectionId>.<key>` so Lingo can translate it.
 */
type CodeSample = { language: string; code: string };

export type GuideBlock =
  | { type: "prose"; key: string }
  | ({ type: "code" } & CodeSample)
  | { type: "codeCompare"; key: string; samples: readonly CodeSample[] }
  | { type: "compare"; key: string }
  | { type: "flow"; key: string }
  | { type: "stats"; key: string }
  | {
      type: "steps";
      key: string;
      /** Code shown under a step, keyed by the step's index. */
      code?: Readonly<Record<number, CodeSample>>;
    }
  | { type: "callout"; key: string; tone?: "note" | "warning" }
  | { type: "cards"; key: string; urls: readonly string[] }
  | { type: "table"; key: string }
  | { type: "patterns"; key: string }
  | { type: "checklist"; key: string }
  | { type: "accountModel"; key: string }
  | { type: "fanout"; key: string }
  | { type: "transaction"; key: string };

export type GuideSection = { id: string; blocks: readonly GuideBlock[] };

// The article wrapper styles bare p/ul/a/h3 tags for parsed HTML. The visuals
// below use div/span and `!` utilities so those prose rules don't leak in.
const PANEL = "rounded-xl border border-white/[0.08] bg-white/[0.02]";
const LABEL =
  "text-[0.7rem] font-semibold uppercase tracking-[0.1em] text-white/40";
const CHAIN_DOT = ["bg-[#8b9cf7]", "bg-[#14f195]"];

/**
 * Catalog strings may carry inline markup such as <code> or <a>. They go
 * through the same sanitizer as DocsHtml before they reach the page.
 */
function Inline({ html, className }: { html: string; className?: string }) {
  return <InlineHtml rawHtml={html} className={className} />;
}

function Caption({ children }: { children?: string }) {
  if (!children) return null;
  return (
    <div className="mt-3 text-center text-[0.8125rem] leading-[1.6] text-white/45">
      <Inline html={children} />
    </div>
  );
}

function ChainLabel({ index, children }: { index: number; children: string }) {
  return (
    <div className={cn(LABEL, "mb-3 flex items-center gap-2")}>
      <span
        className={cn("size-1.5 rounded-full", CHAIN_DOT[index % 2])}
        aria-hidden
      />
      {children}
    </div>
  );
}

type CompareContent = {
  columns: { label: string; title?: string; items: string[] }[];
};

function Compare({ content }: { content: CompareContent }) {
  return (
    <div className="my-6 grid gap-3 md:grid-cols-2">
      {content.columns.map((column, index) => (
        <div key={column.label} className={cn(PANEL, "px-5 py-4")}>
          <ChainLabel index={index}>{column.label}</ChainLabel>
          {column.title ? (
            <div className="mb-3 text-[0.9375rem] font-semibold leading-[1.45] text-white">
              <Inline html={column.title} />
            </div>
          ) : null}
          <div className="flex flex-col gap-2.5">
            {column.items.map((item) => (
              <div
                key={item}
                className="flex gap-2.5 text-sm leading-[1.6] text-white/60"
              >
                <span
                  className={cn(
                    "mt-[0.55rem] size-1 shrink-0 rounded-full",
                    CHAIN_DOT[index % 2],
                  )}
                  aria-hidden
                />
                <Inline html={item} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

type FlowContent = {
  caption?: string;
  steps: { title: string; body: string }[];
};

function Flow({ content }: { content: FlowContent }) {
  return (
    <div className="my-6">
      <div className="flex flex-col gap-2 md:flex-row md:items-stretch">
        {content.steps.map((step, index) => (
          <div
            key={step.title}
            className="flex min-w-0 flex-1 flex-col gap-2 md:flex-row md:items-stretch"
          >
            <div className={cn(PANEL, "min-w-0 flex-1 px-4 py-3.5")}>
              <div className="mb-2 font-mono text-[0.7rem] font-semibold tracking-[0.14em] text-[#14f195]">
                {String(index + 1).padStart(2, "0")}
              </div>
              <div className="mb-1 text-sm font-semibold leading-[1.4] text-white">
                {step.title}
              </div>
              <div className="text-[0.8125rem] leading-[1.6] text-white/55">
                <Inline html={step.body} />
              </div>
            </div>
            {index < content.steps.length - 1 ? (
              <div
                className="flex shrink-0 items-center justify-center text-white/25"
                aria-hidden
              >
                <ChevronRight className="size-4 rotate-90 md:rotate-0" />
              </div>
            ) : null}
          </div>
        ))}
      </div>
      <Caption>{content.caption}</Caption>
    </div>
  );
}

type StatsContent = {
  items: { value: string; label: string; note?: string }[];
};

function Stats({ content }: { content: StatsContent }) {
  return (
    <div
      className={cn(
        "my-6 grid gap-3 sm:grid-cols-2",
        content.items.length > 2 && "lg:grid-cols-3",
      )}
    >
      {content.items.map((item) => (
        <div key={item.label} className={cn(PANEL, "px-5 py-4")}>
          <div className={cn(LABEL, "mb-2")}>{item.label}</div>
          <div className="text-[1.5rem] font-bold leading-[1.2] tracking-[-0.02em] text-white">
            {item.value}
          </div>
          {item.note ? (
            <div className="mt-2 text-[0.8125rem] leading-[1.6] text-white/50">
              <Inline html={item.note} />
            </div>
          ) : null}
        </div>
      ))}
    </div>
  );
}

type StepsContent = { items: { title: string; body: string }[] };

function Steps({
  content,
  code,
}: {
  content: StepsContent;
  code?: Readonly<Record<number, CodeSample>>;
}) {
  return (
    <div className="my-6 flex flex-col">
      {content.items.map((item, index) => {
        const sample = code?.[index];
        const isLast = index === content.items.length - 1;
        return (
          <div key={item.title} className="flex gap-4">
            <div className="flex flex-col items-center">
              <div className="flex size-7 shrink-0 items-center justify-center rounded-full border border-[#14f195]/40 bg-[#14f195]/10 font-mono text-xs font-semibold text-[#14f195]">
                {index + 1}
              </div>
              {isLast ? null : (
                <div className="my-1 w-px flex-1 bg-white/10" aria-hidden />
              )}
            </div>
            <div className={cn("min-w-0 flex-1", !isLast && "pb-7")}>
              <div className="mb-1.5 pt-0.5 text-[0.9375rem] font-semibold leading-[1.45] text-white">
                {item.title}
              </div>
              <div className="text-sm leading-[1.7] text-white/60">
                <Inline html={item.body} />
              </div>
              {sample ? (
                <div className="mt-3">
                  <DocsCode code={sample.code} language={sample.language} />
                </div>
              ) : null}
            </div>
          </div>
        );
      })}
    </div>
  );
}

type CalloutContent = { title?: string; body: string };

function Callout({
  content,
  tone = "note",
}: {
  content: CalloutContent;
  tone?: "note" | "warning";
}) {
  return (
    <div
      className={cn(
        "my-6 rounded-xl border-l-2 px-5 py-4",
        tone === "warning"
          ? "border-[#ffb454] bg-[#ffb454]/[0.06]"
          : "border-[#14f195] bg-[#14f195]/[0.05]",
      )}
    >
      {content.title ? (
        <div className="mb-1 text-sm font-semibold text-white">
          {content.title}
        </div>
      ) : null}
      <div className="text-sm leading-[1.7] text-white/65">
        <Inline html={content.body} />
      </div>
    </div>
  );
}

type CardsContent = { items: { title: string; body: string }[] };

function Cards({
  content,
  urls,
}: {
  content: CardsContent;
  urls: readonly string[];
}) {
  return (
    <div
      className={cn(
        "my-6 grid gap-3 sm:grid-cols-2",
        content.items.length % 3 === 0 && "lg:grid-cols-3",
      )}
    >
      {content.items.map((item, index) => {
        const url = urls[index];
        const body = (
          <>
            <span className="mb-1.5 flex items-center gap-1.5 text-[0.9375rem] font-semibold leading-[1.45] text-white">
              {item.title}
              {url ? (
                <ChevronRight
                  className="size-3.5 text-[#00ffbd] transition-colors group-hover:text-white"
                  aria-hidden
                />
              ) : null}
            </span>
            <span className="block text-sm leading-[1.6] text-white/55">
              <Inline html={item.body} />
            </span>
          </>
        );
        const className = cn(PANEL, "group block px-5 py-4 !no-underline");
        return url ? (
          <a
            key={item.title}
            href={url}
            className={cn(
              className,
              "transition-colors hover:border-white/15 hover:bg-white/[0.04]",
            )}
          >
            {body}
          </a>
        ) : (
          <div key={item.title} className={className}>
            {body}
          </div>
        );
      })}
    </div>
  );
}

type TableContent = { headers: string[]; rows: string[][] };

function tableHtml({ headers, rows }: TableContent) {
  const head = headers.map((header) => `<th>${header}</th>`).join("");
  const body = rows
    .map((row) => `<tr>${row.map((cell) => `<td>${cell}</td>`).join("")}</tr>`)
    .join("");
  return `<table><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table>`;
}

type PatternsContent = {
  fromLabel: string;
  toLabel: string;
  items: { from: string; to: string; body: string }[];
};

function Patterns({ content }: { content: PatternsContent }) {
  return (
    <div className="my-6 grid gap-3 md:grid-cols-2">
      {content.items.map((item) => (
        <div key={item.from} className={cn(PANEL, "px-5 py-4")}>
          <div className="mb-3 grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2">
            <div className="min-w-0">
              <div className={cn(LABEL, "mb-1")}>{content.fromLabel}</div>
              <div className="break-words text-sm font-semibold leading-[1.4] text-white/80">
                <Inline html={item.from} />
              </div>
            </div>
            <ChevronRight className="size-4 text-[#14f195]" aria-hidden />
            <div className="min-w-0">
              <div className={cn(LABEL, "mb-1")}>{content.toLabel}</div>
              <div className="break-words text-sm font-semibold leading-[1.4] text-white">
                <Inline html={item.to} />
              </div>
            </div>
          </div>
          <div className="text-[0.8125rem] leading-[1.65] text-white/55">
            <Inline html={item.body} />
          </div>
        </div>
      ))}
    </div>
  );
}

function Checklist({ content }: { content: { items: string[] } }) {
  return (
    <div className={cn(PANEL, "my-6 flex flex-col gap-3 px-5 py-5")}>
      {content.items.map((item) => (
        <div
          key={item}
          className="flex gap-3 text-sm leading-[1.65] text-white/65"
        >
          <svg
            viewBox="0 0 16 16"
            className="mt-[0.2rem] size-4 shrink-0 text-[#14f195]"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden
          >
            <path d="M3 8.5l3.2 3.2L13 4.8" />
          </svg>
          <Inline html={item} />
        </div>
      ))}
    </div>
  );
}

function Box({
  title,
  note,
  accent,
  className,
  children,
}: {
  title: string;
  note?: string;
  accent?: boolean;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div
      className={cn(
        "rounded-lg border px-3.5 py-2.5",
        accent
          ? "border-[#14f195]/35 bg-[#14f195]/[0.07]"
          : "border-white/[0.12] bg-white/[0.04]",
        className,
      )}
    >
      <div className="text-[0.8125rem] font-semibold leading-[1.4] text-white">
        {title}
      </div>
      {note ? (
        <div className="mt-0.5 text-xs leading-[1.5] text-white/50">
          <Inline html={note} />
        </div>
      ) : null}
      {children}
    </div>
  );
}

type FanoutContent = {
  source: { title: string; note?: string };
  linkLabel: string;
  targets: { title: string; note?: string }[];
  caption?: string;
};

function FanoutTree({ content }: { content: FanoutContent }) {
  return (
    <div className="flex flex-col items-center">
      <Box
        title={content.source.title}
        note={content.source.note}
        accent
        className="w-full max-w-[16rem] text-center"
      />
      <div className="flex flex-col items-center" aria-hidden>
        <div className="h-3 w-px bg-white/20" />
      </div>
      <div className="rounded-full border border-white/10 bg-[#121212] px-2.5 py-0.5 text-[0.7rem] font-medium text-white/50">
        {content.linkLabel}
      </div>
      <div className="h-3 w-px bg-white/20" aria-hidden />
      <div
        className={cn(
          "grid w-full gap-2",
          content.targets.length === 1
            ? "max-w-[20rem]"
            : content.targets.length === 2
              ? "sm:grid-cols-2"
              : "sm:grid-cols-3",
        )}
      >
        {content.targets.map((target, index) => (
          <Box
            key={`${index}-${target.title}`}
            title={target.title}
            note={target.note}
          />
        ))}
      </div>
    </div>
  );
}

function Fanout({ content }: { content: FanoutContent }) {
  return (
    <div className="my-6">
      <div className={cn(PANEL, "px-5 py-5")}>
        <FanoutTree content={content} />
      </div>
      <Caption>{content.caption}</Caption>
    </div>
  );
}

type AccountModelContent = {
  ethereum: {
    label: string;
    title: string;
    note?: string;
    parts: { title: string; note?: string }[];
  };
  solana: { label: string } & FanoutContent;
  caption?: string;
};

function AccountModel({ content }: { content: AccountModelContent }) {
  const { ethereum, solana } = content;
  return (
    <div className="my-6">
      <div className="grid gap-3 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        <div className={cn(PANEL, "px-5 py-5")}>
          <ChainLabel index={0}>{ethereum.label}</ChainLabel>
          <Box title={ethereum.title} note={ethereum.note}>
            <div className="mt-3 flex flex-col gap-2">
              {ethereum.parts.map((part) => (
                <Box
                  key={part.title}
                  title={part.title}
                  note={part.note}
                  className="bg-[#121212]"
                />
              ))}
            </div>
          </Box>
        </div>
        <div className={cn(PANEL, "px-5 py-5")}>
          <ChainLabel index={1}>{solana.label}</ChainLabel>
          <FanoutTree content={solana} />
        </div>
      </div>
      <Caption>{content.caption}</Caption>
    </div>
  );
}

type TransactionContent = {
  title: string;
  signatures: { label: string; note: string };
  message: {
    label: string;
    parts: { title: string; note: string }[];
  };
  instructionsLabel: string;
  instructionParts: string[];
  instructions: { title: string; parts: string[] }[];
  caption?: string;
};

function Transaction({ content }: { content: TransactionContent }) {
  return (
    <div className="my-6">
      <div className={cn(PANEL, "px-5 py-5")}>
        <div className={cn(LABEL, "mb-3")}>{content.title}</div>
        <div className="flex flex-col gap-2">
          <Box
            title={content.signatures.label}
            note={content.signatures.note}
          />
          <div className="rounded-lg border border-dashed border-white/[0.14] p-3">
            <div className={cn(LABEL, "mb-2.5")}>{content.message.label}</div>
            <div className="grid gap-2 sm:grid-cols-2">
              {content.message.parts.map((part) => (
                <Box key={part.title} title={part.title} note={part.note} />
              ))}
            </div>
            <div className={cn(LABEL, "mb-2.5 mt-4")}>
              {content.instructionsLabel}
            </div>
            <div className="flex flex-col gap-2">
              {content.instructions.map((instruction) => (
                <Box key={instruction.title} title={instruction.title} accent>
                  <div className="mt-2.5 grid gap-2 sm:grid-cols-3">
                    {instruction.parts.map((part, index) => (
                      <div
                        key={content.instructionParts[index]}
                        className="rounded-md border border-white/10 bg-[#121212] px-2.5 py-2"
                      >
                        <div className="mb-0.5 text-[0.65rem] font-semibold uppercase tracking-[0.08em] text-white/40">
                          {content.instructionParts[index]}
                        </div>
                        <div className="text-xs leading-[1.5] text-white/70">
                          <Inline html={part} />
                        </div>
                      </div>
                    ))}
                  </div>
                </Box>
              ))}
            </div>
          </div>
        </div>
      </div>
      <Caption>{content.caption}</Caption>
    </div>
  );
}

type CodeCompareContent = { labels: string[] };

function CodeCompare({
  content,
  samples,
}: {
  content: CodeCompareContent;
  samples: readonly CodeSample[];
}) {
  return (
    <div className="my-6 grid gap-3 lg:grid-cols-2">
      {samples.map((sample, index) => (
        <div key={sample.code} className="min-w-0">
          <ChainLabel index={index}>{content.labels[index] ?? ""}</ChainLabel>
          <DocsCode code={sample.code} language={sample.language} />
        </div>
      ))}
    </div>
  );
}

export function GuideSections({
  namespace,
  sections,
}: {
  namespace: string;
  sections: readonly GuideSection[];
}) {
  const t = useTranslations(namespace);

  const renderBlock = (sectionId: string, block: GuideBlock, index: number) => {
    const key = `${sectionId}-${index}`;
    if (block.type === "code") {
      return (
        <div key={key} className="my-6">
          <DocsCode code={block.code} language={block.language} />
        </div>
      );
    }

    // t.raw skips ICU parsing, so catalog prose may contain braces and markup.
    const raw = t.raw(`sections.${sectionId}.${block.key}`);
    switch (block.type) {
      case "prose":
        return <DocsHtml key={key} rawHtml={raw as string} />;
      case "codeCompare":
        return <CodeCompare key={key} content={raw} samples={block.samples} />;
      case "compare":
        return <Compare key={key} content={raw} />;
      case "flow":
        return <Flow key={key} content={raw} />;
      case "stats":
        return <Stats key={key} content={raw} />;
      case "steps":
        return <Steps key={key} content={raw} code={block.code} />;
      case "callout":
        return <Callout key={key} content={raw} tone={block.tone} />;
      case "cards":
        return <Cards key={key} content={raw} urls={block.urls} />;
      case "table":
        return (
          <div key={key} className="min-w-0 max-w-full overflow-x-auto">
            <DocsHtml rawHtml={tableHtml(raw as TableContent)} />
          </div>
        );
      case "patterns":
        return <Patterns key={key} content={raw} />;
      case "checklist":
        return <Checklist key={key} content={raw} />;
      case "accountModel":
        return <AccountModel key={key} content={raw} />;
      case "fanout":
        return <Fanout key={key} content={raw} />;
      case "transaction":
        return <Transaction key={key} content={raw} />;
    }
  };

  return (
    <>
      {sections.map((section) => (
        <section key={section.id}>
          <h2 id={section.id}>{t(`sections.${section.id}.title`)}</h2>
          {section.blocks.map((block, index) =>
            renderBlock(section.id, block, index),
          )}
        </section>
      ))}
    </>
  );
}
