import * as THREE from "three";

/**
 * The /quantum hero scene: a field of interfering light waves that lines up
 * to spell a countdown, holds it, then drifts apart again.
 *
 * One full-screen quad. Each pixel sums a phasor per wave source; the squared
 * length of the sum is the brightness, so sources that agree make bright
 * ridges and sources that disagree go dark. The numerals come from a mask
 * drawn on a 2D canvas: inside it the sources are pulled into phase, which is
 * what makes the digits read as part of the field rather than text on top.
 *
 * Quantum-inspired artwork, not a simulation.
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

/** Length of one emergence-to-dissolution loop, in seconds. */
const LOOP = 18;
const MAX_SLOTS = 16;
/** Seconds a changing digit takes to scatter, and then to reform. */
const SCATTER_OUT = 0.1;
const SCATTER_IN = 0.3;
/** A frame gap longer than this counts as the page having been inactive. */
const RESUME_GAP = 1.5;
const MESSAGE_DELAY = 3.5;

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform sampler2D uMask;
  uniform float uTime;
  uniform float uAspect;
  uniform float uAlign;
  uniform float uGain;
  uniform vec4 uRect; // digit block: center.xy, half size.zw
  uniform int uSlots;
  uniform float uSlotEdge[${MAX_SLOTS + 1}];
  uniform float uScatter[${MAX_SLOTS}];
  uniform vec2 uPointer;
  uniform float uPointerAmt;
  uniform float uPulse; // radius of the completion pulse
  uniform float uPulseAmt;

  const vec3 VIOLET = vec3(0.62, 0.45, 0.98);
  const vec3 CYAN = vec3(0.33, 0.80, 0.92);

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x),
      f.y
    );
  }

  void main() {
    vec2 p = (vUv - 0.5) * vec2(uAspect, 1.0);
    // Very slow camera drift; the digits move less than the field.
    vec2 drift = 0.014 * vec2(sin(uTime * 0.05), cos(uTime * 0.041));
    vec2 q = p + drift;
    vec2 mp = p + drift * 0.35;

    vec2 muv = (mp - uRect.xy) / (2.0 * uRect.zw) + 0.5;
    float inside = step(0.0, muv.x) * step(muv.x, 1.0) *
      step(0.0, muv.y) * step(muv.y, 1.0);

    float scatter = 0.0;
    for (int i = 0; i < ${MAX_SLOTS}; i++) {
      if (i >= uSlots) break;
      scatter += uScatter[i] *
        step(uSlotEdge[i], muv.x) * step(muv.x, uSlotEdge[i + 1]);
    }
    scatter *= inside;

    float pr = length(p - uPointer);
    float disturb = uPointerAmt * exp(-pr * pr / 0.018);

    float align = uAlign * (1.0 - 0.8 * scatter) * (1.0 - 0.9 * disturb);

    // Before alignment the mask is read blurred, displaced and broken up, so
    // the bright regions only hint at the digits.
    vec2 jitter = vec2(
      noise(q * 8.0 + uTime * 0.13),
      noise(q * 8.0 - uTime * 0.11 + 17.3)
    ) - 0.5;
    float loose = 1.0 - smoothstep(0.15, 0.95, align);
    vec2 suv = muv + jitter * (0.05 * loose + 0.07 * scatter) / (2.0 * uRect.zw);
    float lod = 4.2 * loose + 2.5 * scatter;
    float m = inside * textureLod(uMask, suv, lod).r;
    float fragments = smoothstep(0.38, 0.62, noise(q * 13.0 + uTime * 0.22));
    m *= mix(fragments, 1.0, smoothstep(0.35, 0.9, align));
    float near = inside * textureLod(uMask, muv, 5.0).r;

    // How firmly this pixel's sources are locked in phase.
    float lock = align * smoothstep(0.22 - 0.14 * loose, 0.6 - 0.3 * loose, m);

    vec2 sum = vec2(0.0);
    float total = 0.0;
    for (int i = 0; i < SOURCES; i++) {
      float fi = float(i);
      // Sources sit along one side, so their fronts cross at shallow angles
      // and reinforce in long ridges rather than a lattice of dots.
      float angle = 3.3 + 1.7 * fi / float(SOURCES - 1) +
        0.22 * sin(uTime * 0.031 * (1.0 + 0.3 * fi) + fi * 1.7);
      vec2 source = vec2(cos(angle) * 0.8 * uAspect, sin(angle) * 0.95);
      float d = length(q - source);
      float k = 38.0 + 6.0 * fi;
      float phase = k * d + 1.7 * fi + 0.6 * sin(uTime * 0.11 + fi * 2.1);
      phase += disturb * 5.0 * sin(pr * 38.0 - uTime * 4.0 + fi * 1.9);
      // Slow pulses travelling out from each source.
      float amp = (0.72 + 0.28 * sin(d * 7.0 - uTime * 0.8 + fi * 1.3)) /
        (1.0 + 0.9 * d);
      // Two lead sources draw long ridges; the rest add fine detail.
      amp *= i < 2 ? 1.0 : 0.42;
      // Locked sources swing into phase and reinforce each other.
      sum += amp * mix(vec2(cos(phase), sin(phase)), vec2(1.0, 0.0), lock);
      total += amp;
    }

    float intensity = dot(sum, sum) / (total * total);
    // Travelling crests: fine in the open field, broad inside the numerals.
    float carrier = uTime * 1.5 - mix(0.0, 15.0 * length(q + vec2(0.9 * uAspect, -0.3)), lock);
    float crest = sum.x * cos(carrier) + sum.y * sin(carrier);
    crest = crest * crest / (total * total);
    float b = mix(intensity, crest * 1.7, mix(0.28, 0.16, lock));

    // The field recedes around the digits while they are held.
    b *= uGain * (1.0 - smoothstep(0.45, 1.0, uAlign) * (0.45 + 0.4 * near) * (1.0 - lock));
    b += lock * 0.3;
    b += near * align * 0.1; // bloom, kept low so counters stay open

    float ring = length(mp - uRect.xy) - uPulse;
    b += uPulseAmt * exp(-ring * ring / 0.004) * (0.25 + 0.5 * intensity);

    // Fade to nothing toward the edges so the canvas has no visible frame.
    vec2 e = abs(vUv - 0.5) * 2.0;
    b *= (1.0 - smoothstep(0.8, 1.0, e.x)) * (1.0 - smoothstep(0.55, 1.0, e.y));

    float hue = 0.5 + 0.5 * sin(atan(sum.y, sum.x) + q.x * 2.2 + uTime * 0.05);
    vec3 color = mix(VIOLET, CYAN, hue) * b;
    color += vec3(0.95, 0.97, 1.0) * pow(clamp(b - 0.5, 0.0, 1.0), 1.4) * 1.5;
    color = 1.0 - exp(-color * 1.35);
    float alpha = clamp(max(color.r, max(color.g, color.b)), 0.0, 1.0);
    gl_FragColor = vec4(color, alpha);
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

/** Alignment and field gain over one loop. Both end where they begin. */
function timeline(t: number) {
  const align =
    0.72 * ramp(t, 3.5, 8) + // sources synchronize, fragments appear
    0.28 * ramp(t, 8, 10) - // reveal; held until 15
    ramp(t, 15, LOOP); // dissolution
  const gain = 0.62 + 0.38 * (ramp(t, 0, 4) - ramp(t, 16, LOOP));
  return { align, gain };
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

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: false,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }
  const coarse = window.matchMedia("(pointer: coarse)").matches;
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

  const uniforms = {
    uMask: { value: mask },
    uTime: { value: 0 },
    uAspect: { value: 1 },
    uAlign: { value: 0 },
    uGain: { value: 0 },
    uRect: { value: new THREE.Vector4(0, 0, 0.4, 0.1) },
    uSlots: { value: slotCount },
    uSlotEdge: { value: digitEdges },
    uScatter: { value: scatter },
    uPointer: { value: new THREE.Vector2(9, 9) },
    uPointerAmt: { value: 0 },
    uPulse: { value: 0 },
    uPulseAmt: { value: 0 },
  };
  const material = new THREE.ShaderMaterial({
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms,
    defines: { SOURCES: coarse ? 4 : 5 },
    transparent: true,
    premultipliedAlpha: true,
    depthTest: false,
    depthWrite: false,
  });
  const geometry = new THREE.PlaneGeometry(2, 2);
  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  const scene = new THREE.Scene();
  scene.add(mesh);
  const camera = new THREE.Camera();

  const resize = () => {
    const width = mount.clientWidth;
    const height = mount.clientHeight;
    if (width === 0 || height === 0) return;
    renderer.setSize(width, height, false);
    const aspect = width / height;
    uniforms.uAspect.value = aspect;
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
  let clock = 0; // seconds of visible animation
  let completeAt: number | null = null;
  let settle = 0; // eases alignment to full once the target is reached
  let pointerAmt = 0;
  let pointerTarget = 0;
  let slowFrames = 0;
  let frameAvg = 16;

  const tick = (now: number) => {
    frame = requestAnimationFrame(tick);
    const gap = (now - last) / 1000;
    last = now;
    const dt = Math.min(gap, 0.1);
    const state = getState();

    if (state.complete && completeAt === null) completeAt = clock;

    if (reducedMotion) {
      // One still, softly lit frame; redrawn only when a digit changes.
      syncDigits(state.text, clock, false);
      if (state.complete && state.completionMessage) {
        clock += dt;
        syncMessage(state.completionMessage, clock, completeAt!);
      }
      if (!dirty) return;
      uniforms.uTime.value = 11;
      uniforms.uAlign.value = 1;
      uniforms.uGain.value = 0.8;
      renderer.render(scene, camera);
      dirty = false;
      return;
    }

    clock += dt;
    const loop = timeline(clock % LOOP);
    if (state.complete) settle = Math.min(1, settle + dt * 0.6);
    const align = Math.max(loop.align, ease(settle));
    const gain = Math.max(loop.gain, ease(settle)) * ramp(clock, 0, 2.5);

    // Hidden digits and a resumed page take the new value without a scatter.
    syncDigits(state.text, clock, gap < RESUME_GAP && align > 0.05);
    if (state.complete && state.completionMessage) {
      syncMessage(state.completionMessage, clock, completeAt!);
    }

    pointerTarget *= Math.exp(-dt / 0.35);
    pointerAmt += (pointerTarget - pointerAmt) * Math.min(1, dt * 6);

    uniforms.uTime.value = clock;
    uniforms.uAlign.value = align;
    uniforms.uGain.value = gain;
    uniforms.uPointerAmt.value = pointerAmt;
    if (completeAt !== null) {
      const age = clock - completeAt;
      uniforms.uPulse.value = age * 0.32;
      uniforms.uPulseAmt.value = ramp(age, 0, 0.4) * (1 - ramp(age, 1.2, 4.5));
    }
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
    uniforms.uPointer.value.set(x * uniforms.uAspect.value, y);
    pointerTarget = 1;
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
      geometry.dispose();
      material.dispose();
      mask.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
