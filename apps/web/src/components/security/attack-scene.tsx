"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/**
 * Full-width hero band for /security: a flat wall of glyph cells, like an LED grid.
 * An attacking agent sweeps a scan window across a sea of hatching and fires
 * at ships drawn as chains of rings. Ordinary ships burn and sink. One ship
 * is STRIDE-protected: every shot at it is deflected and it never sinks.
 *
 * Decorative, and hidden from assistive technology. Clicking a cell sends the
 * agent there for one shot, after which it goes back to hunting on its own.
 * With reduced motion it draws one settled frame. Without WebGL it draws
 * nothing and leaves its box empty.
 */

const TICK_MS = 70;
/** Cell size in CSS pixels: smaller on narrow containers. */
const WIDE_MIN_WIDTH = 1024;
const CELL_WIDE = 22;
const CELL_NARROW = 16;

const GLYPH = {
  empty: 0,
  hatch: 1,
  cross: 2,
  plus: 3,
  ring: 4,
  solid: 5,
  dot: 6,
  smallPlus: 7,
} as const;

// Solana brand colors only (apps/web/tailwind.config.js `nd-*` tokens).
const COLOR = {
  white: [1, 1, 1],
  grey: [0.67, 0.67, 0.73], // nd-mid-em-text #ABABBA
  lavender: [0.792, 0.624, 0.961], // nd-highlight-lavendar #CA9FF5
  blue: [0.4, 0.576, 0.969], // nd-highlight-blue #6693F7
  orange: [0.957, 0.51, 0.322], // nd-highlight-orange #F48252
  green: [0.333, 0.914, 0.671], // nd-highlight-green #55E9AB
} as const;
type ColorName = keyof typeof COLOR;

const VERTEX = /* glsl */ `
  attribute vec2 aCell;
  attribute float aGlyph;
  attribute vec3 aColor;
  attribute float aAlpha;
  uniform vec2 uRes;
  uniform vec2 uOrigin;
  uniform float uSize;
  varying vec2 vUv;
  varying float vGlyph;
  varying vec3 vColor;
  varying float vAlpha;
  void main() {
    vUv = position.xy;
    vGlyph = aGlyph;
    vColor = aColor;
    vAlpha = aAlpha;
    vec2 px = uOrigin + (aCell + position.xy) * uSize;
    vec2 clip = px / uRes * 2.0 - 1.0;
    gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  precision highp float;
  uniform float uPx; // one device pixel, in cell units
  varying vec2 vUv;
  varying float vGlyph;
  varying vec3 vColor;
  varying float vAlpha;

  float stroke(float d, float w) {
    return 1.0 - smoothstep(w - uPx, w + uPx, abs(d));
  }

  void main() {
    int g = int(vGlyph + 0.5);
    vec2 c = vUv - 0.5;
    float m = 0.0;
    if (g == 1) {
      // Diagonal stripes that run unbroken from cell to cell.
      float s = abs(fract((vUv.x + vUv.y) * 1.5) - 0.5);
      m = 1.0 - smoothstep(0.17 - uPx * 1.5, 0.17 + uPx * 1.5, s);
    } else if (g == 2) {
      m = max(stroke((vUv.x - vUv.y) * 0.7071, 0.085),
              stroke((vUv.x + vUv.y - 1.0) * 0.7071, 0.085));
    } else if (g == 3) {
      m = max(stroke(c.x, 0.055), stroke(c.y, 0.055));
    } else if (g == 4) {
      m = stroke(length(c) - 0.33, 0.085);
    } else if (g == 5) {
      m = 1.0;
    } else if (g == 6) {
      m = 1.0 - smoothstep(0.13 - uPx, 0.13 + uPx, length(c));
    } else if (g == 7) {
      float arm = step(max(abs(c.x), abs(c.y)), 0.3);
      m = max(stroke(c.x, 0.055), stroke(c.y, 0.055)) * arm;
    }
    float a = m * vAlpha;
    if (a < 0.004) discard;
    gl_FragColor = vec4(vColor, a);
  }
`;

function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Stable 0..1 hash of a cell, for per-cell variation that does not flicker. */
function hash(x: number, y: number) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

