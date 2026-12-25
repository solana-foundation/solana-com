"use client";

import { useEffect, useRef } from "react";
import {
  STAGE_COLORS,
  type FlowStage,
  type SceneEnd,
  type SceneEnds,
} from "@/data/agents";

/**
 * What the scene shows, left to right and top to bottom:
 * - two endpoints on a wire: agents are discs, services are tiles, and each
 *   is generated from its id so the same party looks the same on every path
 * - a paywall in front of the right endpoint on paid flows
 * - a strip of Solana blocks below, where the payment settles
 */

/** The short code each packet carries, drawn in the 3x5 pixel font below. */
const STAGE_TAGS: Record<FlowStage, string> = {
  request: "GET",
  challenge: "402",
  payment: "PAY",
  success: "200",
};

const GLYPHS: Record<string, readonly string[]> = {
  A: ["111", "101", "111", "101", "101"],
  E: ["111", "100", "110", "100", "111"],
  G: ["111", "100", "101", "101", "111"],
  L: ["100", "100", "100", "100", "111"],
  N: ["111", "101", "101", "101", "101"],
  O: ["111", "101", "101", "101", "111"],
  P: ["111", "101", "111", "100", "100"],
  S: ["111", "100", "111", "001", "111"],
  T: ["111", "010", "010", "010", "010"],
  Y: ["101", "101", "010", "010", "010"],
  "0": ["111", "101", "101", "101", "111"],
  "2": ["111", "001", "111", "100", "111"],
  "4": ["101", "101", "111", "001", "001"],
};

const TRAVEL_MS = 1100;
const PAUSE_MS = 380;
const HOLD_MS = 1800;
const STAGE_MS = TRAVEL_MS + PAUSE_MS;
/** The scene redraws on a fixed tick so motion steps like a sprite. */
const TICK_MS = 50;
/** Endpoints sway on a slower beat than packets move; they keep their look. */
const AVATAR_BEAT_MS = 170;
/** Endpoint width in cells. Even, so it centres on a cell edge. */
const AVATAR = 16;
const RADIUS = AVATAR / 2;
const TAG_WIDTH = 13;
const TAG_HEIGHT = 7;
const GATE_HALF = 4;
const BLOCK = 5;
const BLOCK_PITCH = 7;
/** The block strip advances one cell per step. */
const LEDGER_STEP_MS = 220;
const LEDGER_LABEL = "SOLANA";
const STAR_COUNT = 40;
/** The paid request waits at the paywall, then crosses once it opens. */
const CROSSING = 0.25;
/** The payment travels the wire, then drops to the block strip. */
const DROP_AT = 0.55;

const PALETTE = [
  "#9945ff",
  "#14f195",
  "#00c2ff",
  "#ffb547",
  "#ff5fa2",
  "#5b2bd6",
  "#0b6b5a",
  "#f4f1ff",
];

type Shape = {
  angle: number;
  distance: number;
  rotation: number;
  spin: number;
  orbit: number;
};
type Avatar = { colors: string[]; shapes: Shape[]; kind: SceneEnd["kind"] };
type Point = { x: number; y: number };
type Particle = Point & {
  vx: number;
  vy: number;
  life: number;
  color: string;
};

