"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { useTranslations } from "next-intl";
import { Check } from "@boxicons/react/Check";
import { Copy } from "@boxicons/react/Copy";
import { trackContentSelection } from "@solana-com/ui-chrome/analytics";
import { SelectionColor } from "@/component-library/selection-color";
import FlowScene from "@/components/agents/flow-scene";
import { CopyCommand } from "@/components/shared/copy-command";
import { Tabs } from "@/components/shared/tabs";
import { Link } from "@/utils/Link";
import {
  CONNECTORS,
  DEFAULT_PATH,
  LINKS,
  PATH_IDS,
  PAY_INSTALL_COMMAND,
  PROMPTS,
  SCENE_ENDS,
  STAGE_COLORS,
  getPath,
  type PathId,
} from "@/data/agents";

// LatestNews uses hooks without its own "use client"; re-exporting it from
// this client module lets the server page render it.
export { LatestNews } from "@/components/solutions/latest-news.v2";

const PLACEMENT = "agents";

function track(contentType: string, contentId: string, linkUrl?: string) {
  trackContentSelection({
    appName: "web",
    contentType,
    contentId,
    placement: PLACEMENT,
    linkUrl,
  });
}

export function PageSelectionColor() {
  return (
    <SelectionColor selectionColor="#14F195" selectionTextColor="#000000" />
  );
}

/* Page state: the selected path and prompt drive the tabs and the scene. */

type AgentsState = {
  path: PathId;
  prompt: string | null;
  replay: number;
  selectPath: (path: PathId) => void;
  selectPrompt: (prompt: string, path: PathId) => void;
};

const AgentsContext = createContext<AgentsState | null>(null);

function useAgentsState() {
  const state = useContext(AgentsContext);
  if (!state) throw new Error("useAgentsState needs AgentsStateProvider");
  return state;
}

export function AgentsStateProvider({ children }: { children: ReactNode }) {
  const [path, setPath] = useState<PathId>(DEFAULT_PATH);
  const [prompt, setPrompt] = useState<string | null>(null);
  const [replay, setReplay] = useState(0);

  const selectPath = useCallback((next: PathId) => {
    setPath(next);
    setPrompt(null);
    setReplay((n) => n + 1);
  }, []);

  const selectPrompt = useCallback((next: string, nextPath: PathId) => {
    setPath(nextPath);
    setPrompt(next);
    setReplay((n) => n + 1);
  }, []);

  const value = useMemo(
    () => ({ path, prompt, replay, selectPath, selectPrompt }),
    [path, prompt, replay, selectPath, selectPrompt],
  );

  return (
    <AgentsContext.Provider value={value}>{children}</AgentsContext.Provider>
  );
}

/* Hero path selector: tablist lives in the hero; panels span full width below. */

export function PathTablist() {
  const t = useTranslations("agents");
  const { path, selectPath } = useAgentsState();
  const buttons = useRef<(HTMLButtonElement | null)[]>([]);

  const choose = (next: PathId) => {
    selectPath(next);
    track("agents_path", next);
  };

  function onKeyDown(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    const nextIndex =
      (index + (event.key === "ArrowRight" ? 1 : -1) + PATH_IDS.length) %
      PATH_IDS.length;
    const next = PATH_IDS[nextIndex]!;
    choose(next);
    buttons.current[nextIndex]?.focus();
  }

  return (
    <div
      role="tablist"
      aria-label={t("hero.pathsLabel")}
      className="flex flex-wrap gap-2"
    >
      {PATH_IDS.map((id, index) => {
        const selected = path === id;
        return (
          <button
            key={id}
            ref={(node) => {
              buttons.current[index] = node;
            }}
            type="button"
            role="tab"
            id={`agents-path-tab-${id}`}
            aria-controls={`agents-path-panel-${id}`}
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => choose(id)}
            onKeyDown={(event) => onKeyDown(event, index)}
            className={`h-10 shrink-0 whitespace-nowrap rounded-full px-4 text-sm font-medium tracking-[-0.01em] transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nd-highlight-green md:text-base ${
              selected
                ? "!bg-white text-black hover:!bg-white/90"
                : "border border-nd-border-light !bg-white/[0.04] text-white/85 hover:border-nd-border-prominent hover:!bg-white/[0.08] hover:text-white"
            }`}
          >
            {t(`paths.${id}.label`)}
          </button>
        );
      })}
    </div>
  );
}

