import * as THREE from "three";

/**
 * The /quantum hero scene: a lattice maze.
 *
 * A large crystalline grid of points and connections. The camera chases a lit
 * path through it, then pulls back until that path is almost impossible to
 * pick out of the structure around it. Once the whole crystal is in view, the
 * lattice points that sit behind the numerals light up, so the countdown is
 * spelled by the lattice itself. Then it fades and a new path begins.
 *
 * The numerals come from a mask drawn on a 2D canvas. Every lattice point
 * projects itself to the screen and reads the mask there, which keeps the
 * digits upright and legible while the crystal turns behind them.
 *
 * Artwork inspired by lattice-based cryptography (the structure is easy to
 * show, one particular path is hard to find), not a simulation.
 */

export type CountdownFieldState = {
  /** Fixed-width countdown text: digits, colons and spaces. */
  text: string;
  /** The target time has been reached. */
  complete: boolean;
  /** Replaces the zeros a few seconds after completion, when set. */
  completionMessage?: string;
};

export type CountdownField = { dispose: () => void };

/** Length of one flight, pull-back and reveal loop, in seconds. */
const LOOP = 28;
/** Seconds the camera spends following the path. */
const FLIGHT = 5;
/** Loop time at which the numerals begin to light up. */
const REVEAL = 6.8;
/** Seconds the numerals take to light up. */
const REVEAL_TIME = 1.4;
/** Seconds the first frame takes to fade in. */
const FADE_IN = 0.8;
const MAX_SLOTS = 16;
/** Seconds a changing digit takes to scatter, and then to reform. */
const SCATTER_OUT = 0.1;
const SCATTER_IN = 0.3;
/** A frame gap longer than this counts as the page having been inactive. */
const RESUME_GAP = 1.5;
const MESSAGE_DELAY = 3.5;
const FOV = 50;
/** Lattice edges in one path. */
const PATH_EDGES = 34;

const SHARED = /* glsl */ `
  uniform float uAspect;
  uniform float uGain;
  uniform vec2 uFog; // start distance, density

  const vec3 VIOLET = vec3(0.62, 0.45, 0.98);
  const vec3 CYAN = vec3(0.33, 0.80, 0.92);

  float fogAt(float d) {
    return exp(-max(d - uFog.x, 0.0) * uFog.y) * smoothstep(0.15, 1.1, d);
  }
  // Fade to nothing toward the edges so the canvas has no visible frame.
  float edgeAt(vec2 ndc) {
    vec2 e = abs(ndc);
    return (1.0 - smoothstep(0.8, 1.0, e.x)) * (1.0 - smoothstep(0.6, 1.0, e.y));
  }
`;

/** Lattice points and connections. `IS_POINTS` selects the point variant. */
const LATTICE_VERTEX = /* glsl */ `
  ${SHARED}
  uniform sampler2D uMask;
  uniform float uTime;
  uniform float uAlign;
  uniform vec4 uRect; // digit block: center.xy, half size.zw
  uniform int uSlots;
  uniform float uSlotEdge[${MAX_SLOTS + 1}];
  uniform float uScatter[${MAX_SLOTS}];
  uniform float uPointScale;
  uniform float uPulse; // radius of the completion pulse
  uniform float uPulseAmt;
  varying float vB;
  varying float vLit;
  varying float vHue;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float d = -mv.z;
    vec2 ndc = gl_Position.xy / max(gl_Position.w, 0.0001);
    vec2 p = ndc * 0.5 * vec2(uAspect, 1.0);

    vec2 muv = (p - uRect.xy) / (2.0 * uRect.zw) + 0.5;
    float inside = step(0.0, muv.x) * step(muv.x, 1.0) *
      step(0.0, muv.y) * step(muv.y, 1.0) * step(0.0, d);
    float scatter = 0.0;
    for (int i = 0; i < ${MAX_SLOTS}; i++) {
      if (i >= uSlots) break;
      scatter += uScatter[i] *
        step(uSlotEdge[i], muv.x) * step(muv.x, uSlotEdge[i + 1]);
    }
    float m = inside *
      textureLod(uMask, clamp(muv, 0.0, 1.0), 1.0 + 3.0 * scatter).r;
    // How firmly this point belongs to a numeral.
    float lit = uAlign * (1.0 - 0.85 * scatter) * smoothstep(0.3, 0.6, m);

    float fog = fogAt(d);
    float edge = edgeAt(ndc) * uGain;
    // The lattice recedes around the digits while they are held.
    float b = fog * (1.0 - 0.55 * uAlign * (1.0 - lit));
    float ring = length(p - uRect.xy) - uPulse;
    b += uPulseAmt * exp(-ring * ring / 0.004) * fog;

    vB = b * edge;
    vLit = lit * mix(1.0, fog, 0.45) * edge;
    vHue = 0.5 + 0.5 * sin(position.x * 0.23 + position.y * 0.31 + uTime * 0.05);

    #ifdef IS_POINTS
      float size = uPointScale * (1.0 + 0.8 * lit) / max(d, 0.05);
      // Points smaller than a pixel dim instead of shrinking further.
      float shrink = min(1.0, size / 1.6);
      vB *= shrink * shrink;
      gl_PointSize = clamp(size, 1.6, 48.0);
    #endif
  }
`;