function seededRandom(seed: string) {
  let state = 2166136261;
  for (let i = 0; i < seed.length; i += 1) {
    state = Math.imul(state ^ seed.charCodeAt(i), 16777619);
  }
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A jazzicon-style identity: a base colour under four offset squares. */
function makeAvatar({ id, kind }: SceneEnd): Avatar {
  const random = seededRandom(id);
  const colors = [...PALETTE];
  for (let i = colors.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [colors[i], colors[j]] = [colors[j]!, colors[i]!];
  }
  const shapes = Array.from({ length: 4 }, (_, i) => ({
    angle: random() * Math.PI * 2,
    distance: RADIUS * (0.35 + 0.3 * i + 0.3 * random()),
    rotation: random() * Math.PI,
    spin: (random() < 0.5 ? -1 : 1) * (0.05 + random() * 0.08),
    orbit: (random() < 0.5 ? -1 : 1) * (0.02 + random() * 0.04),
  }));
  return { colors: colors.slice(0, 5), shapes, kind };
}

/** Distance in cells from the endpoint's edge; negative inside it. */
function edgeDistance(kind: SceneEnd["kind"], px: number, py: number) {
  if (kind === "agent") return Math.hypot(px, py) - RADIUS;
  const corner = 3;
  const qx = Math.abs(px) - (RADIUS - corner);
  const qy = Math.abs(py) - (RADIUS - corner);
  return (
    Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) +
    Math.min(Math.max(qx, qy), 0) -
    corner
  );
}

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * Draws the request/payment loop between two endpoints and reports the
 * active stage through `onStage`. Changing `stages`, `ends`, or `replayKey`
 * restarts the loop. With `still`, it draws one finished frame and never
 * animates.
 */