export function PathPanels({ panels }: { panels: Record<PathId, ReactNode> }) {
  const { path, selectPath } = useAgentsState();
  const root = useRef<HTMLDivElement>(null);
  const selectPathRef = useRef(selectPath);
  selectPathRef.current = selectPath;

  useEffect(() => {
    function selectHashTarget() {
      const target = document.getElementById(window.location.hash.slice(1));
      if (!target || !root.current) return;
      const ownPanels = root.current.querySelectorAll<HTMLElement>(
        ":scope > [role='tabpanel']",
      );
      const panel = Array.from(ownPanels).find((own) => own.contains(target));
      const matchedPath = panel?.dataset.path as PathId | undefined;
      if (matchedPath) selectPathRef.current(matchedPath);
    }
    selectHashTarget();
    window.addEventListener("hashchange", selectHashTarget);
    return () => window.removeEventListener("hashchange", selectHashTarget);
  }, []);

  return (
    <div ref={root} className="min-w-0">
      {PATH_IDS.map((id) => (
        <div
          key={id}
          role="tabpanel"
          data-path={id}
          id={`agents-path-panel-${id}`}
          aria-labelledby={`agents-path-tab-${id}`}
          hidden={path !== id}
          className="min-w-0"
        >
          {panels[id]}
        </div>
      ))}
    </div>
  );
}

/* Tracked primitives. */

export function TrackedCopyCommand({
  command,
  label,
  contentId,
  contentType = "command",
  prompt,
  wrap,
}: {
  command: string;
  label: string;
  contentId: string;
  contentType?: string;
  prompt?: string | null;
  wrap?: boolean;
}) {
  const t = useTranslations("agents.offering");
  return (
    <CopyCommand
      command={command}
      label={label}
      copyLabel={t("copy")}
      copiedLabel={t("copied")}
      prompt={prompt}
      wrap={wrap}
      variant="inline"
      onCopy={() => track(contentType, contentId)}
    />
  );
}

export function TrackedLink({
  href,
  contentId,
  className,
  children,
}: {
  href: string;
  contentId: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Link
      href={href}
      className={className}
      onClick={() => track("agents_cta", contentId, href)}
    >
      {children}
    </Link>
  );
}

/* Pay.sh connector picker: one panel per supported agent. */

export function ConnectorPicker() {
  const t = useTranslations("agents.connectors");
  return (
    <div className="flex min-w-0 flex-col gap-6">
      <div className="flex flex-col gap-2">
        <TrackedCopyCommand
          command={PAY_INSTALL_COMMAND}
          label={t("install")}
          contentId="pay_install"
        />
        <p className="m-0 text-xs leading-relaxed text-nd-mid-em-text">
          {t("installNote")}{" "}
          <TrackedLink
            href={`${LINKS.paySource}/releases/latest`}
            contentId="pay_release"
            className="text-white/90 underline decoration-white/30 underline-offset-4 transition-colors hover:text-nd-highlight-green"
          >
            {t("installLink")}
          </TrackedLink>
        </p>
      </div>
      <div className="flex flex-col gap-4">
        <Tabs
          label={t("label")}
          variant="underline"
          items={CONNECTORS.map(({ id, command }) => ({
            key: id,
            name: t(`items.${id}.name`),
            content: (
              <div className="flex flex-col gap-2 pt-1">
                <TrackedCopyCommand
                  command={command}
                  label={t("launch", { agent: t(`items.${id}.name`) })}
                  contentId={`connector_${id}`}
                />
                <p className="m-0 text-xs leading-relaxed text-nd-mid-em-text">
                  {t(`items.${id}.note`)}
                </p>
              </div>
            ),
          }))}
        />
        <p className="m-0 text-xs leading-relaxed text-nd-mid-em-text/80">
          {t("sandbox")}
        </p>
      </div>
    </div>
  );
}

/* Clean prompt rows: copying or previewing plays its flow in the scene. */

function PromptRow({
  id,
  path,
  active,
  onPreview,
  onCopySelect,
}: {
  id: string;
  path: PathId;
  active: boolean;
  onPreview: () => void;
  onCopySelect: () => void;
}) {
  const t = useTranslations("agents");
  const [copied, setCopied] = useState(false);
  const text = t(`prompts.items.${id}.text`);

  useEffect(() => {
    if (!copied) return;
    const timeout = setTimeout(() => setCopied(false), 2000);
    return () => clearTimeout(timeout);
  }, [copied]);

  const copyPrompt = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      onCopySelect();
      track("agents_prompt", id);
    } catch {
      // Clipboard access can be denied; the prompt text stays selectable.
    }
  };

  return (
    <li
      className={`flex flex-col gap-4 px-4 py-5 transition-colors md:px-5 md:py-6 lg:flex-row lg:items-center lg:gap-8 ${
        active ? "bg-white/[0.03]" : ""
      }`}
    >
      <div className="shrink-0 lg:w-56">
        <div className="flex items-center gap-2.5">
          {active && (
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full bg-nd-highlight-green"
            />
          )}
          <h3 className="m-0 font-brand text-lg font-medium tracking-[-0.02em] text-white">
            {t(`prompts.items.${id}.title`)}
          </h3>
        </div>
        <p className="m-0 mt-1 text-xs text-nd-mid-em-text">
          {t(`paths.${path}.label`)}
        </p>
      </div>
      <p className="m-0 min-w-0 flex-1 font-mono text-[13px] leading-relaxed text-white/80 md:text-sm">
        {text}
      </p>
      <div className="flex shrink-0 items-center gap-2">
        <button
          type="button"
          aria-pressed={active}
          onClick={onPreview}
          className="inline-flex items-center gap-1.5 rounded-lg border border-transparent !bg-transparent px-3 py-1.5 text-xs font-medium text-nd-mid-em-text transition-colors hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nd-highlight-green"
        >
          {t("prompts.show")}
        </button>
        <button
          type="button"
          onClick={copyPrompt}
          className="inline-flex items-center gap-1.5 rounded-lg border border-nd-border-light !bg-white/[0.04] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:border-nd-border-hovered hover:!bg-white/[0.08] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-nd-highlight-green"
        >
          {copied ? (
            <Check
              pack="filled"
              aria-hidden
              className="!size-3.5 text-nd-highlight-green"
            />
          ) : (
            <Copy
              pack="filled"
              aria-hidden
              className="!size-3.5 text-nd-mid-em-text"
            />
          )}
          <span aria-live="polite">
            {copied ? t("offering.copied") : t("offering.copy")}
          </span>
        </button>
      </div>
    </li>
  );
}