const LATTICE_FRAGMENT = /* glsl */ `
  precision highp float;
  uniform float uBase;
  uniform float uLitGain;
  varying float vB;
  varying float vLit;
  varying float vHue;

  const vec3 VIOLET = vec3(0.62, 0.45, 0.98);
  const vec3 CYAN = vec3(0.33, 0.80, 0.92);

  void main() {
    float a = 1.0;
    #ifdef IS_POINTS
      float r = length(gl_PointCoord - 0.5) * 2.0;
      a = smoothstep(1.0, 0.15, r);
    #endif
    vec3 color = mix(VIOLET, CYAN, vHue) * vB * uBase +
      vec3(0.9, 0.96, 1.0) * vLit * uLitGain;
    color *= a;
    gl_FragColor = vec4(color, min(1.0, max(color.r, max(color.g, color.b))));
  }
`;

/** The path: lit from its start up to the travelling head. */
const PATH_VERTEX = /* glsl */ `
  ${SHARED}
  attribute float aU; // distance along the path, 0 to 1
  uniform float uHead;
  uniform float uEdges;
  uniform float uSteady;
  uniform float uTrail;
  varying float vB;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float d = -mv.z;
    vec2 ndc = gl_Position.xy / max(gl_Position.w, 0.0001);
    float behind = (uHead - aU) * uEdges;
    float lit = smoothstep(-0.15, 0.0, behind);
    float trail = exp(-max(behind, 0.0) * 0.45);
    // Dimmed close to the lens, where the camera runs alongside it.
    float near = smoothstep(0.5, 3.0, d);
    vB = lit * (uSteady + uTrail * trail) * near * fogAt(d) * edgeAt(ndc) * uGain;
  }
`;

const PATH_FRAGMENT = /* glsl */ `
  precision highp float;
  varying float vB;
  void main() {
    vec3 color = vec3(0.72, 0.93, 1.0) * vB;
    gl_FragColor = vec4(color, min(1.0, color.b));
  }
`;

/** The glowing head the camera chases. */
const HEAD_VERTEX = /* glsl */ `
  ${SHARED}
  uniform float uPointScale;
  uniform float uAmt;
  varying float vB;

  void main() {
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float d = -mv.z;
    vec2 ndc = gl_Position.xy / max(gl_Position.w, 0.0001);
    vB = uAmt * fogAt(d) * edgeAt(ndc) * uGain;
    gl_PointSize = clamp(uPointScale * 9.0 / max(d, 0.05), 2.0, 96.0);
  }
`;

const HEAD_FRAGMENT = /* glsl */ `
  precision highp float;
  varying float vB;
  void main() {
    float r = length(gl_PointCoord - 0.5) * 2.0;
    float a = pow(max(0.0, 1.0 - r), 2.4);
    vec3 color = vec3(0.8, 0.95, 1.0) * vB * a;
    gl_FragColor = vec4(color, min(1.0, color.b));
  }
`;

/** A soft halo behind the numerals, so they read on any lattice density. */
const GLOW_VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const GLOW_FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uMask;
  uniform float uAspect;
  uniform float uAlign;
  uniform float uGain;
  uniform vec4 uRect;

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    vec2 muv = (p - uRect.xy) / (2.0 * uRect.zw) + 0.5;
    float inside = step(0.0, muv.x) * step(muv.x, 1.0) *
      step(0.0, muv.y) * step(muv.y, 1.0);
    float halo = textureLod(uMask, muv, 4.5).r;
    float core = textureLod(uMask, muv, 1.5).r;
    float b = inside * uAlign * uGain * (0.2 * halo + 0.34 * core);
    vec3 color = vec3(0.56, 0.7, 0.98) * b;
    gl_FragColor = vec4(color, min(1.0, color.b));
  }