export default function FlowScene({
  stages,
  ends,
  replayKey,
  still,
  onStage,
}: {
  stages: readonly FlowStage[];
  ends: SceneEnds;
  replayKey: number;
  still: boolean;
  onStage: (index: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stagesRef = useRef(stages);
  const endsRef = useRef(ends);
  const startRef = useRef(0);
  const onStageRef = useRef(onStage);
  const restartRef = useRef<() => void>(() => {});
  onStageRef.current = onStage;

  useEffect(() => {
    stagesRef.current = stages;
    endsRef.current = ends;
    startRef.current = performance.now();
    restartRef.current();
  }, [stages, ends, replayKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let cols = 0;
    let rows = 0;
    let wireY = 0;
    let nodeX: [number, number] = [0, 0];
    let gateX = 0;
    let ledgerTop = 0;
    let ledgerLeft = 0;
    let ledgerRight = 0;
    let stars: (Point & { phase: number; color: string })[] = [];
    let avatars: [Avatar, Avatar] = [
      makeAvatar(endsRef.current[0]),
      makeAvatar(endsRef.current[1]),
    ];
    let particles: Particle[] = [];
    /** Blocks that hold a settled payment, by block number. */
    let settled = new Map<number, number>();
    const pulse = [0, 0];
    const beat = [0, 0];
    let gateOpen = false;
    let gateFlash = 0;
    let lastStage = -2;
    let lastCycle = -1;
    let started = -1;
    let arrived = -1;
    let lastTick = -1;
    let lastNow = 0;

    function layout() {
      const width = canvas!.clientWidth;
      const height = canvas!.clientHeight;
      if (!width || !height) return false;
      // Bigger cells from the md breakpoint, where the labels sit lower.
      const cell = window.innerWidth >= 768 ? 5 : 4;
      cols = Math.floor(width / cell);
      rows = Math.floor(height / cell);
      canvas!.width = cols;
      canvas!.height = rows;
      // Endpoints sit at 20% and 80% of the width and 40% of the height,
      // under the HTML labels.
      wireY = Math.round(rows * 0.4);
      nodeX = [Math.round(cols * 0.2), Math.round(cols * 0.8)];
      gateX = nodeX[1] - RADIUS - 6;
      ledgerTop = rows - BLOCK - 3;
      ledgerLeft = Math.round(cols * 0.06);
      ledgerRight = Math.round(cols * 0.94);
      const random = seededRandom(`stars:${cols}x${rows}`);
      stars = Array.from({ length: STAR_COUNT }, () => ({
        x: Math.floor(random() * cols),
        y: Math.floor(random() * (ledgerTop - 2)),
        phase: Math.floor(random() * 16),
        color: "#ffffff",
      }));
      return true;
    }

    function resetCycle() {
      started = -1;
      arrived = -1;
      gateOpen = false;
      gateFlash = 0;
    }

    function reset() {
      avatars = [
        makeAvatar(endsRef.current[0]),
        makeAvatar(endsRef.current[1]),
      ];
      particles = [];
      settled = new Map();
      pulse[0] = pulse[1] = 0;
      lastStage = -2;
      lastCycle = -1;
      lastTick = -1;
      resetCycle();
    }

    function fill(
      x: number,
      y: number,
      color: string,
      alpha = 1,
      width = 1,
      height = width,
    ) {
      ctx!.globalAlpha = alpha;
      ctx!.fillStyle = color;
      ctx!.fillRect(x, y, width, height);
    }

    function drawText(
      text: string,
      x: number,
      y: number,
      color: string,
      a = 1,
    ) {
      [...text].forEach((char, index) => {
        GLYPHS[char]?.forEach((row, j) => {
          [...row].forEach((bit, i) => {
            if (bit === "1") fill(x + index * 4 + i, y + j, color, a);
          });
        });
      });
    }

    function drawStars(tick: number) {
      for (const star of stars) {
        const lit = (Math.floor(tick / 4) + star.phase) % 16 < 11;
        fill(star.x, star.y, star.color, lit ? 0.2 : 0.06);
      }
    }

    const insideAvatar = (x: number, y: number) =>
      avatars.some(
        (avatar, index) =>
          edgeDistance(avatar.kind, x + 0.5 - nodeX[index]!, y + 0.5 - wireY) <
          2.5,
      );

    /** The wire's dashes march the way the current packet travels. */
    function drawWire(direction: number, march: number, paid: boolean) {
      for (let x = nodeX[0] + RADIUS + 3; x < nodeX[1] - RADIUS - 2; x += 1) {
        if ((((x - direction * march) % 4) + 4) % 4 >= 2) continue;
        const blocked = paid && !gateOpen && x > gateX;
        fill(x, wireY, "#ffffff", blocked ? 0.1 : 0.32);
      }
    }

    /** The paywall: shut and amber until the payment settles, then open. */
    function drawGate() {
      const color = gateOpen ? STAGE_COLORS.success : STAGE_COLORS.challenge;
      const alpha = gateOpen ? 0.55 : 0.6 + 0.4 * gateFlash;
      const gap = gateOpen ? 3 : 0;
      const shake = gateFlash > 0.5 ? 1 : 0;
      fill(gateX - 1 + shake, wireY - GATE_HALF - gap, color, alpha, 2, 4);
      fill(gateX - 1 + shake, wireY + 1 + gap, color, alpha, 2, 4);
      if (!gateOpen) fill(gateX - 1 + shake, wireY, color, alpha, 2, 1);
      // The line the payment follows down to the block it settles in.
      for (let y = wireY + GATE_HALF + gap + 3; y < ledgerTop - 1; y += 2) {
        fill(gateX, y, "#ffffff", 0.14);
      }
    }

    const ledgerStep = (now: number) => Math.floor(now / LEDGER_STEP_MS);
    const blockX = (block: number, step: number) =>
      ledgerRight -
      BLOCK -
      (Math.floor(step / BLOCK_PITCH) - block) * BLOCK_PITCH -
      (step % BLOCK_PITCH);
    /** The block passing under the paywall right now. */
    const blockAtGate = (step: number) =>
      Math.floor(step / BLOCK_PITCH) -
      Math.round(
        (ledgerRight - BLOCK - (step % BLOCK_PITCH) - (gateX - 2)) /
          BLOCK_PITCH,
      );

    function drawLedger(now: number, tick: number) {
      const step = ledgerStep(now);
      const head = Math.floor(step / BLOCK_PITCH);
      const firstX = ledgerLeft + LEDGER_LABEL.length * 4 + 2;
      drawText(LEDGER_LABEL, ledgerLeft, ledgerTop, "#ffffff", 0.45);
      for (let block = head; ; block -= 1) {
        const x = blockX(block, step);
        if (x < firstX) break;
        const settledAt = settled.get(block);
        if (settledAt !== undefined) {
          const confirmed = now - settledAt > 300;
          fill(
            x,
            ledgerTop,
            confirmed ? STAGE_COLORS.success : STAGE_COLORS.payment,
            1,
            BLOCK,
          );
          if (confirmed) {
            // A tick marks the confirmed payment.
            fill(x + 1, ledgerTop + 2, "#000000", 0.8);
            fill(x + 2, ledgerTop + 3, "#000000", 0.8);
            fill(x + 3, ledgerTop + 2, "#000000", 0.8);
            fill(x + 3, ledgerTop + 1, "#000000", 0.8);
          }
          continue;
        }
        // The newest block blinks while it is being produced.
        const forming = block === head && tick % 8 < 4;
        const alpha = forming ? 0.5 : 0.2;
        fill(x, ledgerTop, "#ffffff", alpha, BLOCK, 1);
        fill(x, ledgerTop + BLOCK - 1, "#ffffff", alpha, BLOCK, 1);
        fill(x, ledgerTop + 1, "#ffffff", alpha, 1, BLOCK - 2);
        fill(x + BLOCK - 1, ledgerTop + 1, "#ffffff", alpha, 1, BLOCK - 2);
      }
      for (const block of settled.keys()) {
        if (blockX(block, step) < firstX) settled.delete(block);
      }
    }

    function drawAvatar(index: number, color: string) {
      const avatar = avatars[index]!;
      const step = Math.floor(beat[index]! / AVATAR_BEAT_MS);
      const left = nodeX[index]! - RADIUS;
      const top = wireY - RADIUS;
      const glow = pulse[index]!;

      for (let j = -3; j < AVATAR + 3; j += 1) {
        for (let i = -3; i < AVATAR + 3; i += 1) {
          const px = i + 0.5 - RADIUS;
          const py = j + 0.5 - RADIUS;
          const edge = edgeDistance(avatar.kind, px, py);

          if (edge >= 0) {
            // One-cell outline, lit in the stage colour while it pulses.
            if (edge >= 1 && edge < 2) {
              fill(
                left + i,
                top + j,
                glow > 0.05 ? color : "#ffffff",
                0.22 + 0.78 * glow,
              );
            }
            continue;
          }

          let cellColor = avatar.colors[0]!;
          for (let s = avatar.shapes.length - 1; s >= 0; s -= 1) {
            const shape = avatar.shapes[s]!;
            const angle = shape.angle + Math.sin(step * shape.orbit * 5) * 0.14;
            const dx = px - Math.cos(angle) * shape.distance;
            const dy = py - Math.sin(angle) * shape.distance;
            const rotation = -(
              shape.rotation +
              Math.sin(step * shape.spin * 3) * 0.2
            );
            const qx = dx * Math.cos(rotation) - dy * Math.sin(rotation);
            const qy = dx * Math.sin(rotation) + dy * Math.cos(rotation);
            if (Math.abs(qx) <= RADIUS && Math.abs(qy) <= RADIUS) {
              cellColor = avatar.colors[s + 1]!;
              break;
            }
          }
          fill(left + i, top + j, cellColor);

          // Dithered shadow on the lower right gives the shape some volume.
          const shade = Math.hypot(px + RADIUS * 0.35, py + RADIUS * 0.35);
          if (
            shade > RADIUS * 1.12 ||
            (shade > RADIUS * 0.92 && (i + j) % 2 === 0)
          ) {
            fill(left + i, top + j, "#000000", 0.3);
          }
        }
      }
    }

    function drawTag(stage: FlowStage, x: number) {
      const left = Math.max(
        1,
        Math.min(cols - TAG_WIDTH - 1, x - Math.floor(TAG_WIDTH / 2)),
      );
      const top = Math.max(0, wireY - 4 - TAG_HEIGHT);
      fill(left, top, STAGE_COLORS[stage], 1, TAG_WIDTH, TAG_HEIGHT);
      drawText(STAGE_TAGS[stage], left + 1, top + 1, "#000000");
    }

    /** A message on the wire: a head, a short trail, and its code. */
    function drawMessage(
      stage: FlowStage,
      from: number,
      to: number,
      t: number,
    ) {
      const color = STAGE_COLORS[stage];
      const direction = Math.sign(to - from);
      const x = Math.round(from + (to - from) * t);
      for (let i = 4; i >= 1; i -= 1) {
        const trailX = x - direction * (i * 2 + 1);
        if ((trailX - from) * direction < 0) continue;
        if (!insideAvatar(trailX, wireY)) {
          fill(trailX, wireY, color, 0.7 * (1 - i / 5));
        }
      }
      if (insideAvatar(x, wireY)) return;
      fill(x - 1, wireY - 1, color, 1, 3);
      fill(x, wireY, "#000000", 0.55);
      drawTag(stage, x);
    }

    /** The response body: a run of data blocks behind the status code. */
    function drawStream(from: number, to: number, t: number) {
      const color = STAGE_COLORS.success;
      const direction = Math.sign(to - from);
      const span = Math.abs(to - from);
      for (let i = 0; i < 6; i += 1) {
        const x = Math.round(from + direction * (span * t * 1.25 - i * 4));
        if ((x - from) * direction < 0 || (to - x) * direction < 0) continue;
        if (insideAvatar(x, wireY)) continue;
        fill(x - 1, wireY - 1, color, i === 0 ? 1 : 0.85 - i * 0.1, 2, 3);
        if (i === 0) drawTag("success", x);
      }
    }

    /** A coin that spins as it moves, like a sprite sheet would. */
    function drawCoin(x: number, y: number, tick: number, tagged: boolean) {
      const halfWidth = [2, 1, 0, 1][Math.floor(tick / 2) % 4]!;
      [1, 2, 2, 2, 1].forEach((rowHalf, j) => {
        const half = Math.min(rowHalf, halfWidth);
        fill(x - half, y - 2 + j, STAGE_COLORS.payment, 1, half * 2 + 1, 1);
      });
      if (halfWidth > 0) fill(x - 1, y - 1, "#ffffff", 0.8, 1, 2);
      if (tagged) drawTag("payment", x);
    }

    function burst(x: number, y: number, radius: number, color: string) {
      const count = 12;
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
        const speed = 0.6 + Math.random() * 0.8;
        particles.push({
          x: x + Math.cos(angle) * radius,
          y: y + Math.sin(angle) * radius,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          color,
        });
      }
    }

    function settle(now: number) {
      const step = ledgerStep(now);
      const block = blockAtGate(step);
      settled.set(block, now);
      gateOpen = true;
      burst(
        blockX(block, step) + 2,
        ledgerTop + 2,
        BLOCK,
        STAGE_COLORS.success,
      );
    }

    function onArrival(stage: FlowStage, paid: boolean, now: number) {
      if (stage === "request") {
        if (paid) gateFlash = 1;
        else pulse[1] = 1;
      } else if (stage === "challenge") {
        pulse[0] = 1;
      } else if (stage === "payment") {
        settle(now);
        pulse[1] = 1;
      } else {
        pulse[0] = 1;
        burst(nodeX[0], wireY, RADIUS + 2, STAGE_COLORS.success);
      }
    }

    function drawStill() {
      const current = stagesRef.current;
      const paid = current.includes("challenge");
      if (paid && settled.size === 0) {
        settled.set(blockAtGate(0), -1000);
      }
      gateOpen = true;
      ctx!.clearRect(0, 0, cols, rows);
      drawStars(0);
      drawWire(1, 0, paid);
      if (paid) drawGate();
      // A fixed clock keeps the strip, and the settled block, in place.
      drawLedger(0, 4);
      drawAvatar(0, "#ffffff");
      drawAvatar(1, "#ffffff");
      ctx!.globalAlpha = 1;
      if (lastStage !== current.length - 1) {
        lastStage = current.length - 1;
        onStageRef.current(lastStage);
      }
    }

    function draw(now: number) {
      if (!cols) return;
      if (still) {
        drawStill();
        return;
      }

      const tick = Math.floor(now / TICK_MS);
      if (tick === lastTick) return;
      const delta = lastTick < 0 ? TICK_MS : Math.min(200, now - lastNow);
      lastTick = tick;
      lastNow = now;

      const current = stagesRef.current;
      const paid = current.includes("challenge");
      const elapsed = Math.max(0, now - startRef.current);
      const cycle = current.length * STAGE_MS + HOLD_MS;
      const cycleNumber = Math.floor(elapsed / cycle);
      if (cycleNumber !== lastCycle) {
        lastCycle = cycleNumber;
        resetCycle();
      }
      const local = elapsed % cycle;
      const index = Math.floor(local / STAGE_MS);
      const stage = current[index];
      const last = current[current.length - 1] ?? "success";
      const within = local - index * STAGE_MS;
      const travelling = stage !== undefined && within < TRAVEL_MS;
      const outbound = stage === "request" || stage === "payment";

      if (stage) {
        if (started < index) {
          started = index;
          const source = outbound ? 0 : 1;
          pulse[source] = Math.max(pulse[source]!, 0.5);
        }
        if (index !== lastStage) {
          lastStage = index;
          onStageRef.current(index);
        }
      }

      // Arrivals are caught up, not only fired in their own pause, so a loop
      // that was paused while hidden still settles and opens the paywall.
      const reached = Math.min(
        travelling ? index - 1 : index,
        current.length - 1,
      );
      while (arrived < reached) {
        arrived += 1;
        onArrival(current[arrived]!, paid, now);
      }

      // Endpoints churn faster while they pulse.
      for (const node of [0, 1]) {
        beat[node] = beat[node]! + delta * (1 + 4 * pulse[node]!);
        pulse[node] = Math.max(0, pulse[node]! - delta / 700);
      }
      gateFlash = Math.max(0, gateFlash - delta / 500);
      particles = particles.filter((particle) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life -= 0.09;
        return particle.life > 0;
      });

      ctx!.clearRect(0, 0, cols, rows);
      drawStars(tick);
      drawWire(stage && !outbound ? -1 : 1, Math.floor(now / 90), paid);
      if (paid) drawGate();
      drawLedger(now, tick);
      for (const particle of particles) {
        fill(
          Math.round(particle.x),
          Math.round(particle.y),
          particle.color,
          particle.life,
        );
      }
      const stageColor = STAGE_COLORS[stage ?? last];
      drawAvatar(0, stageColor);
      drawAvatar(1, stageColor);

      if (stage && travelling) {
        const t = easeInOut(within / TRAVEL_MS);
        const stop = paid ? gateX - 3 : nodeX[1];
        if (stage === "request") {
          drawMessage(stage, nodeX[0], stop, t);
        } else if (stage === "challenge") {
          drawMessage(stage, stop, nodeX[0], t);
        } else if (stage === "payment") {
          if (t < DROP_AT) {
            const x = Math.round(nodeX[0] + (gateX - nodeX[0]) * (t / DROP_AT));
            if (!insideAvatar(x, wireY)) drawCoin(x, wireY, tick, true);
          } else {
            const top = wireY + GATE_HALF + 4;
            const y = Math.round(
              top + (ledgerTop - 3 - top) * ((t - DROP_AT) / (1 - DROP_AT)),
            );
            drawCoin(gateX, y, tick, false);
          }
        } else if (paid && t < CROSSING) {
          // The request that waited at the paywall goes through.
          drawMessage("request", stop, nodeX[1], t / CROSSING);
        } else {
          const u = paid ? (t - CROSSING) / (1 - CROSSING) : t;
          drawStream(nodeX[1], nodeX[0], u);
        }
      }
      ctx!.globalAlpha = 1;
    }

    let raf = 0;
    let visible = true;
    const loop = (now: number) => {
      draw(now);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (still || raf || !visible || document.hidden) return;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const redraw = () => {
      lastTick = -1;
      draw(performance.now());
    };

    restartRef.current = () => {
      reset();
      redraw();
    };

    const resizeObserver = new ResizeObserver(() => {
      if (layout()) redraw();
    });
    resizeObserver.observe(canvas);
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting);
      if (visible) start();
      else stop();
    });
    intersectionObserver.observe(canvas);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    startRef.current = performance.now();
    reset();
    if (layout()) redraw();
    start();

    return () => {
      stop();
      restartRef.current = () => {};
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [still]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="absolute inset-0 h-full w-full [image-rendering:pixelated]"
    />
  );
}
