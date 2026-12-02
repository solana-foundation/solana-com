"use client";

import { useEffect, useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { useLocale } from "next-intl";
import { ArrowDown } from "@boxicons/react/ArrowDown";
import { ArrowRight } from "@boxicons/react/ArrowRight";
import { Broadcast } from "@boxicons/react/Broadcast";
import { Check } from "@boxicons/react/Check";
import { Copy } from "@boxicons/react/Copy";
import { Terminal } from "@boxicons/react/Terminal";
import { TestTube } from "@boxicons/react/TestTube";
import { CodeAlt } from "@boxicons/react/CodeAlt";
import { Globe } from "@boxicons/react/Globe";
import { Key } from "@boxicons/react/Key";
import { Shield } from "@boxicons/react/Shield";
import type {
  RpcFeatureGroup,
  RpcFeatureId,
} from "@workspace/ecosystem-data/rpc";
import { RpcNetworkMap } from "./RpcNetworkMap";
import { Jack } from "./Jack";
import { RpcProviderDirectory } from "./RpcProviderDirectory";
import type {
  RpcProviderLinkKind,
  RpcProviderLinks,
  RpcProviderLogos,
} from "./provider-logos";
import { Container } from "@/component-library/container";
import { Button } from "@/component-library/button";
import { Button as SharedButton } from "@workspace/ui/button";
import { rpcButton, rpcFocus as focus } from "./ui";
import {
  localizeRpcHref,
  parseRpcPath,
  RPC_PATHS,
  type RpcPath,
} from "./directory-state";

export type RpcCopy = {
  title: string;
  titleLight: string;
  intro: string;
  compare: string;
  guide: string;
  pathsTitle: string;
  copyCommand: string;
  clustersAction: string;
  pathLocal: string;
  pathPublic: string;
  pathProduction: string;
  pathCaptions: Record<RpcPath, string>;
  localTitle: string;
  localBody: string;
  localAction: string;
  publicTitle: string;
  publicBody: string;
  publicAction: string;
  productionTitle: string;
  productionBody: string;
  productionAction: string;
  endpointsTitle: string;
  endpointsBody: string;
  mainnet: string;
  devnet: string;
  testnet: string;
  copy: string;
  copied: string;
  copyFailed: string;
  copyManually: string;
  directoryTitle: string;
  directoryBody: string;
  searchLabel: string;
  searchPlaceholder: string;
  resultOne: string;
  resultMany: string;
  resultsOf: string;
  noResults: string;
  clear: string;
  visit: string;
  newTab: string;
  latencyData: string;
  latencyMedian: string;
  latencyNote: string;
  featureGroups: Record<RpcFeatureGroup, string>;
  featureLabels: Record<RpcFeatureId, string>;
  featureDefinitions: Record<RpcFeatureId, string>;
  featureNotes: Record<string, Partial<Record<RpcFeatureId, string>>>;
  definitionsToggle: string;
  filterTitle: string;
  filterRule: string;
  filterToggle: string;
  showResults: string;
  unsourcedSummaryOne: string;
  unsourcedSummaryMany: string;
  showUnsourced: string;
  hideUnsourced: string;
  noSourceFor: string;
  clearFilters: string;
  documentedFeatures: string;
  notYetSourced: string;
  noFeaturesSourced: string;
  sourceFor: string;
  shortlist: string;
  shortlisted: string;
  compareLimit: string;
  removedFromCompare: string;
  addedToCompare: string;
  selectedForCompare: string;
  compareSelected: string;
  compareNote: string;
  scrollCompare: string;
  compareCaption: string;
  featureColumn: string;
  remove: string;
  documented: string;
  checkedOn: string;
  sourceCaveat: string;
  emptyFiltered: string;
  emptyEvidence: string;
  clearAll: string;
  evaluateTitle: string;
  evaluateBody: string;
  methods: string;
  regions: string;
  reliability: string;
  credentials: string;
  readiness: string;
  reference: string;
  diagramApp: string;
  diagramEndpoint: string;
  diagramCluster: string;
  mapNote: string;
  sceneApp: string;
  sceneLocalValidator: string;
  sceneOfficial: string;
  sceneProvider: string;
  sceneLocalCluster: string;
  sceneMainnet: string;
  sceneFallback: string;
  sceneMachine: string;
  sceneOtherApps: string;
  mapLocalNote: string;
  useFor: string;
  keepInMind: string;
  pathUse: Record<RpcPath, string[]>;
  pathWatch: Record<RpcPath, string[]>;
  purposes: Record<EndpointId, string>;
  limitsTitle: string;
  limits: Record<"requests" | "perMethod" | "connections" | "data", string>;
  limitsNote: string;
  tryTitle: string;
  tryBody: string;
  tryResponse: string;
  copyCode: string;
  copyCodeFailed: string;
  viewLabel: string;
  viewCards: string;
  viewTable: string;
  tableCaption: string;
  providerColumn: string;
  featuresDocumented: string;
  companyLinks: string;
  linkLabels: Record<RpcProviderLinkKind, string>;
  removeFilter: string;
  matchesWithout: string;
  diffOnly: string;
  noDifferences: string;
  listingLink: string;
  policyLabel: string;
  popularNeeds: string;
};

const endpoints = [
  { id: "mainnet", url: "https://api.mainnet.solana.com", Icon: Broadcast },
  { id: "devnet", url: "https://api.devnet.solana.com", Icon: Terminal },
  { id: "testnet", url: "https://api.testnet.solana.com", Icon: TestTube },
] as const;
type EndpointId = (typeof endpoints)[number]["id"];
/** Source: docs/references/clusters (identical for Mainnet, Devnet, Testnet). */
const limits = [
  { id: "requests", value: "100" },
  { id: "perMethod", value: "40" },
  { id: "connections", value: "40" },
  { id: "data", value: "100 MB" },
] as const;
const snippets = [
  {
    id: "curl",
    label: "curl",
    code: `curl https://api.devnet.solana.com -s -X POST \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"getHealth"}'`,
    response: `{"jsonrpc":"2.0","result":"ok","id":1}`,
  },
  {
    id: "kit",
    label: "@solana/kit",
    code: `import { createSolanaRpc } from "@solana/kit";

const rpc = createSolanaRpc("https://api.devnet.solana.com");
console.log(await rpc.getHealth().send());`,
    response: `ok`,
  },
] as const;
/** The page's two-column split; every section shares these column edges. */
const split = "xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:gap-x-10";
const section =
  "grid grid-cols-[minmax(0,1fr)] gap-10 py-14 md:py-20 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:py-24";
/** How long a copy button keeps its "Copied" label. */
const COPIED_MS = 2000;

export function RpcPage({
  copy,
  locale,
  logos,
  links,
}: {
  copy: RpcCopy;
  locale: string;
  logos: RpcProviderLogos;
  links: RpcProviderLinks;
}) {
  const [path, setPath] = useState<RpcPath>("production");
  const [copied, setCopied] = useState<EndpointId | null>(null);
  const [copyError, setCopyError] = useState<EndpointId | null>(null);
  const [copyAnnouncement, setCopyAnnouncement] = useState("");
  const [commandCopied, setCommandCopied] = useState(false);

  useEffect(() => {
    if (!copied && !commandCopied) return;
    const timer = setTimeout(() => {
      setCopied(null);
      setCommandCopied(false);
    }, COPIED_MS);
    return () => clearTimeout(timer);
  }, [copied, commandCopied]);

  useEffect(() => {
    const sync = () => {
      const params = new URLSearchParams(window.location.search);
      setPath(parseRpcPath(params));
    };
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);

  const changePath = (next: RpcPath) => {
    setPath(next);
    const url = new URL(window.location.href);
    if (next === "production") url.searchParams.delete("path");
    else url.searchParams.set("path", next);
    window.history.pushState(window.history.state, "", url);
  };
  const copyEndpoint = async (id: EndpointId, url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(id);
      setCopyError(null);
      setCopyAnnouncement(`${copy.copied}: ${copy[id]}`);
    } catch {
      setCopied(null);
      setCopyError(id);
      setCopyAnnouncement(
        `${copy.copyFailed}: ${copy[id]}. ${copy.copyManually}`,
      );
    }
  };
  const pathDetails = {
    local: {
      title: copy.localTitle,
      body: copy.localBody,
      action: copy.localAction,
      href: localizeRpcHref("/docs/intro/installation/dependencies", locale),
    },
    public: {
      title: copy.publicTitle,
      body: copy.publicBody,
      action: copy.publicAction,
      href: "#public-endpoints",
    },
    production: {
      title: copy.productionTitle,
      body: copy.productionBody,
      action: copy.productionAction,
      href: "#providers",
    },
  } as const;
  const pathLabels = {
    local: copy.pathLocal,
    public: copy.pathPublic,
    production: copy.pathProduction,
  };
  const selected = pathDetails[path];
  const SelectedArrow = selected.href.startsWith("#") ? ArrowDown : ArrowRight;

  return (
    <main className="bg-nd-bg font-brand text-nd-high-em-text [&_:where(h1,h2,h3,h4,p,ul,ol,dl,dd)]:mb-0 [&_:where(ul,ol)]:pl-0">
      <Tabs.Root
        dir={locale === "ar" ? "rtl" : "ltr"}
        value={path}
        onValueChange={(value) => changePath(value as RpcPath)}
        asChild
      >
        <section
          className="relative overflow-hidden border-b border-nd-border-light"
          aria-labelledby="rpc-title"
        >
          <Container className="pt-14 md:pt-20 xl:pt-24">
            <h1 id="rpc-title" className="nd-heading-2xl">
              {copy.title}
              <br />
              <span className="font-light">{copy.titleLight}</span>
            </h1>
            <div className="mt-8 grid gap-y-8 md:mt-12 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:gap-x-16">
              <div>
                <p className="nd-body-xl max-w-[520px] text-nd-mid-em-text">
                  {copy.intro}
                </p>
                <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-4">
                  <Button
                    to={selected.href}
                    variant="cta"
                    showLeftIcon
                    leftIcon={
                      <SelectedArrow className="size-4" aria-hidden="true" />
                    }
                    className={focus}
                  >
                    {selected.action}
                  </Button>
                  <a
                    href={localizeRpcHref("/docs/rpc/providers", locale)}
                    className={`nd-body-m text-white underline decoration-white/40 underline-offset-[6px] hover:decoration-white ${focus}`}
                  >
                    {copy.guide}
                  </a>
                </div>
              </div>
              <div className="min-w-0">
                <p id="rpc-path-label" className="text-sm text-nd-mid-em-text">
                  {copy.pathsTitle}
                </p>
                <Tabs.List
                  aria-labelledby="rpc-path-label"
                  className="mt-3 grid grid-cols-3 border-y border-nd-border-light"
                >
                  {RPC_PATHS.map((item) => (
                    <Tabs.Trigger
                      key={item}
                      value={item}
                      className={`flex min-w-0 cursor-pointer flex-col items-start gap-2 border-e border-nd-border-light px-3 py-4 text-start last:border-e-0 hover:!bg-white/[0.03] md:flex-row md:gap-3 md:px-5 md:py-5 ${focus} ${path === item ? "text-white" : "text-nd-mid-em-text hover:text-white"}`}
                    >
                      <Jack
                        plugged={path === item}
                        className="mt-0.5 md:mt-1.5"
                      />
                      <span className="min-w-0">
                        <span className="block text-sm font-medium md:text-lg">
                          {pathLabels[item]}
                        </span>
                        <span className="mt-1 hidden text-sm text-nd-mid-em-text md:block">
                          {item === "local"
                            ? copy.localTitle
                            : item === "public"
                              ? copy.publicTitle
                              : copy.productionTitle}
                        </span>
                      </span>
                    </Tabs.Trigger>
                  ))}
                </Tabs.List>
                <p
                  className="mt-4 min-h-12 max-w-[620px] text-sm text-nd-mid-em-text md:text-base"
                  aria-live="polite"
                >
                  {copy.pathCaptions[path]}
                </p>
              </div>
            </div>
            <div className="mt-8 md:mt-10">
              <RpcNetworkMap
                path={path}
                note={copy.mapNote}
                localNote={copy.mapLocalNote}
                labels={{
                  app: copy.sceneApp,
                  provider: copy.sceneProvider,
                  fallback: copy.sceneFallback,
                  official: copy.sceneOfficial,
                  otherApps: copy.sceneOtherApps,
                  machine: copy.sceneMachine,
                  localValidator: copy.sceneLocalValidator,
                  localCluster: copy.sceneLocalCluster,
                  mainnet: copy.sceneMainnet,
                }}
              />
            </div>
            {RPC_PATHS.map((item) => (
              <Tabs.Content
                key={item}
                value={item}
                className="mt-8 grid data-[state=inactive]:hidden gap-8 border-t border-nd-border-light py-10 md:mt-10 xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:gap-x-16 xl:py-14 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
              >
                <div>
                  <h2 className="nd-heading-m">{selected.title}</h2>
                  <p className="nd-body-m !mt-3 max-w-[560px] text-nd-mid-em-text">
                    {selected.body}
                  </p>
                  {path !== "production" && (
                    <div className="mt-6 flex max-w-[560px] flex-wrap items-center justify-between gap-3 border-y border-nd-border-light py-3">
                      {path === "local" ? (
                        <>
                          <code
                            dir="ltr"
                            className="font-brand-mono text-sm md:text-base"
                          >
                            $ surfpool start
                          </code>
                          <SharedButton
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={async () => {
                              try {
                                await navigator.clipboard.writeText(
                                  "surfpool start",
                                );
                                setCommandCopied(true);
                                setCopyAnnouncement(copy.copied);
                              } catch {
                                setCopyAnnouncement(copy.copyFailed);
                              }
                            }}
                            className={rpcButton.outline}
                          >
                            {commandCopied ? copy.copied : copy.copyCommand}
                          </SharedButton>
                        </>
                      ) : (
                        <>
                          <code
                            dir="ltr"
                            className="break-all font-brand-mono text-sm md:text-base"
                          >
                            https://api.devnet.solana.com
                          </code>
                          <SharedButton
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() =>
                              copyEndpoint(
                                "devnet",
                                "https://api.devnet.solana.com",
                              )
                            }
                            aria-label={`${copied === "devnet" ? copy.copied : copy.copy} ${copy.devnet}`}
                            className={rpcButton.outline}
                          >
                            {copied === "devnet" ? copy.copied : copy.copy}
                          </SharedButton>
                        </>
                      )}
                    </div>
                  )}
                  <a
                    href={selected.href}
                    className={`mt-6 inline-flex items-center gap-2 text-base font-medium text-white underline decoration-white/40 underline-offset-[6px] hover:decoration-white ${focus}`}
                  >
                    {selected.action}
                    <SelectedArrow className="size-4" aria-hidden="true" />
                  </a>
                </div>
                <div className="grid content-start gap-8 sm:grid-cols-2">
                  {(
                    [
                      [
                        copy.useFor,
                        copy.pathUse[path],
                        "bg-nd-highlight-green",
                      ],
                      [
                        copy.keepInMind,
                        copy.pathWatch[path],
                        "bg-nd-mid-em-text",
                      ],
                    ] as const
                  ).map(([label, items, marker]) => (
                    <div key={label}>
                      <h3 className="border-b border-nd-border-light pb-3 text-sm font-medium text-white">
                        {label}
                      </h3>
                      <ul className="mt-4 space-y-3">
                        {items.map((item) => (
                          <li key={item} className="flex gap-3 text-base">
                            <span
                              className={`mt-2.5 size-1.5 shrink-0 rounded-full ${marker}`}
                              aria-hidden="true"
                            />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </Tabs.Content>
            ))}
          </Container>
        </section>
      </Tabs.Root>

      <section
        id="public-endpoints"
        className="scroll-mt-24 border-b border-nd-border-light"
        aria-labelledby="endpoints-heading"
      >
        <Container className="py-14 md:py-20 xl:py-24">
          <div className={`grid gap-y-6 ${split}`}>
            <h2 id="endpoints-heading" className="nd-heading-l">
              {copy.endpointsTitle}
            </h2>
            <p className="nd-body-l max-w-xl text-nd-mid-em-text xl:pt-3">
              {copy.endpointsBody}
            </p>
          </div>

          <ul className="mt-10 border-t border-nd-border-prominent md:mt-14">
            {endpoints.map(({ id, url, Icon }) => (
              <li
                key={id}
                className={`grid gap-y-3 border-b border-nd-border-light py-5 md:grid-cols-[200px_minmax(0,1fr)] md:items-center md:gap-x-10 ${split}`}
              >
                <div className="flex gap-3">
                  <Icon
                    pack="filled"
                    aria-hidden="true"
                    className="mt-0.5 size-5 shrink-0 text-nd-highlight-green"
                  />
                  <div>
                    <strong className="nd-body-m block font-medium">
                      {copy[id]}
                    </strong>
                    <span className="block text-sm leading-snug text-nd-mid-em-text">
                      {copy.purposes[id]}
                    </span>
                  </div>
                </div>
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-3">
                  <code
                    dir="ltr"
                    className="w-full min-w-0 break-all font-brand-mono text-sm text-white sm:w-auto md:text-base"
                  >
                    {url}
                  </code>
                  <SharedButton
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => copyEndpoint(id, url)}
                    className={`gap-2 ${rpcButton.outline}`}
                    aria-label={`${copied === id ? copy.copied : copy.copy} ${copy[id]}`}
                  >
                    {copied === id ? (
                      <Check
                        pack="filled"
                        aria-hidden="true"
                        className="size-4 shrink-0"
                      />
                    ) : (
                      <Copy
                        pack="filled"
                        aria-hidden="true"
                        className="size-4 shrink-0"
                      />
                    )}
                    {copied === id ? copy.copied : copy.copy}
                  </SharedButton>
                </div>
              </li>
            ))}
          </ul>
          <p className="sr-only" role="status" aria-live="polite">
            {copyAnnouncement}
          </p>
          {copyError && (
            <p className="mt-4 text-sm text-nd-mid-em-text">
              {copy.copyFailed}: {copy[copyError]}. {copy.copyManually}
            </p>
          )}

          <div className={`mt-10 grid gap-y-10 md:mt-14 ${split}`}>
            <div className="flex flex-col border border-nd-border-light">
              <h3 className="border-b border-nd-border-light px-5 py-4 text-base font-medium">
                {copy.limitsTitle}
              </h3>
              <dl className="grid flex-1 grid-cols-2 gap-px border-b border-nd-border-light bg-nd-border-light md:grid-cols-4 xl:grid-cols-2">
                {limits.map(({ id, value }) => (
                  <div
                    key={id}
                    className="flex flex-col-reverse justify-end bg-nd-bg p-5"
                  >
                    <dt className="mt-1 text-sm leading-snug text-nd-mid-em-text">
                      {copy.limits[id]}
                    </dt>
                    <dd className="text-2xl font-medium tracking-tight md:text-[28px]">
                      <span dir="ltr">{value}</span>
                    </dd>
                  </div>
                ))}
              </dl>
              <div className="px-5 py-4">
                <p className="text-sm text-nd-mid-em-text">{copy.limitsNote}</p>
                <a
                  href={localizeRpcHref("/docs/references/clusters", locale)}
                  className={`mt-3 inline-flex items-center gap-2 text-sm text-white underline decoration-white/40 underline-offset-4 hover:decoration-white ${focus}`}
                >
                  {copy.clustersAction}
                  <ArrowRight
                    className="size-4 rtl:rotate-180"
                    aria-hidden="true"
                  />
                </a>
              </div>
            </div>
            <TryIt copy={copy} />
          </div>
        </Container>
      </section>

      <RpcProviderDirectory copy={copy} logos={logos} links={links} />

      <section
        className="border-b border-nd-border-light"
        aria-labelledby="evaluate-heading"
      >
        <Container className={section}>
          <div>
            <h2 id="evaluate-heading" className="nd-heading-l max-w-[700px]">
              {copy.evaluateTitle}
            </h2>
            <p className="nd-body-l !mt-6 max-w-xl text-nd-mid-em-text">
              {copy.evaluateBody}
            </p>
          </div>
          <div>
            <ol className="grid border-l border-t border-nd-border-light md:grid-cols-2">
              {(
                [
                  [copy.methods, CodeAlt],
                  [copy.regions, Globe],
                  [copy.reliability, Shield],
                  [copy.credentials, Key],
                ] as const
              ).map(([item, Icon]) => (
                <li
                  key={item}
                  className="flex gap-4 border-b border-r border-nd-border-light p-6"
                >
                  <Icon
                    pack="filled"
                    aria-hidden="true"
                    className="mt-0.5 size-5 shrink-0 text-nd-highlight-green"
                  />
                  <p className="nd-body-m">{item}</p>
                </li>
              ))}
            </ol>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              {[
                [copy.guide, "/docs/rpc/providers"],
                [copy.reference, "/docs/rpc"],
                [copy.readiness, "/docs/tools/production-readiness"],
              ].map(([label, href]) => (
                <a
                  key={href}
                  href={localizeRpcHref(href, locale)}
                  className={`text-base font-medium text-white underline decoration-white/40 underline-offset-[6px] hover:decoration-white ${focus}`}
                >
                  {label}
                </a>
              ))}
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
}

function TryIt({ copy }: { copy: RpcCopy }) {
  const locale = useLocale();
  const [active, setActive] = useState(0);
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const snippet = snippets[active];
  useEffect(() => {
    if (status === "idle") return;
    const timer = setTimeout(() => setStatus("idle"), COPIED_MS);
    return () => clearTimeout(timer);
  }, [status]);
  const select = (index: number) => {
    setActive(index);
    setStatus("idle");
  };
  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setStatus("copied");
    } catch {
      setStatus("failed");
    }
  };

  return (
    <Tabs.Root
      dir={locale === "ar" ? "rtl" : "ltr"}
      value={snippet.id}
      onValueChange={(id) =>
        select(snippets.findIndex((item) => item.id === id))
      }
      className="flex min-w-0 flex-col border border-nd-border-light"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-nd-border-light px-5 py-4">
        <div>
          <h3 className="text-base font-medium">{copy.tryTitle}</h3>
          <p className="mt-1 text-sm text-nd-mid-em-text">{copy.tryBody}</p>
        </div>
        <div className="flex min-w-0 flex-wrap items-center gap-2">
          <Tabs.List
            aria-label={copy.tryTitle}
            className="flex rounded-full border border-nd-border-prominent p-1"
          >
            {snippets.map((item) => (
              <Tabs.Trigger
                key={item.id}
                value={item.id}
                className={`min-h-9 rounded-full px-3 py-1 font-brand-mono text-xs text-nd-mid-em-text hover:text-white data-[state=active]:!bg-white data-[state=active]:text-black ${focus}`}
              >
                <bdi dir="ltr">{item.label}</bdi>
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          <SharedButton
            type="button"
            variant="ghost"
            size="sm"
            onClick={copyCode}
            className={rpcButton.outline}
          >
            {status === "copied"
              ? copy.copied
              : status === "failed"
                ? copy.copyCodeFailed
                : copy.copyCode}
          </SharedButton>
        </div>
      </div>
      {snippets.map((item) => (
        <Tabs.Content
          key={item.id}
          value={item.id}
          className={`min-w-0 ${focus}`}
        >
          <pre
            dir="ltr"
            className="overflow-x-auto p-5 text-left font-brand-mono text-[13px] leading-relaxed text-white"
          >
            <code>{snippet.code}</code>
          </pre>
          <div className="border-t border-nd-border-light px-5 py-4">
            <p className="text-xs text-nd-mid-em-text">{copy.tryResponse}</p>
            <pre
              dir="ltr"
              className="text-left mt-2 overflow-x-auto font-brand-mono text-[13px] text-nd-highlight-green"
            >
              <code>{snippet.response}</code>
            </pre>
          </div>
        </Tabs.Content>
      ))}
      <p className="sr-only" role="status" aria-live="polite">
        {status === "copied"
          ? copy.copied
          : status === "failed"
            ? copy.copyCodeFailed
            : ""}
      </p>
    </Tabs.Root>
  );
}
