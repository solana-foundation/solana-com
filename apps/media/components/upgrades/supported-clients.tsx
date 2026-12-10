import { useTranslations } from "next-intl";
import { ArrowUpRight } from "@boxicons/react/ArrowUpRight";
import { cn } from "@/lib/utils";
import type { SupportedClient } from "@/lib/upgrades/group-by-release";

/**
 * Lists the client releases that support a protocol version. Clients are
 * free-form content entries, so a new validator client shows up here as soon
 * as an editor adds it to the protocol version record.
 *
 * `compact` renders the list inline with a small label, for the version header
 * row on the upgrades listing.
 */
export function SupportedClients({
  clients,
  compact = false,
  className,
}: {
  clients: SupportedClient[];
  compact?: boolean;
  className?: string;
}) {
  const t = useTranslations("upgrades.clients");

  if (clients.length === 0) {
    return null;
  }

  const Label = compact ? "span" : "h3";

  return (
    <div
      className={cn(compact && "flex flex-wrap items-center gap-2", className)}
    >
      <Label
        className={cn(
          "m-0 font-semibold uppercase tracking-[0.08em] text-white/50",
          compact ? "text-[10.5px]" : "mb-2.5 text-[11px]",
        )}
      >
        {t("title")}
      </Label>
      <ul
        className={cn(
          "m-0 flex list-none flex-wrap p-0",
          compact ? "gap-1.5" : "gap-2",
        )}
      >
        {clients.map((client) => {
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
                  className={cn(
                    "text-white/50 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-[#14F195]",
                    compact ? "size-3" : "size-3.5",
                  )}
                />
              )}
            </>
          );
          const itemClassName = cn(
            "group inline-flex max-w-full flex-wrap items-center border border-white/10 bg-black/30 transition-colors",
            compact
              ? "gap-1.5 rounded-md px-2 py-0.5 text-xs"
              : "gap-2 rounded-lg px-3 py-1.5 text-[13.5px]",
          );

          return (
            <li
              className="min-w-0 max-w-full break-words"
              key={`${client.name}-${client.version}`}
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
                    "hover:border-white/25 hover:bg-white/[0.06] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#14F195]",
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