export function PromptCards() {
  const { prompt: activePrompt, selectPrompt } = useAgentsState();
  const reducedMotion = useReducedMotion();

  const previewPrompt = (id: string, path: PathId) => {
    selectPrompt(id, path);
    track("agents_prompt_flow", id);
    const flow = document.getElementById("agents-flow");
    if (flow && flow.getBoundingClientRect().top < 0) {
      flow.scrollIntoView({
        behavior: reducedMotion ? "auto" : "smooth",
        block: "nearest",
      });
    }
  };

  return (
    <ul className="m-0 list-none divide-y divide-nd-border-light overflow-hidden rounded-2xl border border-nd-border-light p-0">
      {PROMPTS.map(({ id, path }) => (
        <PromptRow
          key={id}
          id={id}
          path={path}
          active={activePrompt === id}
          onPreview={() => previewPrompt(id, path)}
          onCopySelect={() => selectPrompt(id, path)}
        />
      ))}
    </ul>
  );
}

/* The scene and its accessible overlay. */

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(query.matches);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  return reduced;
}

/** Endpoints sit at 20% and 80% of the width, matching the scene layout. */
const NODE_LEFT = ["20%", "80%"] as const;

export function FlowVisual() {
  const t = useTranslations("agents.scene");
  const tPrompts = useTranslations("agents.prompts");
  const { path, prompt, replay } = useAgentsState();
  const stages = getPath(path).flow;
  const reducedMotion = useReducedMotion();
  const [active, setActive] = useState(-1);

  useEffect(() => setActive(-1), [path, replay]);

  // Without animation, every stage reads as complete.
  const animated = !reducedMotion;
  const from = t(`paths.${path}.from`);
  const to = t(`paths.${path}.to`);

  return (
    <figure
      id="agents-flow"
      className="relative m-0 flex aspect-[16/10] min-h-[300px] w-full min-w-0 scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-nd-border-light bg-white/[0.02] sm:aspect-[16/9] xl:aspect-auto xl:h-[420px]"
      aria-label={t("label", { from, to })}
    >
      <div className="relative min-h-0 flex-1">
        {prompt && (
          <span className="pointer-events-none absolute left-4 top-3.5 z-10 rounded-full border border-nd-border-light bg-black/75 px-3 py-1 text-xs text-white/90">
            {tPrompts(`items.${prompt}.title`)}
          </span>
        )}
        <FlowScene
          stages={stages}
          ends={SCENE_ENDS[path]}
          replayKey={replay}
          still={reducedMotion}
          onStage={setActive}
        />
        {[from, to].map((label, index) => (
          <span
            key={index}
            style={{ left: NODE_LEFT[index] }}
            className="pointer-events-none absolute top-[40%] mt-12 max-w-[38%] -translate-x-1/2 text-center font-brand-mono text-[11px] uppercase leading-snug tracking-[0.12em] text-white/75 md:mt-[60px]"
          >
            {label}
          </span>
        ))}
      </div>
      <figcaption className="relative z-10 border-t border-nd-border-light bg-black/50 px-4 py-3 backdrop-blur-md md:px-5">
        <ol className="m-0 flex list-none flex-wrap items-center gap-x-5 gap-y-2 p-0">
          {stages.map((stage, index) => {
            const lit = animated ? index <= active : true;
            const current = animated && index === active;
            return (
              <li
                key={stage}
                aria-current={current ? "step" : undefined}
                className={`inline-flex items-center gap-2 font-brand-mono text-[11px] uppercase tracking-[0.08em] transition-colors ${
                  current
                    ? "text-white"
                    : lit
                      ? "text-white/80"
                      : "text-nd-mid-em-text/60"
                }`}
              >
                <span
                  aria-hidden
                  className="size-2 transition-opacity"
                  style={{
                    backgroundColor: STAGE_COLORS[stage],
                    opacity: lit ? 1 : 0.3,
                  }}
                />
                {t(`stages.${stage}`)}
              </li>
            );
          })}
        </ol>
      </figcaption>
    </figure>
  );
}
