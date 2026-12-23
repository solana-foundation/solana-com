import React, { ComponentPropsWithoutRef } from "react";
import {
  AgBankIdAcrossConnections,
  AgBanksPerSlot,
  AgBlockLifecycle,
  AgCommitmentLevels,
  AgVotorCertificates,
  DmAccountAccess,
  DmCopyPaths,
  DnCallStacks,
  DnSignerFlow,
  FlhHandover,
  PqTxV2Layout,
  RpcDataFlow,
  RpcRequestRouting,
  TxAccountBytes,
  TxSimulationTrace,
  TxWireLayout,
} from "./diagrams";
import { FeatureActivationStatus } from "./feature-activation-status";
import { KeyFactLabel } from "./key-fact-label";
import { keyFactHint } from "@/lib/upgrades/key-facts";
import type { UpgradeDiagramId } from "@/lib/upgrade-diagrams";

const diagramComponents = {
  "ag-bank-id-across-connections": AgBankIdAcrossConnections,
  "ag-banks-per-slot": AgBanksPerSlot,
  "ag-block-lifecycle": AgBlockLifecycle,
  "ag-commitment-levels": AgCommitmentLevels,
  "ag-votor-certificates": AgVotorCertificates,
  "dm-account-access": DmAccountAccess,
  "dm-copy-paths": DmCopyPaths,
  "dn-call-stacks": DnCallStacks,
  "dn-signer-flow": DnSignerFlow,
  "flh-handover": FlhHandover,
  "pq-tx-v2-layout": PqTxV2Layout,
  "rpc-data-flow": RpcDataFlow,
  "rpc-request-routing": RpcRequestRouting,
  "tx-account-bytes": TxAccountBytes,
  "tx-simulation-trace": TxSimulationTrace,
  "tx-wire-layout": TxWireLayout,
} satisfies Record<UpgradeDiagramId, React.ComponentType>;

export function UpgradeDiagram({ diagram }: { diagram: UpgradeDiagramId }) {
  if (!diagram) {
    throw new Error("An upgrade diagram must be selected");
  }
  if (!Object.hasOwn(diagramComponents, diagram)) {
    throw new Error(`Unknown upgrade diagram: ${diagram}`);
  }
  const Diagram = diagramComponents[diagram];
  return <Diagram />;
}

export function StatusBadge({
  children,
  color = "green",
}: {
  children: React.ReactNode;
  color?: "green" | "yellow" | "red" | "purple";
}) {
  const colorMap: Record<string, string> = {
    green: "bg-[#14F195]/10 border-[#14F195]/30 text-[#14F195]",
    yellow: "bg-yellow-500/10 border-yellow-500/30 text-yellow-400",
    red: "bg-red-500/10 border-red-500/30 text-red-400",
    purple: "bg-purple-500/10 border-purple-500/30 text-purple-400",
  };
  return (
    <span
      className={`inline-block text-xs px-3 py-1 rounded-full border font-medium ${colorMap[color]}`}
    >
      {children}
    </span>
  );
}

export function StatusBadgeGroup({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-wrap items-center gap-2 mb-6">{children}</div>
  );
}

export function MetricCard({ value, label }: { value: string; label: string }) {
  return (
    <div className="relative bg-gradient-to-br from-white/5 to-white/[0.02] rounded-lg p-6 border border-white/10">
      <div className="text-4xl font-bold bg-gradient-to-r from-[#14F195] to-[#9945FF] bg-clip-text text-transparent mb-2">
        {value}
      </div>
      <div className="text-sm text-gray-400">{label}</div>
    </div>
  );
}

export function MetricCardGroup({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 mb-10">
      {children}
    </div>
  );
}

export function AudienceGroup({ children }: { children: React.ReactNode }) {
  return (
    <div className="my-8 divide-y divide-white/10 rounded-lg border border-white/10 overflow-hidden">
      {children}
    </div>
  );
}

export function Audience({
  id,
  title,
  summary,
  children,
}: {
  /**
   * Anchor for in-page links. Goes on the hidden content, not the summary:
   * browsers auto-open a <details> when the fragment target is inside it,
   * but not when the target is the always-visible summary itself.
   */
  id?: string;
  title: string;
  summary?: string;
  children: React.ReactNode;
}) {
  return (
    // Chrome auto-expands a <details> when the page is opened at a fragment
    // inside it, which sets `open` on the DOM before React hydrates. The
    // expansion is what we want — a "Learn more" link should land on an open
    // section — but React sees an attribute the server never rendered and
    // reports a mismatch. Nothing else here can diverge, so suppress it.
    <details
      suppressHydrationWarning
      className="group bg-white/[0.02] open:bg-white/[0.04]"
    >
      <summary className="flex cursor-pointer list-none items-baseline justify-between gap-4 px-6 py-5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="text-xl font-semibold text-white">{title}</span>
          {summary ? (
            <span className="block text-base text-gray-400 mt-1">
              {summary}
            </span>
          ) : null}
        </span>
        <span className="shrink-0 text-[#14F195] transition-transform group-open:rotate-45">
          +
        </span>
      </summary>
      <div id={id} className="scroll-mt-24 px-6 pb-2 [&>*:last-child]:mb-6">
        {children}
      </div>
    </details>
  );
}

