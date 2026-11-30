import { useTranslations } from "next-intl";
import { ArrowUpRight } from "@boxicons/react/ArrowUpRight";
import { cn } from "@/lib/utils";
import type { SupportedClient } from "@/lib/upgrades/group-by-release";
import { toClientVersionKey } from "@/lib/upgrades/filter-groups";

/**
 * Lists the client releases that support a protocol version. Clients are
 * free-form content entries, so a new validator client shows up here as soon
 * as an editor adds it to the protocol version record.
 */
export function SupportedClients({
  clients,
  selectedClient = "all",
  selectedClientVersion = "all",
  className,
}: {
  clients: SupportedClient[];
  selectedClient?: string;
  selectedClientVersion?: string;
  className?: string;
}) {
  const t = useTranslations("upgrades.clients");

  if (clients.length === 0) {
    return null;
  }

  const hasFilter = selectedClient !== "all" || selectedClientVersion !== "all";

  return (
    <div className={className}>
      <h3 className="m-0 mb-2.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-white/50">
        {t("title")}
      </h3>
      <ul className="m-0 flex list-none flex-wrap gap-2 p-0">
        {clients.map((client) => {
          const isMatched =
            selectedClientVersion !== "all"
              ? Boolean(client.version) &&
                toClientVersionKey(client.name, client.version) ===
                  selectedClientVersion
              : selectedClient !== "all" && client.name === selectedClient;

          const content = (
            <>
              <span className="font-semibold text-white">{client.name}</span>
              <span
                className={cn(
                  "tabular-nums",
                  client.version ? "text-white/70" : "text-white/40",
                )}
              >
                {client.version || t("versionTba")}
              </span>
              {client.url && (
                <ArrowUpRight
                  aria-hidden="true"
                  className="size-3.5 text-white/50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#14F195]"
                />
              )}
            </>
          );
          const itemClassName = cn(
            "group inline-flex max-w-full flex-wrap items-center gap-2 rounded-lg border px-3 py-1.5 text-[13.5px] transition-colors",
            isMatched
              ? "border-[#14F195] bg-[#14F195]/10"
              : "border-white/10 bg-black/30",
            hasFilter && !isMatched && "opacity-55",
          );

          return (
            <li
              className="min-w-0 max-w-full break-words"
              key={`${client.name}-${client.version}`}
              data-highlighted={isMatched ? "true" : undefined}
            >
              {client.url ? (
                <a
                  href={client.url}
                  target={client.url.startsWith("http") ? "_blank" : undefined}
                  rel={
                    client.url.startsWith("http")
                      ? "noopener noreferrer"
                      : undefined
                  }
                  aria-label={t("releaseNotes", {
                    client: client.name,
                    version: client.version || t("versionTba"),
                  })}
                  className={cn(
                    itemClassName,
                    "transition-colors hover:border-white/25 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14F195]",
                  )}
                >
                  {content}
                </a>
              ) : (
                <span className={itemClassName}>{content}</span>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