/** Smooth 2D value noise, 0..1. */
function noise(x: number, y: number) {
  const xi = Math.floor(x);
  const yi = Math.floor(y);
  const xf = x - xi;
  const yf = y - yi;
  const u = xf * xf * (3 - 2 * xf);
  const v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi);
  const b = hash(xi + 1, yi);
  const c = hash(xi, yi + 1);
  const d = hash(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

type Ship = {
  cells: number[];
  horizontal: boolean;
  /** STRIDE-protected: shots are deflected and it never sinks. */
  protectedShip: boolean;
  hits: Set<number>;
  bornAt: number;
  sunkAt: number | null;
  /** The agent gives up on a protected ship until this tick. */
  ignoredUntil: number;
};

type Ripple = {
  x: number;
  y: number;
  start: number;
  life: number;
  speed: number;
  glyph: number;
  color: ColorName;
};

const SINK_GROW = 10;
const SINK_HOLD = 26;
const SINK_ERODE = 40;
const SINK_END = 130;
const SINK_RADIUS = 2.8;
const RESPAWN_TICKS = 45;
const MISS_MEMORY_TICKS = 520;
const GIVE_UP_AFTER = 4;
const GIVE_UP_TICKS = 380;

/**
 * The board: sea, ships, and the attacking agent. `step` advances one tick
 * and `paint` writes each cell's glyph, color, and opacity.
 */
function createBoard(cols: number, rows: number, random: () => number) {
  const count = cols * rows;
  const index = (x: number, y: number) => y * cols + x;
  const inside = (x: number, y: number) =>
    x >= 0 && y >= 0 && x < cols && y < rows;

  /** Where ships sit and shots land: every cell but the outermost ring. */
  const onStage = (x: number, y: number) =>
    x >= 1 && y >= 1 && x < cols - 1 && y < rows - 1;
  const stage: number[] = [];
  for (let y = 1; y < rows - 1; y++)
    for (let x = 1; x < cols - 1; x++) stage.push(index(x, y));

  const missUntil = new Int32Array(count);
  const shipAt = new Array<Ship | undefined>(count);
  let ships: Ship[] = [];
  const ripples: Ripple[] = [];
  const respawns: number[] = [];
  let tick = 0;

  const pick = <T,>(items: readonly T[]) =>
    items[Math.floor(random() * items.length)]!;

  function placeShip(protectedShip: boolean, bornAt: number) {
    if (stage.length === 0) return;
    for (let attempt = 0; attempt < 80; attempt++) {
      const length = protectedShip ? 5 : 3 + Math.floor(random() * 4);
      const horizontal = random() < 0.65;
      const start = pick(stage);
      const sx = start % cols;
      const sy = Math.floor(start / cols);
      const cells: number[] = [];
      let fits = true;
      for (let k = 0; k < length && fits; k++) {
        const x = sx + (horizontal ? k : 0);
        const y = sy + (horizontal ? 0 : k);
        if (!onStage(x, y)) fits = false;
        else cells.push(index(x, y));
      }
      // Keep clear water around every ship so each one reads on its own.
      for (const cell of fits ? cells : []) {
        const cx = cell % cols;
        const cy = Math.floor(cell / cols);
        for (let dy = -2; dy <= 2 && fits; dy++)
          for (let dx = -2; dx <= 2 && fits; dx++)
            if (inside(cx + dx, cy + dy) && shipAt[index(cx + dx, cy + dy)])
              fits = false;
      }
      if (!fits) continue;
      const ship: Ship = {
        cells,
        horizontal,
        protectedShip,
        hits: new Set(),
        bornAt,
        sunkAt: null,
        ignoredUntil: 0,
      };
      for (const cell of cells) shipAt[cell] = ship;
      ships.push(ship);
      return;
    }
  }

  const fleetSize = Math.min(6, Math.max(2, Math.round(stage.length / 150)));
  placeShip(true, -100);
  for (let i = 0; i < fleetSize; i++) placeShip(false, -100);

  // --- The agent -----------------------------------------------------------

  const agent = {
    x: stage.length ? pick(stage) % cols : 0,
    y: stage.length ? Math.floor(pick(stage) / cols) : 0,
    target: -1,
    phase: "seek" as "seek" | "lock" | "cool",
    wait: 0,
    queue: [] as number[],
    /** The current target was chosen by a click, not by the agent. */
    directed: false,
  };

  const shootable = (cell: number) => {
    if (missUntil[cell]! > tick) return false;
    if (!onStage(cell % cols, Math.floor(cell / cols))) return false;
    const ship = shipAt[cell];
    if (!ship) return true;
    if (ship.sunkAt !== null || ship.hits.has(cell)) return false;
    return ship.ignoredUntil <= tick;
  };

  function chooseTarget(): number {
    while (agent.queue.length) {
      const cell = agent.queue.shift()!;
      if (shootable(cell)) return cell;
    }
    // A good hunter finds ships more often than chance would.
    if (random() < 0.42) {
      const open = ships.filter(
        (ship) =>
          ship.sunkAt === null &&
          ship.ignoredUntil <= tick &&
          tick - ship.bornAt > 30,
      );
      if (open.length) {
        const cells = pick(open).cells.filter(shootable);
        if (cells.length) return pick(cells);
      }
    }
    for (let attempt = 0; attempt < 40; attempt++) {
      const cell = pick(stage);
      const dx = (cell % cols) - agent.x;
      const dy = Math.floor(cell / cols) - agent.y;
      if (Math.abs(dx) + Math.abs(dy) > 16 && attempt < 30) continue;
      if (shootable(cell)) return cell;
    }
    return stage.length ? pick(stage) : -1;
  }

  /** After a hit, work outward along the ship like a careful player. */
  function queueFollowUps(ship: Ship, cell: number) {
    const x = cell % cols;
    const y = Math.floor(cell / cols);
    const next: number[] = [];
    const push = (nx: number, ny: number) => {
      if (inside(nx, ny)) next.push(index(nx, ny));
    };
    if (ship.hits.size <= 1) {
      push(x + 1, y);
      push(x - 1, y);
      push(x, y + 1);
      push(x, y - 1);
      next.sort(() => random() - 0.5);
    } else {
      const hits = [...ship.hits].sort((a, b) => a - b);
      const first = hits[0]!;
      const last = hits[hits.length - 1]!;
      if (ship.horizontal) {
        push((first % cols) - 1, y);
        push((last % cols) + 1, y);
      } else {
        push(x, Math.floor(first / cols) - 1);
        push(x, Math.floor(last / cols) + 1);
      }
    }
    agent.queue = next;
  }

  function fire(cell: number) {
    const x = cell % cols;
    const y = Math.floor(cell / cols);
    const ship = shipAt[cell];

    if (!ship || ship.sunkAt !== null) {
      missUntil[cell] = tick + MISS_MEMORY_TICKS;
      ripples.push({
        x,
        y,
        start: tick,
        life: 5,
        speed: 0.45,
        glyph: GLYPH.cross,
        color: "orange",
      });
      return 3;
    }

    ship.hits.add(cell);
    queueFollowUps(ship, cell);

    if (ship.protectedShip) {
      // Deflected: the shield flares and the ship is untouched.
      ripples.push({
        x,
        y,
        start: tick,
        life: 9,
        speed: 0.7,
        glyph: GLYPH.plus,
        color: "green",
      });
      if (ship.hits.size >= GIVE_UP_AFTER) {
        ship.ignoredUntil = tick + GIVE_UP_TICKS;
        ship.hits.clear();
        agent.queue = [];
      }
      return 6;
    }

    if (ship.hits.size === ship.cells.length) {
      ship.sunkAt = tick;
      agent.queue = [];
      respawns.push(tick + SINK_END + RESPAWN_TICKS);
      return 12;
    }
    return 5;
  }

  function step() {
    tick++;

    for (let i = ripples.length - 1; i >= 0; i--)
      if (tick - ripples[i]!.start > ripples[i]!.life) ripples.splice(i, 1);

    const before = ships.length;
    ships = ships.filter((ship) => {
      if (ship.sunkAt === null || tick - ship.sunkAt < SINK_END) return true;
      for (const cell of ship.cells) shipAt[cell] = undefined;
      return false;
    });
    if (ships.length !== before) missUntil.fill(0);
    for (let i = respawns.length - 1; i >= 0; i--) {
      if (respawns[i]! <= tick) {
        respawns.splice(i, 1);
        placeShip(false, tick);
      }
    }

    if (agent.wait > 0) {
      agent.wait--;
      return;
    }
    if (agent.phase === "cool") agent.phase = "seek";
    if (agent.phase === "seek") {
      if (agent.target < 0) agent.target = chooseTarget();
      if (agent.target < 0) return;
      const tx = agent.target % cols;
      const ty = Math.floor(agent.target / cols);
      for (let moved = 0; moved < 2; moved++) {
        agent.x += Math.sign(tx - agent.x);
        agent.y += Math.sign(ty - agent.y);
      }
      if (agent.x === tx && agent.y === ty) {
        agent.phase = "lock";
        agent.wait = 4;
      }
      return;
    }
    // Lock has elapsed: fire.
    agent.wait = fire(agent.target);
    if (agent.directed) {
      // A directed shot is a one-off: no follow-ups, back to hunting.
      agent.directed = false;
      agent.queue = [];
    }
    agent.target = -1;
    agent.phase = "cool";
  }

  // --- Painting ------------------------------------------------------------

  function paint(
    glyphs: Float32Array,
    colors: Float32Array,
    alphas: Float32Array,
  ) {
    const set = (cell: number, glyph: number, color: ColorName, a: number) => {
      glyphs[cell] = glyph;
      const rgb = COLOR[color];
      colors[cell * 3] = rgb[0];
      colors[cell * 3 + 1] = rgb[1];
      colors[cell * 3 + 2] = rgb[2];
      alphas[cell] = a;
    };

    // Sea: slow-drifting fields of hatching and crossed cells.
    const drift = tick * 0.006;
    for (let y = 0; y < rows; y++) {
      for (let x = 0; x < cols; x++) {
        const cell = index(x, y);
        const field = noise(x * 0.085 + drift, y * 0.085 - drift * 0.6);
        const grain = hash(x, y);
        if (missUntil[cell]! > tick) set(cell, GLYPH.dot, "orange", 0.55);
        else if (field < 0.4) set(cell, GLYPH.hatch, "grey", 0.3);
        else if (field < 0.76)
          set(cell, GLYPH.cross, grain < 0.12 ? "blue" : "lavender", 0.5);
        else if (grain < 0.16) set(cell, GLYPH.smallPlus, "white", 0.55);
        else set(cell, GLYPH.empty, "white", 0);
      }
    }

    for (const ship of ships) {
      if (ship.sunkAt !== null) {
        paintWreck(ship, tick - ship.sunkAt, set);
        continue;
      }
      const forming = tick - ship.bornAt < 10;
      const ignored = ship.protectedShip && ship.ignoredUntil > tick;
      for (const cell of ship.cells) {
        if (ship.protectedShip) {
          // The shield hull: a faint guard of crosses around the ship.
          const cx = cell % cols;
          const cy = Math.floor(cell / cols);
          for (let dy = -1; dy <= 1; dy++)
            for (let dx = -1; dx <= 1; dx++) {
              const x = cx + dx;
              const y = cy + dy;
              if (!inside(x, y) || shipAt[index(x, y)] === ship) continue;
              set(index(x, y), GLYPH.smallPlus, "green", ignored ? 0.75 : 0.5);
            }
        }
      }
      for (const cell of ship.cells) {
        if (ship.protectedShip) set(cell, GLYPH.ring, "green", 1);
        else if (ship.hits.has(cell))
          // Burning: flickers between a solid block and a crossed one.
          set(
            cell,
            (tick + cell) % 5 === 0 ? GLYPH.cross : GLYPH.solid,
            "orange",
            1,
          );
        else set(cell, forming ? GLYPH.dot : GLYPH.ring, "white", 1);
      }
    }

    for (const ripple of ripples) {
      const age = tick - ripple.start;
      const radius = 0.6 + age * ripple.speed;
      const reach = Math.ceil(radius + 1);
      const strength = 1 - age / (ripple.life + 1);
      for (let dy = -reach; dy <= reach; dy++)
        for (let dx = -reach; dx <= reach; dx++) {
          const x = ripple.x + dx;
          const y = ripple.y + dy;
          if (!inside(x, y)) continue;
          if (Math.abs(Math.hypot(dx, dy) - radius) > 0.6) continue;
          const cell = index(x, y);
          const ship = shipAt[cell];
          if (ship && ship.sunkAt === null) continue;
          set(cell, ripple.glyph, ripple.color, strength);
        }
    }

    // The agent: a scan window of white grid, closing to one cell as it locks.
    const locking = agent.phase === "lock";
    const reach = locking && agent.wait <= 2 ? 0 : 1;
    for (let dy = -reach; dy <= reach; dy++)
      for (let dx = -reach; dx <= reach; dx++) {
        const x = agent.x + dx;
        const y = agent.y + dy;
        if (!inside(x, y)) continue;
        const centre = dx === 0 && dy === 0;
        set(
          index(x, y),
          centre && locking ? GLYPH.solid : GLYPH.plus,
          "white",
          1,
        );
      }
  }

  /** A sinking ship floods outward, then leaves a hole in the sea. */
  function paintWreck(
    ship: Ship,
    age: number,
    set: (cell: number, glyph: number, color: ColorName, a: number) => void,
  ) {
    const reach = Math.ceil(SINK_RADIUS) + 1;
    const seen = new Set<number>();
    for (const origin of ship.cells) {
      const ox = origin % cols;
      const oy = Math.floor(origin / cols);
      for (let dy = -reach; dy <= reach; dy++)
        for (let dx = -reach; dx <= reach; dx++) {
          const x = ox + dx;
          const y = oy + dy;
          if (!inside(x, y)) continue;
          const cell = index(x, y);
          if (seen.has(cell)) continue;
          const other = shipAt[cell];
          if (other && other !== ship) continue;
          let distance = Infinity;
          for (const part of ship.cells)
            distance = Math.min(
              distance,
              Math.hypot(x - (part % cols), y - Math.floor(part / cols)),
            );
          // Ragged edges, fixed per cell so the blob does not shimmer.
          distance += (hash(x + 7, y + 3) - 0.5) * 1.1;
          if (distance > SINK_RADIUS) continue;
          seen.add(cell);

          const grown = Math.min(1, age / SINK_GROW) * SINK_RADIUS;
          const eroded =
            age < SINK_HOLD
              ? SINK_RADIUS
              : SINK_RADIUS *
                Math.max(0, 1 - (age - SINK_HOLD) / (SINK_ERODE - SINK_HOLD));
          if (distance <= Math.min(grown, eroded))
            set(cell, GLYPH.solid, "orange", 1);
          else if (age >= SINK_HOLD)
            set(
              cell,
              hash(x, y + 11) < 0.2 ? GLYPH.dot : GLYPH.empty,
              "orange",
              0.35 * (1 - (age - SINK_HOLD) / (SINK_END - SINK_HOLD)),
            );
        }
    }
  }

  /** Sends the agent to fire at a cell next, then lets it hunt again. */
  function direct(x: number, y: number) {
    const cx = Math.min(cols - 2, Math.max(1, x));
    const cy = Math.min(rows - 2, Math.max(1, y));
    agent.target = index(cx, cy);
    agent.directed = true;
    agent.phase = "seek";
    agent.wait = 0;
    agent.queue = [];
  }

  return { count, step, paint, direct };
}

export function AttackScene({ className }: { className?: string }) {
  const mountRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const mount = mountRef.current;
    if (!mount || typeof ResizeObserver === "undefined") return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: false, alpha: true });
    } catch {
      return;
    }
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(pixelRatio);
    renderer.setClearColor(0x000000, 0);
    renderer.domElement.setAttribute("aria-hidden", "true");
    renderer.domElement.style.display = "block";
    mount.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.Camera();
    const material = new THREE.ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      transparent: true,
      // The vertex shader flips y to pixel space, which reverses winding.
      side: THREE.DoubleSide,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uRes: { value: new THREE.Vector2(1, 1) },
        uOrigin: { value: new THREE.Vector2(0, 0) },
        uSize: { value: CELL_WIDE },
        uPx: { value: 1 / CELL_WIDE },
      },
    });

    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let mesh: THREE.Mesh | null = null;
    let board: ReturnType<typeof createBoard> | null = null;
    let glyphs = new Float32Array(0);
    let colors = new Float32Array(0);
    let alphas = new Float32Array(0);
    const layout = { size: CELL_WIDE, originX: 0, originY: 0 };

    const draw = () => {
      if (!board || !mesh) return;
      board.paint(glyphs, colors, alphas);
      const geometry = mesh.geometry;
      geometry.getAttribute("aGlyph").needsUpdate = true;
      geometry.getAttribute("aColor").needsUpdate = true;
      geometry.getAttribute("aAlpha").needsUpdate = true;
      renderer.render(scene, camera);
    };

    /** Rebuilds the wall for the current size; the fleet starts afresh. */
    const build = () => {
      const width = mount.clientWidth;
      const height = mount.clientHeight;
      if (width === 0 || height === 0) return;
      renderer.setSize(width, height);

      const size = width >= WIDE_MIN_WIDTH ? CELL_WIDE : CELL_NARROW;
      const cols = Math.ceil(width / size);
      const rows = Math.ceil(height / size);
      // A fixed seed gives reduced-motion visitors the same settled frame.
      board = createBoard(
        cols,
        rows,
        mulberry32(still ? 20261202 : Date.now()),
      );

      if (mesh) {
        scene.remove(mesh);
        mesh.geometry.dispose();
      }
      const quad = new THREE.PlaneGeometry(1, 1).translate(0.5, 0.5, 0);
      const geometry = new THREE.InstancedBufferGeometry();
      geometry.index = quad.index;
      geometry.setAttribute("position", quad.getAttribute("position"));
      geometry.instanceCount = board.count;

      const cells = new Float32Array(board.count * 2);
      for (let i = 0; i < board.count; i++) {
        cells[i * 2] = i % cols;
        cells[i * 2 + 1] = Math.floor(i / cols);
      }
      glyphs = new Float32Array(board.count);
      colors = new Float32Array(board.count * 3);
      alphas = new Float32Array(board.count);
      const dynamic = (array: Float32Array, itemSize: number) =>
        new THREE.InstancedBufferAttribute(array, itemSize).setUsage(
          THREE.DynamicDrawUsage,
        );
      geometry.setAttribute(
        "aCell",
        new THREE.InstancedBufferAttribute(cells, 2),
      );
      geometry.setAttribute("aGlyph", dynamic(glyphs, 1));
      geometry.setAttribute("aColor", dynamic(colors, 3));
      geometry.setAttribute("aAlpha", dynamic(alphas, 1));

      mesh = new THREE.Mesh(geometry, material);
      mesh.frustumCulled = false;
      scene.add(mesh);

      material.uniforms.uRes!.value.set(width, height);
      // Centered, so the cut-off cells are shared between opposite edges.
      material.uniforms.uOrigin!.value.set(
        (width - cols * size) / 2,
        (height - rows * size) / 2,
      );
      material.uniforms.uSize!.value = size;
      layout.size = size;
      layout.originX = (width - cols * size) / 2;
      layout.originY = (height - rows * size) / 2;
      material.uniforms.uPx!.value = 1 / (size * pixelRatio);

      // Start mid-battle rather than on an untouched board.
      for (let i = 0; i < (still ? 420 : 160); i++) board.step();
      draw();
    };

    let frame = 0;
    let last = 0;
    let owed = 0;
    let visible = true;
    const loop = (now: number) => {
      frame = requestAnimationFrame(loop);
      owed += Math.min(now - last, 250);
      last = now;
      if (owed < TICK_MS || !board) return;
      while (owed >= TICK_MS) {
        board.step();
        owed -= TICK_MS;
      }
      draw();
    };
    const start = () => {
      if (still || frame || !visible || document.hidden) return;
      last = performance.now();
      frame = requestAnimationFrame(loop);
    };
    const stop = () => {
      cancelAnimationFrame(frame);
      frame = 0;
    };

    build();
    start();

    // A click sends the agent to that cell for one shot.
    const onPointerDown = (event: PointerEvent) => {
      if (!board || still) return;
      const bounds = mount.getBoundingClientRect();
      board.direct(
        Math.floor(
          (event.clientX - bounds.left - layout.originX) / layout.size,
        ),
        Math.floor((event.clientY - bounds.top - layout.originY) / layout.size),
      );
    };
    mount.addEventListener("pointerdown", onPointerDown);

    let resizeTimer = 0;
    let builtWidth = mount.clientWidth;
    let builtHeight = mount.clientHeight;
    const resizeObserver = new ResizeObserver(() => {
      if (
        mount.clientWidth === builtWidth &&
        mount.clientHeight === builtHeight
      )
        return;
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(() => {
        builtWidth = mount.clientWidth;
        builtHeight = mount.clientHeight;
        build();
      }, 150);
    });
    resizeObserver.observe(mount);

    const intersectionObserver =
      typeof IntersectionObserver === "undefined"
        ? null
        : new IntersectionObserver(([entry]) => {
            visible = Boolean(entry?.isIntersecting);
            if (visible) start();
            else stop();
          });
    intersectionObserver?.observe(mount);
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      stop();
      window.clearTimeout(resizeTimer);
      mount.removeEventListener("pointerdown", onPointerDown);
      resizeObserver.disconnect();
      intersectionObserver?.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      mesh?.geometry.dispose();
      material.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={mountRef} aria-hidden className={className} />;
}