export const upgradeMdxComponents = {
  Audience,
  AudienceGroup,
  FeatureActivationStatus,
  UpgradeDiagram,
  StatusBadge,
  StatusBadgeGroup,
  MetricCard,
  MetricCardGroup,
  h1: (props: ComponentPropsWithoutRef<"h2">) => (
    <h2
      className="text-4xl md:text-5xl font-bold mb-6 mt-12 first:mt-0"
      {...props}
    />
  ),
  h2: (props: ComponentPropsWithoutRef<"h3">) => (
    <h3 className="text-3xl md:text-4xl font-bold mb-6 mt-16" {...props} />
  ),
  h3: (props: ComponentPropsWithoutRef<"h4">) => (
    <h4 className="text-2xl md:text-3xl font-semibold mb-4 mt-12" {...props} />
  ),
  h4: (props: ComponentPropsWithoutRef<"h5">) => (
    <h5 className="text-xl md:text-2xl font-semibold mb-3 mt-8" {...props} />
  ),
  p: (props: ComponentPropsWithoutRef<"p">) => (
    <p className="text-lg text-gray-300 mb-6 leading-relaxed" {...props} />
  ),
  ul: (props: ComponentPropsWithoutRef<"ul">) => (
    <ul
      className="list-disc list-inside mb-6 space-y-3 text-gray-300 ml-4"
      {...props}
    />
  ),
  ol: (props: ComponentPropsWithoutRef<"ol">) => (
    <ol
      className="list-decimal list-inside mb-6 space-y-3 text-gray-300 ml-4"
      {...props}
    />
  ),
  li: (props: ComponentPropsWithoutRef<"li">) => (
    <li className="text-lg text-gray-300 leading-relaxed" {...props} />
  ),
  a: (props: ComponentPropsWithoutRef<"a">) => (
    <a className="text-[#14F195] hover:underline font-medium" {...props} />
  ),
  code: (props: ComponentPropsWithoutRef<"code">) => (
    <code
      className="bg-gray-800 px-2 py-1 rounded text-sm font-mono text-[#14F195]"
      {...props}
    />
  ),
  pre: (props: ComponentPropsWithoutRef<"pre">) => (
    <pre
      className="bg-gray-900 p-6 rounded-lg overflow-x-auto mb-6 border border-white/10"
      {...props}
    />
  ),
  table: (props: ComponentPropsWithoutRef<"table">) => (
    <div className="overflow-x-auto mb-8">
      <table
        className="w-full border-collapse border border-white/10 rounded-lg"
        {...props}
      />
    </div>
  ),
  thead: (props: ComponentPropsWithoutRef<"thead">) => (
    <thead className="bg-gray-900" {...props} />
  ),
  tbody: (props: ComponentPropsWithoutRef<"tbody">) => <tbody {...props} />,
  tr: (props: ComponentPropsWithoutRef<"tr">) => (
    <tr className="border-b border-white/10" {...props} />
  ),
  th: (props: ComponentPropsWithoutRef<"th">) => (
    <th
      className="px-6 py-4 text-left text-sm font-semibold text-white"
      {...props}
    />
  ),
  td: ({ children, ...props }: ComponentPropsWithoutRef<"td">) => {
    const hint = typeof children === "string" ? keyFactHint(children) : null;
    return (
      <td className="px-6 py-4 text-base text-gray-300" {...props}>
        {hint && typeof children === "string" ? (
          <KeyFactLabel label={children.trim()} hint={hint} />
        ) : (
          children
        )}
      </td>
    );
  },
  hr: (props: ComponentPropsWithoutRef<"hr">) => (
    <hr className="my-12 border-white/20" {...props} />
  ),
  blockquote: (props: ComponentPropsWithoutRef<"blockquote">) => (
    <blockquote
      className="border-l-4 border-[#14F195] pl-6 italic text-gray-400 my-8 text-lg"
      {...props}
    />
  ),
  strong: (props: ComponentPropsWithoutRef<"strong">) => (
    <strong className="font-semibold text-white" {...props} />
  ),
  em: (props: ComponentPropsWithoutRef<"em">) => (
    <em className="italic text-gray-200" {...props} />
  ),
};
