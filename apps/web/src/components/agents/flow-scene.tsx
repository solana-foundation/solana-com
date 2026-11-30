"use client";

import { useEffect, useRef } from "react";
import { STAGE_COLORS, type FlowStage } from "@/data/agents";

/** Requests travel left to right over the top arc; responses return below. */
const OUTBOUND: Record<FlowStage, boolean> = {
  request: true,
  challenge: false,
  payment: true,
  success: false,
};

/** The short code each packet carries, drawn in the 3x5 pixel font below. */
const STAGE_TAGS: Record<FlowStage, string> = {
  request: "GET",
  challenge: "402",
  payment: "PAY",
  success: "200",
};

const GLYPHS: Record<string, readonly string[]> = {
  G: ["111", "100", "101", "101", "111"],
  E: ["111", "100", "110", "100", "111"],
  T: ["111", "010", "010", "010", "010"],
  P: ["111", "101", "111", "100", "100"],
  A: ["111", "101", "111", "101", "101"],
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
/** Avatars repaint their shapes on a slower beat than the packet moves. */
const AVATAR_BEAT_MS = 170;
/** Avatar diameter in cells. Even, so the avatar centres on a cell edge. */
const AVATAR = 16;
const RADIUS = AVATAR / 2;
const TRAIL = 5;
const TAG_WIDTH = 13;
const TAG_HEIGHT = 7;
const STAR_COUNT = 70;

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
type Avatar = { colors: string[]; shapes: Shape[] };
type Point = { x: number; y: number };
type Particle = Point & {
  vx: number;
  vy: number;
  life: number;
  color: string;
};
type Ripple = { node: number; life: number; color: string };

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
function makeAvatar(seed: string): Avatar {
  const random = seededRandom(seed);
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
  return { colors: colors.slice(0, 5), shapes };
}

const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/**
 * Draws the request/payment loop between two pixel avatars and reports the
 * active stage through `onStage`. Each avatar is generated from `seed`, so a
 * path keeps its own pair. Changing `stages`, `seed`, or `replayKey` restarts
 * the loop. With `still`, it draws one finished frame and never animates.
 */
export default function FlowScene({
  stages,
  seed,
  replayKey,
  still,
  onStage,
}: {
  stages: readonly FlowStage[];
  seed: string;
  replayKey: number;
  still: boolean;
  onStage: (index: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stagesRef = useRef(stages);
  const seedRef = useRef(seed);
  const startRef = useRef(0);
  const onStageRef = useRef(onStage);
  const restartRef = useRef<() => void>(() => {});
  onStageRef.current = onStage;

  useEffect(() => {
    stagesRef.current = stages;
    seedRef.current = seed;
    startRef.current = performance.now();
    restartRef.current();
  }, [stages, seed, replayKey]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let cols = 0;
    let rows = 0;
    let nodes: [Point, Point] = [
      { x: 0, y: 0 },
      { x: 0, y: 0 },
    ];
    let peak = 0;
    let arcs: { out: Point[]; back: Point[] } = { out: [], back: [] };
    let stars: (Point & { phase: number; color: string })[] = [];
    let avatars: [Avatar, Avatar] = [makeAvatar("a"), makeAvatar("b")];
    let particles: Particle[] = [];
    let ripples: Ripple[] = [];
    const pulse = [0, 0];
    const beat = [0, 0];
    let lastStage = -2;
    let lastCycle = -1;
    let started = -1;
    let arrived = -1;
    let celebrated = false;
    let lastTick = -1;
    let lastNow = 0;

    function curvePoint(outbound: boolean, t: number): Point {
      const [from, to] = outbound ? nodes : [nodes[1], nodes[0]];
      const controlY = from.y + (outbound ? -2 : 2) * peak;
      const u = 1 - t;
      return {
        x: Math.round(
          u * u * from.x + 2 * u * t * (cols / 2) + t * t * to.x - 0.5,
        ),
        y: Math.round(
          u * u * from.y + 2 * u * t * controlY + t * t * to.y - 0.5,
        ),
      };
    }

    const insideAvatar = (point: Point) =>
      nodes.some(
        (node) =>
          Math.hypot(point.x + 0.5 - node.x, point.y + 0.5 - node.y) <
          RADIUS + 2.5,
      );

    function arcCells(outbound: boolean) {
      const cells: Point[] = [];
      const steps = cols * 3;
      for (let i = 0; i <= steps; i += 1) {
        const point = curvePoint(outbound, i / steps);
        const previous = cells[cells.length - 1];
        if (previous && previous.x === point.x && previous.y === point.y) {
          continue;
        }
        if (!insideAvatar(point)) cells.push(point);
      }
      return cells;
    }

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
      // Avatars sit at 20% and 80% of the width, under the HTML labels.
      const y = Math.round(rows / 2);
      nodes = [
        { x: Math.round(cols * 0.2), y },
        { x: Math.round(cols * 0.8), y },
      ];
      peak = Math.max(4, Math.min(Math.round(cols * 0.14), y - 12));
      arcs = { out: arcCells(true), back: arcCells(false) };
      const random = seededRandom(`stars:${cols}x${rows}`);
      stars = Array.from({ length: STAR_COUNT }, () => {
        const tint = random();
        return {
          x: Math.floor(random() * cols),
          y: Math.floor(random() * rows),
          phase: Math.floor(random() * 16),
          color: tint < 0.12 ? "#9945ff" : tint < 0.24 ? "#14f195" : "#ffffff",
        };
      });
      return true;
    }

    function reset() {
      avatars = [
        makeAvatar(`${seedRef.current}:from`),
        makeAvatar(`${seedRef.current}:to`),
      ];
      particles = [];
      ripples = [];
      pulse[0] = pulse[1] = 0;
      lastStage = -2;
      lastCycle = -1;
      started = -1;
      arrived = -1;
      celebrated = false;
      lastTick = -1;
    }

    function fill(x: number, y: number, color: string, alpha = 1, size = 1) {
      ctx!.globalAlpha = alpha;
      ctx!.fillStyle = color;
      ctx!.fillRect(x, y, size, size);
    }

    function drawStars(tick: number) {
      for (const star of stars) {
        const lit = (Math.floor(tick / 4) + star.phase) % 16 < 11;
        fill(star.x, star.y, star.color, lit ? 0.3 : 0.08);
      }
    }

    /** Dashes march along the arc in the direction the packet travels. */
    function drawArc(
      cells: Point[],
      color: string,
      alpha: number,
      march: number,
    ) {
      cells.forEach((cell, i) => {
        if ((((i - march) % 4) + 4) % 4 < 2) fill(cell.x, cell.y, color, alpha);
      });
    }

    function drawAvatar(index: number, color: string, bob: number) {
      const avatar = avatars[index]!;
      const node = nodes[index]!;
      const step = Math.floor(beat[index]! / AVATAR_BEAT_MS);
      const left = node.x - RADIUS;
      const top = node.y - RADIUS + bob;
      const glow = pulse[index]!;

      for (let j = -3; j < AVATAR + 3; j += 1) {
        for (let i = -3; i < AVATAR + 3; i += 1) {
          const px = i + 0.5 - RADIUS;
          const py = j + 0.5 - RADIUS;
          const distance = Math.hypot(px, py);

          if (distance >= RADIUS) {
            // One-cell outline, lit in the stage colour while it pulses.
            if (distance >= RADIUS + 1 && distance < RADIUS + 2) {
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
            const angle = shape.angle + step * shape.orbit;
            const dx = px - Math.cos(angle) * shape.distance;
            const dy = py - Math.sin(angle) * shape.distance;
            const rotation = -(shape.rotation + step * shape.spin);
            const qx = dx * Math.cos(rotation) - dy * Math.sin(rotation);
            const qy = dx * Math.sin(rotation) + dy * Math.cos(rotation);
            if (Math.abs(qx) <= RADIUS && Math.abs(qy) <= RADIUS) {
              cellColor = avatar.colors[s + 1]!;
              break;
            }
          }
          fill(left + i, top + j, cellColor);

          // Dithered shadow on the lower right gives the disc some volume.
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

    function drawRipples() {
      for (const ripple of ripples) {
        const node = nodes[ripple.node]!;
        const radius = RADIUS + 3 + (1 - ripple.life) * 9;
        const steps = 40;
        for (let i = 0; i < steps; i += 2) {
          const angle = (i / steps) * Math.PI * 2;
          fill(
            Math.round(node.x + Math.cos(angle) * radius - 0.5),
            Math.round(node.y + Math.sin(angle) * radius - 0.5),
            ripple.color,
            ripple.life * 0.7,
          );
        }
      }
    }

    function drawTag(stage: FlowStage, packet: Point) {
      const x = Math.max(
        1,
        Math.min(cols - TAG_WIDTH - 1, packet.x - Math.floor(TAG_WIDTH / 2)),
      );
      const y = Math.max(
        0,
        Math.min(
          rows - TAG_HEIGHT,
          OUTBOUND[stage] ? packet.y - 4 - TAG_HEIGHT : packet.y + 6,
        ),
      );
      ctx!.globalAlpha = 1;
      ctx!.fillStyle = STAGE_COLORS[stage];
      ctx!.fillRect(x, y, TAG_WIDTH, TAG_HEIGHT);
      [...STAGE_TAGS[stage]].forEach((char, index) => {
        GLYPHS[char]?.forEach((row, j) => {
          [...row].forEach((bit, i) => {
            if (bit === "1") fill(x + 1 + index * 4 + i, y + 1 + j, "#000000");
          });
        });
      });
    }

    function drawPacket(stage: FlowStage, t: number) {
      const color = STAGE_COLORS[stage];
      const outbound = OUTBOUND[stage];
      for (let i = TRAIL; i >= 1; i -= 1) {
        const point = curvePoint(outbound, Math.max(0, t - i * 0.035));
        if (insideAvatar(point)) continue;
        fill(point.x, point.y, color, 0.7 * (1 - i / (TRAIL + 1)));
      }
      const head = curvePoint(outbound, t);
      if (insideAvatar(head)) return;
      fill(head.x - 1, head.y - 1, color, 1, 3);
      fill(head.x, head.y, "#000000", 0.55);
      drawTag(stage, head);
    }

    function burst(node: number, color: string, count: number) {
      const origin = nodes[node]!;
      for (let i = 0; i < count; i += 1) {
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.5;
        const speed = 0.7 + Math.random() * 0.9;
        particles.push({
          x: origin.x + Math.cos(angle) * (RADIUS + 2),
          y: origin.y + Math.sin(angle) * (RADIUS + 2),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 1,
          color,
        });
      }
      ripples.push({ node, life: 1, color });
      pulse[node] = 1;
    }

    function drawStill() {
      const current = stagesRef.current;
      const last = current[current.length - 1] ?? "success";
      ctx!.clearRect(0, 0, cols, rows);
      drawStars(0);
      drawArc(arcs.out, STAGE_COLORS.request, 0.7, 0);
      drawArc(arcs.back, STAGE_COLORS[last], 0.7, 0);
      drawAvatar(0, "#ffffff", 0);
      drawAvatar(1, "#ffffff", 0);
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
      const elapsed = Math.max(0, now - startRef.current);
      const cycle = current.length * STAGE_MS + HOLD_MS;
      const cycleNumber = Math.floor(elapsed / cycle);
      if (cycleNumber !== lastCycle) {
        lastCycle = cycleNumber;
        started = -1;
        arrived = -1;
        celebrated = false;
      }
      const local = elapsed % cycle;
      const index = Math.floor(local / STAGE_MS);
      const stage = current[index];
      const last = current[current.length - 1] ?? "success";
      const within = local - index * STAGE_MS;
      const travelling = stage !== undefined && within < TRAVEL_MS;

      if (stage) {
        const outbound = OUTBOUND[stage];
        if (started < index) {
          started = index;
          pulse[outbound ? 0 : 1] = Math.max(pulse[outbound ? 0 : 1]!, 0.6);
        }
        if (!travelling && arrived < index) {
          arrived = index;
          burst(outbound ? 1 : 0, STAGE_COLORS[stage], 12);
        }
        if (index !== lastStage) {
          lastStage = index;
          onStageRef.current(index);
        }
      } else if (!celebrated) {
        // The loop closed: both ends light up before it starts over.
        celebrated = true;
        burst(0, STAGE_COLORS[last], 16);
        burst(1, STAGE_COLORS[last], 16);
      }

      // Avatars churn faster while they pulse.
      for (const node of [0, 1]) {
        beat[node] = beat[node]! + delta * (1 + 4 * pulse[node]!);
        pulse[node] = Math.max(0, pulse[node]! - delta / 700);
      }
      particles = particles.filter((particle) => {
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.life -= 0.09;
        return particle.life > 0;
      });
      ripples = ripples.filter((ripple) => {
        ripple.life -= 0.07;
        return ripple.life > 0;
      });

      ctx!.clearRect(0, 0, cols, rows);
      drawStars(tick);

      const march = Math.floor(now / 90);
      const stageColor = STAGE_COLORS[stage ?? last];
      const outActive = stage ? OUTBOUND[stage] : true;
      const backActive = stage ? !OUTBOUND[stage] : true;
      const activeAlpha = travelling || !stage ? 0.8 : 0.5;
      drawArc(
        arcs.out,
        outActive ? stageColor : "#ffffff",
        outActive ? activeAlpha : 0.16,
        outActive ? march : 0,
      );
      drawArc(
        arcs.back,
        backActive ? stageColor : "#ffffff",
        backActive ? activeAlpha : 0.16,
        backActive ? march : 0,
      );

      drawRipples();
      for (const particle of particles) {
        fill(
          Math.round(particle.x),
          Math.round(particle.y),
          particle.color,
          particle.life,
        );
      }
      drawAvatar(0, stageColor, Math.round(Math.sin(now / 650)));
      drawAvatar(1, stageColor, Math.round(Math.sin(now / 650 + Math.PI)));
      if (stage && travelling) {
        drawPacket(stage, easeInOut(within / TRAVEL_MS));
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
