"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import { CtaLink } from "../CtaLink";
import { LOCKUP_TAB, LOCKUP_VIEWBOX } from "../heroLockup";
import { INTRO_DONE_EVENT } from "../introEvents";
import { useReducedMotion } from "../useReducedMotion";
import type { ForgeWeld } from "./scene";
import { FINAL_PIECES } from "./pieces";

/*
 * The hero, welded. Forge flies in and welds the lock-up into being in a
 * Three.js scene behind it (forgeWeld/scene.ts); when he is done the scene
 * hands over to the SVG below, piece for piece the same picture.
 *
 * Before the scene loads, the server-drawn blueprint (the dashed outlines he
 * welds to) holds the first screen. Without script, without WebGL or with
 * reduced motion, the finished SVG shows at once.
 *
 * `?speed=2` plays it faster (or `0.5` slower). A click during the build fast
 * forwards it; a click on Forge afterwards has him re-weld a letter.
 */
const VB = LOCKUP_VIEWBOX;
const VIOLET = "#7745FF";

type Labels = {
  place: string;
  country: string;
  dateRange: string;
  year: string;
  dates: string;
  register: string;
  pending: string;
  rebuild: string;
};

/** The date as the slab sets it, one character to a square cell. */
const DATE_LINES = ["SF", "MAR 09-10", "2027"];
const CELLS = 12;

function flash(el: Element, ms: number) {
  el.setAttribute("data-lit", "");
  window.setTimeout(() => el.removeAttribute("data-lit"), ms);
}

/** The scene's own timings are leisurely; this brings the build to ~9s. */
const BASE_SPEED = 1.4;

function speedFromQuery() {
  const raw = Number(new URLSearchParams(window.location.search).get("speed"));
  return raw > 0 && raw < 20 ? raw * BASE_SPEED : BASE_SPEED;
}