`;

/* ── Numeral mask ──────────────────────────────────────────────────────── */

/** Glyph box is 1 wide by 1.5 tall, in units of `unit` pixels. */
const GLYPH_HEIGHT = 1.5;
const DIGIT_ADVANCE = 1.18;
const COLON_ADVANCE = 0.62;
const PAD = 0.42;
const STROKE = 0.19;

/** Monoline numerals drawn as strokes, so no font has to load. */
function strokeDigit(ctx: CanvasRenderingContext2D, digit: string) {
  const PI = Math.PI;
  ctx.beginPath();
  switch (digit) {
    case "0":
      ctx.ellipse(0.5, 0.75, 0.4, 0.675, 0, 0, PI * 2);
      break;
    case "1":
      ctx.moveTo(0.26, 0.36);
      ctx.lineTo(0.58, 0.075);
      ctx.lineTo(0.58, 1.425);
      break;
    case "2":
      ctx.arc(0.5, 0.455, 0.38, PI * 1.05, PI * 0.2);
      ctx.lineTo(0.1, 1.425);
      ctx.lineTo(0.9, 1.425);
      break;
    case "3":
      ctx.arc(0.5, 0.41, 0.335, PI * 1.15, PI * 0.5);
      ctx.arc(0.5, 1.075, 0.35, PI * 1.5, PI * 0.88);
      break;
    case "4":
      ctx.moveTo(0.7, 1.425);
      ctx.lineTo(0.7, 0.075);
      ctx.lineTo(0.08, 1.04);
      ctx.lineTo(0.94, 1.04);
      break;
    case "5":
      ctx.moveTo(0.86, 0.075);
      ctx.lineTo(0.24, 0.075);
      ctx.lineTo(0.2, 0.7);
      ctx.arc(0.48, 1.0, 0.425, -PI * 0.74, PI * 0.78);
      break;
    case "6":
      ctx.moveTo(0.76, 0.075);
      ctx.bezierCurveTo(0.36, 0.1, 0.1, 0.5, 0.1, 1.025);
      ctx.arc(0.5, 1.025, 0.4, PI, PI * 3);
      break;
    case "7":
      ctx.moveTo(0.1, 0.075);
      ctx.lineTo(0.9, 0.075);
      ctx.lineTo(0.38, 1.425);
      break;
    case "8":
      ctx.arc(0.5, 0.385, 0.31, PI * 0.5, PI * 2.5);
      ctx.arc(0.5, 1.06, 0.365, PI * 1.5, PI * 3.5);
      break;
    case "9":
      ctx.moveTo(0.24, 1.425);
      ctx.bezierCurveTo(0.64, 1.4, 0.9, 1.0, 0.9, 0.475);
      ctx.arc(0.5, 0.475, 0.4, 0, PI * 2);
      break;
    default:
      return;
  }
  ctx.stroke();
}

type Slot = { x: number; advance: number };

function layoutSlots(text: string) {
  const slots: Slot[] = [];
  let x = PAD;
  for (const char of text) {
    const advance = char === ":" ? COLON_ADVANCE : DIGIT_ADVANCE;
    slots.push({ x, advance });
    x += advance;
  }
  return { slots, width: x + PAD, height: GLYPH_HEIGHT + PAD * 2 };
}

function drawDigits(
  ctx: CanvasRenderingContext2D,
  text: string,
  slots: readonly Slot[],
  unit: number,
) {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.scale(unit, unit);
  ctx.strokeStyle = "#fff";
  ctx.fillStyle = "#fff";
  ctx.lineWidth = STROKE;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  [...text].forEach((char, index) => {
    const slot = slots[index]!;
    ctx.save();
    ctx.translate(slot.x + (slot.advance - 1) / 2, PAD);
    if (char === ":") {
      for (const y of [0.5, 1.05]) {
        ctx.beginPath();
        ctx.arc(0.5, y, STROKE * 0.72, 0, Math.PI * 2);
        ctx.fill();
      }
    } else {
      strokeDigit(ctx, char);
    }
    ctx.restore();
  });
  ctx.restore();
}

function drawMessage(ctx: CanvasRenderingContext2D, message: string) {
  const { width, height } = ctx.canvas;
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = "#fff";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  let size = height * 0.5;
  ctx.font = `500 ${size}px system-ui, sans-serif`;
  const fit = (width * 0.9) / ctx.measureText(message).width;
  if (fit < 1) {
    size *= fit;
    ctx.font = `500 ${size}px system-ui, sans-serif`;
  }
  ctx.fillText(message, width / 2, height / 2);
}

/* ── Timeline ──────────────────────────────────────────────────────────── */

const ease = (t: number) => t * t * (3 - 2 * t);
const ramp = (t: number, from: number, to: number) =>
  ease(Math.min(1, Math.max(0, (t - from) / (to - from))));

/**
 * One loop: the head travels the path, the camera pulls back, the numerals
 * light up and are held, and everything fades before the next path. The
 * numerals are lit for well over half of the loop.
 */
function timeline(t: number) {
  return {
    head: ramp(t, 0.4, FLIGHT),
    far: ramp(t, FLIGHT - 0.8, REVEAL + 0.7),
    align:
      ramp(t, REVEAL, REVEAL + REVEAL_TIME) - ramp(t, LOOP - 2.6, LOOP - 1.4),
    gain: ramp(t, 0, 1.6) - ramp(t, LOOP - 1.8, LOOP - 0.2),
  };
}

/* ── Lattice and path ──────────────────────────────────────────────────── */

type Size = { nx: number; ny: number; nz: number };

/** Lattice coordinates to world space. The basis is slightly sheared. */
function toWorld(
  i: number,
  j: number,
  k: number,
  { nx, ny, nz }: Size,
  out: THREE.Vector3,
) {
  const x = i - (nx - 1) / 2;
  const y = j - (ny - 1) / 2;
  const z = k - (nz - 1) / 2;
  return out.set(x + 0.12 * y + 0.08 * z, y, z + 0.06 * y);
}

function buildLattice(size: Size) {
  const { nx, ny, nz } = size;
  const positions = new Float32Array(nx * ny * nz * 3);
  const indices: number[] = [];
  const point = new THREE.Vector3();
  const at = (i: number, j: number, k: number) => (k * ny + j) * nx + i;
  for (let k = 0; k < nz; k++) {
    for (let j = 0; j < ny; j++) {
      for (let i = 0; i < nx; i++) {
        const index = at(i, j, k);
        toWorld(i, j, k, size, point).toArray(positions, index * 3);
        if (i + 1 < nx) indices.push(index, at(i + 1, j, k));
        if (j + 1 < ny) indices.push(index, at(i, j + 1, k));
        if (k + 1 < nz) indices.push(index, at(i, j, k + 1));
      }
    }
  }
  const position = new THREE.BufferAttribute(positions, 3);
  const points = new THREE.BufferGeometry();
  points.setAttribute("position", position);
  const lines = new THREE.BufferGeometry();
  lines.setAttribute("position", position);
  lines.setIndex(indices);
  return { points, lines };
}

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

const DIRECTIONS = [
  [1, 0, 0],
  [-1, 0, 0],
  [0, 1, 0],
  [0, -1, 0],
  [0, 0, 1],
  [0, 0, -1],
] as const;

/**
 * A self-avoiding walk along lattice edges near the middle of the crystal:
 * short straight runs joined by right-angle turns.
 */
function walkPath(seed: number, size: Size): THREE.Vector3[] {
  const center = [size.nx >> 1, size.ny >> 1, size.nz >> 1] as const;
  const reach = [5, 3, 5] as const;
  let best: number[][] = [];
  for (let attempt = 0; attempt < 8; attempt++) {
    const rand = mulberry32(seed * 7919 + attempt * 104729 + 17);
    const pick = (n: number) => Math.floor(rand() * n);
    let pos = [
      center[0] - 4 + pick(3),
      center[1] - 1 + pick(3),
      center[2] - 4 + pick(3),
    ];
    const nodes = [pos];
    const visited = new Set([pos.join()]);
    let axis = -1;
    while (nodes.length <= PATH_EDGES) {
      const options = DIRECTIONS.map((_, index) => index)
        .filter((index) => index >> 1 !== axis)
        .sort(() => rand() - 0.5);
      let moved = false;
      for (const option of options) {
        const direction = DIRECTIONS[option]!;
        const run = 2 + pick(3);
        const steps: number[][] = [];
        let next = pos;
        for (let step = 0; step < run; step++) {
          next = next.map((value, index) => value + direction[index]!);
          const open =
            next.every(
              (value, index) =>
                Math.abs(value - center[index]!) <= reach[index]!,
            ) && !visited.has(next.join());
          if (!open) break;
          steps.push(next);
        }
        if (steps.length === 0) continue;
        for (const step of steps) {
          nodes.push(step);
          visited.add(step.join());
        }
        pos = steps[steps.length - 1]!;
        axis = option >> 1;
        moved = true;
        break;
      }
      if (!moved) break;
    }
    if (nodes.length > best.length) best = nodes;
    if (best.length > PATH_EDGES * 0.7) break;
  }
  return best.map(([i, j, k]) =>
    toWorld(i!, j!, k!, size, new THREE.Vector3()),
  );
}

/** The path as a curve, parameterized by distance travelled. */
class PathCurve extends THREE.Curve<THREE.Vector3> {
  readonly nodes: readonly THREE.Vector3[];
  private readonly lengths: number[] = [0];

  constructor(nodes: readonly THREE.Vector3[]) {
    super();
    this.nodes = nodes;
    for (let i = 1; i < nodes.length; i++) {
      this.lengths.push(
        this.lengths[i - 1]! + nodes[i]!.distanceTo(nodes[i - 1]!),
      );
    }
    this.arcLengthDivisions = nodes.length * 8;
  }

  get edges() {
    return this.nodes.length - 1;
  }

  /** Distance to node `index`, as a fraction of the whole path. */
  fractionAt(index: number) {
    return this.lengths[index]! / this.lengths[this.lengths.length - 1]!;
  }

  override getPoint(t: number, target = new THREE.Vector3()) {
    const total = this.lengths[this.lengths.length - 1]!;
    const distance = Math.min(1, Math.max(0, t)) * total;
    let i = 1;
    while (i < this.lengths.length - 1 && this.lengths[i]! < distance) i++;
    const from = this.lengths[i - 1]!;
    const span = this.lengths[i]! - from || 1;
    return target
      .copy(this.nodes[i - 1]!)
      .lerp(this.nodes[i]!, (distance - from) / span);
  }
}

/* ── Scene ─────────────────────────────────────────────────────────────── */

/**
 * Mounts the scene into `mount` and runs it until disposed. `getState` is
 * read every frame. Returns `null` when WebGL is unavailable.
 */
export function createCountdownField(
  mount: HTMLElement,
  getState: () => CountdownFieldState,
  { reducedMotion }: { reducedMotion: boolean },
): CountdownField | null {
  if (typeof ResizeObserver === "undefined") return null;
  const maskCanvas = document.createElement("canvas");
  const ctx = maskCanvas.getContext("2d");
  if (!ctx) return null;

  const coarse = window.matchMedia("(pointer: coarse)").matches;
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: !coarse,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }
  // Rendering resolution: capped up front, then lowered if frames run slow.
  let pixelRatio = Math.min(window.devicePixelRatio || 1, coarse ? 1.5 : 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 0);
  renderer.domElement.setAttribute("aria-hidden", "true");
  // Sized by the mount, so the canvas can never push its container wider.
  renderer.domElement.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;display:block";
  mount.appendChild(renderer.domElement);

  // Slot count and positions are fixed for the life of the scene.
  let shown = getState().text;
  const layout = layoutSlots(shown);
  const unit = coarse ? 88 : 128;
  maskCanvas.width = Math.ceil(layout.width * unit);
  maskCanvas.height = Math.ceil(layout.height * unit);
  const maskAspect = maskCanvas.width / maskCanvas.height;
  drawDigits(ctx, shown, layout.slots, unit);

  const mask = new THREE.CanvasTexture(maskCanvas);
  mask.colorSpace = THREE.NoColorSpace;
  mask.generateMipmaps = true;
  mask.minFilter = THREE.LinearMipmapLinearFilter;
  mask.magFilter = THREE.LinearFilter;

  const slotCount = Math.min(layout.slots.length, MAX_SLOTS);
  const digitEdges = new Array<number>(MAX_SLOTS + 1).fill(1);
  layout.slots.slice(0, slotCount).forEach((slot, index) => {
    digitEdges[index] = slot.x / layout.width;
  });
  // The first and last slots also own the padding beside them.
  digitEdges[0] = 0;
  const scatter = new Array<number>(MAX_SLOTS).fill(0);

  // Shared by every material, so one write updates the whole scene.
  const uniforms = {
    uMask: { value: mask },
    uTime: { value: 0 },
    uAspect: { value: 1 },
    uAlign: { value: 0 },
    uGain: { value: 0 },
    uFog: { value: new THREE.Vector2(0, 0.2) },
    uRect: { value: new THREE.Vector4(0, 0, 0.4, 0.1) },
    uSlots: { value: slotCount },
    uSlotEdge: { value: digitEdges },
    uScatter: { value: scatter },
    uPointScale: { value: 40 },
    uPulse: { value: 0 },
    uPulseAmt: { value: 0 },
    uHead: { value: 0 },
    uEdges: { value: PATH_EDGES },
  };
  const tubeLevel = { uSteady: { value: 0 }, uTrail: { value: 0 } };
  const lineLevel = { uSteady: { value: 0 }, uTrail: { value: 0 } };
  const headLevel = { uAmt: { value: 0 } };

  const additive = {
    transparent: true,
    premultipliedAlpha: true,
    blending: THREE.AdditiveBlending,
    depthTest: false,
    depthWrite: false,
  } as const;
  const latticeMaterial = (points: boolean) =>
    new THREE.ShaderMaterial({
      ...additive,
      vertexShader: LATTICE_VERTEX,
      fragmentShader: LATTICE_FRAGMENT,
      uniforms: {
        ...uniforms,
        uBase: { value: points ? 0.85 : 0.22 },
        uLitGain: { value: points ? 1.1 : 0.08 },
      },
      defines: points ? { IS_POINTS: 1 } : {},
    });
  const pathMaterial = (level: typeof tubeLevel) =>
    new THREE.ShaderMaterial({
      ...additive,
      vertexShader: PATH_VERTEX,
      fragmentShader: PATH_FRAGMENT,
      uniforms: { ...uniforms, ...level },
    });
  const materials = {
    points: latticeMaterial(true),
    lines: latticeMaterial(false),
    tube: pathMaterial(tubeLevel),
    line: pathMaterial(lineLevel),
    head: new THREE.ShaderMaterial({
      ...additive,
      vertexShader: HEAD_VERTEX,
      fragmentShader: HEAD_FRAGMENT,
      uniforms: { ...uniforms, ...headLevel },
    }),
    glow: new THREE.ShaderMaterial({
      ...additive,
      vertexShader: GLOW_VERTEX,
      fragmentShader: GLOW_FRAGMENT,
      uniforms,
    }),
  };

  const size: Size = coarse
    ? { nx: 26, ny: 16, nz: 26 }
    : { nx: 36, ny: 22, nz: 36 };
  const lattice = buildLattice(size);
  const headGeometry = new THREE.BufferGeometry();
  headGeometry.setAttribute(
    "position",
    new THREE.BufferAttribute(new Float32Array(3), 3),
  );
  const glowGeometry = new THREE.PlaneGeometry(2, 2);

  const scene = new THREE.Scene();
  const head = new THREE.Points(headGeometry, materials.head);
  const tube = new THREE.Mesh(new THREE.BufferGeometry(), materials.tube);
  const line = new THREE.Line(new THREE.BufferGeometry(), materials.line);
  const objects = [
    new THREE.Mesh(glowGeometry, materials.glow),
    new THREE.LineSegments(lattice.lines, materials.lines),
    new THREE.Points(lattice.points, materials.points),
    tube,
    line,
    head,
  ];
  for (const object of objects) {
    object.frustumCulled = false;
    scene.add(object);
  }
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 400);

  /* Camera: chases the head along the path, then eases out to a far view. */
  const farDistance = size.nz * 1.1;
  const chaseOffset = new THREE.Vector3(0.34, 0.4, 0.3);
  const chase = new THREE.Vector3();
  const look = new THREE.Vector3();
  const scratch = new THREE.Vector3();
  const scratchLook = new THREE.Vector3();
  const pointer = new THREE.Vector2();
  const pointerTarget = new THREE.Vector2();
  let curve = new PathCurve([new THREE.Vector3(), new THREE.Vector3(1, 0, 0)]);

  const setPath = (seed: number) => {
    curve = new PathCurve(walkPath(seed, size));
    const edges = curve.edges;
    uniforms.uEdges.value = edges;

    tube.geometry.dispose();
    const tubeGeometry = new THREE.TubeGeometry(curve, edges * 6, 0.014, 5);
    const uv = tubeGeometry.getAttribute("uv");
    const along = new Float32Array(uv.count);
    for (let i = 0; i < uv.count; i++) along[i] = uv.getX(i);
    tubeGeometry.setAttribute("aU", new THREE.BufferAttribute(along, 1));
    tube.geometry = tubeGeometry;

    line.geometry.dispose();
    const lineGeometry = new THREE.BufferGeometry().setFromPoints([
      ...curve.nodes,
    ]);
    lineGeometry.setAttribute(
      "aU",
      new THREE.BufferAttribute(
        Float32Array.from(curve.nodes, (_, index) => curve.fractionAt(index)),
        1,
      ),
    );
    line.geometry = lineGeometry;

    // Start the chase camera in place rather than easing in from the last path.
    chase.copy(curve.nodes[0]!).add(chaseOffset);
    curve.getPoint(1.5 / edges, look);
  };

  /** Positions the camera and sets fog and path brightness for one frame. */
  const setView = (u: number, far: number, time: number, dt: number) => {
    const edges = curve.edges;
    uniforms.uHead.value = u;
    curve.getPoint(u, head.position);

    curve.getPoint(u - 1.7 / edges, scratch).add(chaseOffset);
    chase.lerp(scratch, 1 - Math.exp(-dt / 0.28));
    curve.getPoint(u + 0.6 / edges, scratch);
    look.lerp(scratch, 1 - Math.exp(-dt / 0.4));

    const angle = 0.62 + 0.12 * Math.sin(time * 0.09);
    scratch
      .set(Math.sin(angle), 0.44, Math.cos(angle))
      .normalize()
      .multiplyScalar(farDistance);
    const out = ease(far);
    camera.position.copy(chase).lerp(scratch, out);
    scratchLook.copy(look).multiplyScalar(1 - out);
    camera.lookAt(scratchLook);
    // The pointer shifts the viewpoint a little, for parallax.
    camera.translateX(pointer.x * (0.25 + 5 * out));
    camera.translateY(pointer.y * (0.25 + 5 * out));
    camera.lookAt(scratchLook);

    uniforms.uFog.value.set(
      out * (farDistance - size.nz * 0.6),
      0.2 + (0.04 - 0.2) * out,
    );
    // The highlight drains out of the path as the camera leaves it, until it
    // is only slightly brighter than any other run of lattice edges.
    const highlight = 1 - ramp(far, 0.1, 0.8);
    tubeLevel.uSteady.value = 0.45 * highlight;
    tubeLevel.uTrail.value = 1.4 * highlight;
    lineLevel.uSteady.value = 0.34 + 0.6 * highlight;
    headLevel.uAmt.value = highlight * (0.75 + 0.25 * Math.sin(time * 5));
  };

  const resize = () => {
    const width = mount.clientWidth;
    const height = mount.clientHeight;
    if (width === 0 || height === 0) return;
    renderer.setSize(width, height, false);
    const aspect = width / height;
    camera.aspect = aspect;
    camera.updateProjectionMatrix();
    uniforms.uAspect.value = aspect;
    // Size in pixels of a 0.1-unit lattice point at distance 1.
    uniforms.uPointScale.value =
      (0.1 * height * pixelRatio) /
      (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
    // As wide as the field allows, without growing tall on short strings.
    const halfHeight = Math.min((0.41 * aspect) / maskAspect, 0.19);
    uniforms.uRect.value.set(0, 0, halfHeight * maskAspect, halfHeight);
    dirty = true;
  };

  /* Digit changes: scatter the slot, swap its glyph at the peak, reform. */
  type Change = { start: number; swapped: boolean };
  const changes = new Map<number, Change>();
  let showingMessage = false;

  const redraw = () => {
    drawDigits(ctx, shown, layout.slots, unit);
    mask.needsUpdate = true;
    dirty = true;
  };
  const setSlot = (index: number, char: string) => {
    shown = shown.slice(0, index) + char + shown.slice(index + 1);
  };

  const syncDigits = (text: string, clock: number, animate: boolean) => {
    if (showingMessage || text.length !== shown.length) return;
    if (!animate) {
      changes.clear();
      scatter.fill(0);
      if (text !== shown) {
        shown = text;
        redraw();
      }
      return;
    }
    let swapped = false;
    for (let i = 0; i < slotCount; i++) {
      const change = changes.get(i);
      if (!change) {
        if (text[i] !== shown[i])
          changes.set(i, { start: clock, swapped: false });
        continue;
      }
      const age = clock - change.start;
      if (!change.swapped && age >= SCATTER_OUT) {
        setSlot(i, text[i]!);
        change.swapped = true;
        swapped = true;
      }
      if (age >= SCATTER_OUT + SCATTER_IN) {
        changes.delete(i);
        scatter[i] = 0;
      } else {
        scatter[i] =
          age < SCATTER_OUT
            ? ease(age / SCATTER_OUT)
            : 1 - ease((age - SCATTER_OUT) / SCATTER_IN);
      }
    }
    if (swapped) redraw();
  };

  /** Swaps the zeros for the completion message, as one scattering slot. */
  const syncMessage = (message: string, clock: number, since: number) => {
    const age = clock - since - MESSAGE_DELAY;
    if (age < 0) return;
    if (!showingMessage && (reducedMotion || age >= 0.5)) {
      showingMessage = true;
      changes.clear();
      scatter.fill(0);
      uniforms.uSlots.value = 1;
      digitEdges[1] = 1;
      drawMessage(ctx, message);
      mask.needsUpdate = true;
      dirty = true;
    }
    if (reducedMotion) return;
    scatter[0] = age < 0.5 ? ease(age / 0.5) : 1 - ramp(age, 0.5, 1.6);
    if (!showingMessage) {
      // Every digit scatters together before the swap.
      for (let i = 1; i < slotCount; i++) scatter[i] = scatter[0]!;
    }
  };

  let dirty = true;
  let visible = true;
  let frame = 0;
  let last = performance.now();
  // Seconds of visible animation. The first loop starts at the reveal, so the
  // countdown is readable about a second after the scene loads.
  let clock = REVEAL;
  let pathLoop = 0;
  let completeAt: number | null = null;
  let settle = 0; // eases to the far view for good once the target is reached
  let slowFrames = 0;
  let frameAvg = 16;
  setPath(pathLoop);

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const gap = (now - last) / 1000;
    last = now;
    const dt = Math.min(gap, 0.1);
    const state = getState();

    if (state.complete && completeAt === null) completeAt = clock;

    if (reducedMotion) {
      // One still frame of the whole crystal with the numerals lit; redrawn
      // only when a digit changes.
      syncDigits(state.text, clock, false);
      if (state.complete && state.completionMessage) {
        clock += dt;
        syncMessage(state.completionMessage, clock, completeAt!);
      }
      if (!dirty) return;
      uniforms.uTime.value = 11;
      uniforms.uAlign.value = 1;
      uniforms.uGain.value = 0.8;
      setView(1, 1, 11, 0);
      renderer.render(scene, camera);
      dirty = false;
      return;
    }

    clock += dt;
    // Each loop follows a new path, until the countdown has settled.
    const loopIndex = Math.floor(clock / LOOP);
    if (loopIndex !== pathLoop && settle === 0) {
      pathLoop = loopIndex;
      setPath(pathLoop);
    }
    const loop = timeline(clock % LOOP);
    if (state.complete) settle = Math.min(1, settle + dt * 0.6);
    const held = ease(settle);
    const align = Math.max(loop.align, held);
    const gain = Math.max(loop.gain, held) * ramp(clock - REVEAL, 0, FADE_IN);

    // Hidden digits and a resumed page take the new value without a scatter.
    syncDigits(state.text, clock, gap < RESUME_GAP && align > 0.05);
    if (state.complete && state.completionMessage) {
      syncMessage(state.completionMessage, clock, completeAt!);
    }

    pointerTarget.multiplyScalar(Math.exp(-dt / 2.5));
    pointer.lerp(pointerTarget, Math.min(1, dt * 3));

    uniforms.uTime.value = clock;
    uniforms.uAlign.value = align;
    uniforms.uGain.value = gain;
    if (completeAt !== null) {
      const age = clock - completeAt;
      uniforms.uPulse.value = age * 0.32;
      uniforms.uPulseAmt.value = ramp(age, 0, 0.4) * (1 - ramp(age, 1.2, 4.5));
    }
    setView(Math.max(loop.head, held), Math.max(loop.far, held), clock, dt);
    renderer.render(scene, camera);

    // Drop resolution a step when frames stay slow.
    frameAvg += (gap * 1000 - frameAvg) * 0.05;
    slowFrames = frameAvg > 24 && gap < RESUME_GAP ? slowFrames + 1 : 0;
    if (slowFrames > 45 && pixelRatio > 0.75) {
      pixelRatio = Math.max(0.75, pixelRatio * 0.8);
      renderer.setPixelRatio(pixelRatio);
      resize();
      slowFrames = 0;
      frameAvg = 16;
    }
  };

  const start = () => {
    if (frame || !visible || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };
  const stop = () => {
    cancelAnimationFrame(frame);
    frame = 0;
  };

  const onPointerMove = (event: PointerEvent) => {
    const bounds = mount.getBoundingClientRect();
    if (bounds.width === 0 || bounds.height === 0) return;
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = 0.5 - (event.clientY - bounds.top) / bounds.height;
    if (Math.abs(x) > 0.6 || Math.abs(y) > 0.6) return;
    pointerTarget.set(x, y);
  };
  const onVisibility = () => {
    if (document.hidden) {
      stop();
    } else {
      dirty = true;
      start();
    }
  };

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(mount);
  const intersectionObserver = new IntersectionObserver(([entry]) => {
    visible = entry?.isIntersecting ?? true;
    if (visible) start();
    else stop();
  });
  intersectionObserver.observe(mount);
  if (!reducedMotion) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
  }
  document.addEventListener("visibilitychange", onVisibility);
  resize();
  start();

  return {
    dispose() {
      stop();
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("visibilitychange", onVisibility);
      lattice.points.dispose();
      lattice.lines.dispose();
      headGeometry.dispose();
      glowGeometry.dispose();
      tube.geometry.dispose();
      line.geometry.dispose();
      for (const material of Object.values(materials)) material.dispose();
      mask.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