export function ForgeWeldHero({
  labels,
  registerHref,
}: {
  labels: Labels;
  registerHref: string | null;
}) {
  const reduced = useReducedMotion();
  const stage = useRef<HTMLDivElement>(null);
  const poster = useRef<SVGSVGElement>(null);
  const cells = useRef<HTMLDivElement>(null);
  const weld = useRef<ForgeWeld | null>(null);
  const [run, setRun] = useState(0);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const root = stage.current;
    const section = root?.closest("section");
    if (!root || !section) return;
    let cancelled = false;

    const showPiece = (id: string, on: boolean) => {
      const el = root.querySelector<SVGElement>(`[data-piece="${id}"]`);
      if (el) el.style.visibility = on ? "" : "hidden";
    };
    const finished = () => {
      root.querySelectorAll<SVGElement>("[data-piece]").forEach((el) => {
        el.style.visibility = "";
      });
      root.style.opacity = "1";
      if (poster.current) poster.current.style.display = "none";
      root.setAttribute("data-bldr-intro-done", "");
      setReady(true);
      window.dispatchEvent(new Event(INTRO_DONE_EVENT));
    };

    if (reduced) {
      finished();
      return;
    }

    void import("./scene")
      .then(({ createForgeWeld }) => {
        if (cancelled) return;
        const created = createForgeWeld(
          {
            section,
            stage: root,
            showPiece,
            onFirstFrame: () => {
              if (poster.current) poster.current.style.display = "none";
            },
            onBuildStart: () => {
              root.removeAttribute("data-bldr-intro-done");
              setReady(false);
              root.style.opacity = "1";
            },
            onBuilt: () => {
              root.setAttribute("data-bldr-intro-done", "");
              setReady(true);
            },
          },
          { speed: speedFromQuery() },
        );
        if (!created) finished();
        weld.current = created;
      })
      .catch(finished);

    return () => {
      cancelled = true;
      weld.current?.dispose();
      weld.current = null;
    };
  }, [reduced]);

  /* The date row is dealt cell by cell; each lights as it lands. */
  useEffect(() => {
    if (!ready || reduced) return;
    const timers = [
      ...(cells.current?.querySelectorAll("[data-char]") ?? []),
    ].map((cell, i) => window.setTimeout(() => flash(cell, 60), i * 40));
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, [ready, reduced, run]);

  const lightCell = (event: PointerEvent<HTMLDivElement>) => {
    if (reduced) return;
    const cell = document
      .elementFromPoint(event.clientX, event.clientY)
      ?.closest("[data-cell]");
    if (cell) flash(cell, 90);
  };

  let dealIndex = 0;

  return (
    <>
      <div className="relative [container-type:inline-size]">
        {/* The blueprint, drawn by the server: the first screen shows what
            is about to be built while the scene loads. */}
        <svg
          ref={poster}
          aria-hidden
          data-bldr-poster
          viewBox={`0 0 ${VB.width} ${VB.height}`}
          fill="none"
          stroke="#fff"
          strokeOpacity={0.26}
          strokeDasharray="7 5"
          className="absolute inset-x-0 top-0 block h-auto w-full overflow-visible motion-reduce:hidden"
        >
          {FINAL_PIECES.map((p) => (
            <g key={p.id}>
              <path d={p.d} vectorEffect="non-scaling-stroke" />
              {p.holes && (
                <path d={p.holes} vectorEffect="non-scaling-stroke" />
              )}
            </g>
          ))}
        </svg>

        {/* The finished lock-up. Shown as is without script or with reduced
            motion; otherwise each piece appears as Forge hands it over. */}
        <div
          ref={stage}
          aria-hidden
          data-bldr-intro
          className="bldr-anim relative select-none motion-reduce:!opacity-100"
          style={{ opacity: 0 }}
        >
          <svg
            viewBox={`0 0 ${VB.width} ${VB.height}`}
            fill="none"
            className="block h-auto w-full overflow-visible"
          >
            {FINAL_PIECES.map((p) =>
              p.id === "tab" ? (
                <g key={p.id} data-piece={p.id}>
                  <path d={LOCKUP_TAB.plate} fill={VIOLET} />
                  <path d={LOCKUP_TAB.s} fill="rgb(var(--bldr-bg))" />
                </g>
              ) : (
                <path
                  key={p.id}
                  data-piece={p.id}
                  d={p.d}
                  fill={p.color === "ink" ? "rgb(var(--bldr-fg))" : VIOLET}
                  fillRule="evenodd"
                  clipRule="evenodd"
                />
              ),
            )}
          </svg>
        </div>

        {/* The caption fills the lock-up's lower-right notch from md up and
            scales with it (container units). */}
        <div
          className={`bldr-anim mt-8 flex flex-wrap gap-x-10 gap-y-4 text-[20px] leading-none tracking-[-0.022em] transition-opacity duration-[400ms] ease-linear [text-box-edge:cap_alphabetic] md:absolute md:bottom-[0.03cqw] md:left-[66.1%] md:mt-0 md:block md:whitespace-nowrap md:text-[4.234cqw] md:leading-[0.875] motion-reduce:!opacity-100 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
        >
          <p className="md:[text-box-trim:trim-start]">
            {labels.place}
            <br />
            {labels.country}
          </p>
          <p className="md:[text-box-trim:trim-end]">
            {labels.dateRange}
            <br />
            {labels.year}
          </p>
        </div>
      </div>

      {/* Phones: the buttons and the date row. */}
      <div className="md:hidden">
        <div
          className={`bldr-anim transition-opacity duration-[400ms] ease-linear motion-reduce:!opacity-100 ${
            ready ? "opacity-100" : "opacity-0"
          }`}
        >
          <div className="mt-6 flex flex-wrap gap-[10px]">
            <CtaLink
              href={registerHref}
              pendingLabel={labels.pending}
              className="h-11 bg-bldr-purple px-[22px] text-[16px] leading-none tracking-[-0.03em] text-surface"
              hoverClassName="hover:bg-[rgb(var(--bldr-btn-hover))]"
            >
              {labels.register}
            </CtaLink>
            <button
              type="button"
              onClick={() => {
                setRun((n) => n + 1);
                weld.current?.replay();
              }}
              className="btn-cut btn-ghost inline-flex h-11 items-center px-[22px] text-[16px] leading-none tracking-[-0.03em] text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-bldr-purple"
            >
              {labels.rebuild}
            </button>
          </div>
        </div>

        <div
          key={run}
          ref={cells}
          role="img"
          aria-label={labels.dates}
          onPointerMove={lightCell}
          className="mt-[5vh] grid touch-pan-y grid-cols-10 [container-type:inline-size] sm:grid-cols-12"
        >
          {DATE_LINES.flatMap((line, row) =>
            Array.from({ length: CELLS }, (_, i) => {
              const char = line[i] && line[i] !== " " ? line[i] : "";
              const delay = char ? dealIndex++ * 0.04 : 0;
              return (
                <div
                  key={`${row}-${i}`}
                  data-cell
                  data-char={char ? "" : undefined}
                  className={`group relative aspect-square shadow-[inset_0_0_0_0.5px_rgb(var(--bldr-fg)/0.22)] [perspective:400px] ${
                    i >= 10 ? "max-sm:hidden" : ""
                  }`}
                >
                  <span className="pointer-events-none absolute inset-0 bg-bldr-purple opacity-0 transition-opacity duration-[600ms] ease-linear group-data-[lit]:opacity-100 group-data-[lit]:transition-none" />
                  {char && (
                    <span
                      aria-hidden
                      className={`bldr-anim absolute inset-0 flex items-center justify-center font-display text-[9.4cqw] leading-none tracking-normal [transition:transform_0.32s_cubic-bezier(0.42,0,0.12,1)_var(--d)] group-data-[lit]:text-black motion-reduce:[transition:none] sm:text-[7.83cqw] ${
                        ready ? "" : "[transform:rotateY(-90deg)]"
                      }`}
                      style={{ ["--d" as string]: `${delay.toFixed(2)}s` }}
                    >
                      <span className="translate-y-[0.05em]">{char}</span>
                    </span>
                  )}
                </div>
              );
            }),
          )}
        </div>
      </div>
    </>
  );
}
