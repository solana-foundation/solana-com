import * as THREE from "three";
import { LOCKUP_VIEWBOX } from "../heroLockup";
import { INTRO_DONE_EVENT } from "../introEvents";
import {
  createArc,
  createSparks,
  weldMaterials,
  type WeldUniforms,
} from "./fx";
import { cut, outlines, shapesOf, slab } from "./geometry";
import { PERCH, WELDS, type WeldSpec } from "./pieces";
import { buildRobot, ROBOT_HALF } from "./robot";

/*
 * Forge welds the lock-up into being.
 *
 * The camera is set so the plane z = 0 lands exactly on the SVG lock-up: one
 * world unit is one lock-up unit, y up. Every piece is a slab whose front face
 * sits on that plane, so once the camera is back straight on and the metal has
 * cooled to its flat colour, the canvas and the SVG are the same picture and
 * the page swaps to the SVG without a seam.
 */

export type WeldHost = {
  /** The section the canvas fills. */
  section: HTMLElement;
  /** The finished SVG lock-up: the scene lines up with it. */
  stage: HTMLElement;
  /** Show or hide one piece of the SVG lock-up. */
  showPiece(id: string, on: boolean): void;
  /** The scene has drawn its first frame (the blueprint is on screen). */
  onFirstFrame(): void;
  /** A (re)build has started: hide the copy. */
  onBuildStart(): void;
  /** The lock-up is the SVG again: show the copy. */
  onBuilt(): void;
};

export type ForgeWeld = { replay(): void; dispose(): void };

const VB = LOCKUP_VIEWBOX;
const FOV = 30;
const CENTRE = new THREE.Vector3(VB.width / 2, -VB.height / 2, 0);
const PERCH_AT = new THREE.Vector3(PERCH.x, -PERCH.y + ROBOT_HALF, -14);

const CANCEL = Symbol("cancel");
const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/* ------------------------------------------------------------------------ */

type Piece = {
  spec: WeldSpec;
  mesh: THREE.Mesh;
  uniforms: WeldUniforms;
  blueprint: THREE.Group;
  centre: THREE.Vector3;
  /** Whether the torch tip is over metal, in lock-up units. */
  solid(x: number, y: number): boolean;
  completedAt: number | null;
};

export function createForgeWeld(
  host: WeldHost,
  options: { speed: number },
): ForgeWeld | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: "high-performance",
    });
  } catch {
    return null;
  }
  if (!renderer.capabilities.isWebGL2) {
    renderer.dispose();
    return null;
  }

  const { section, stage } = host;
  const canvas = renderer.domElement;
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: "absolute",
    inset: "0",
    width: "100%",
    height: "100%",
    zIndex: "0",
    pointerEvents: "none",
    display: "block",
  });
  section.prepend(canvas);

  renderer.setClearColor(0x000000, 1);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(FOV, 1, 10, 30000);

  /* --- pieces ------------------------------------------------------------ */

  const ctx2d = document.createElement("canvas").getContext("2d")!;
  const blueprintLine = new THREE.LineDashedMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.26,
    dashSize: 7,
    gapSize: 5,
    depthWrite: false,
  });
  const tickLine = new THREE.LineBasicMaterial({
    color: 0xffffff,
    transparent: true,
    opacity: 0.4,
    depthWrite: false,
  });

  const pieces: Piece[] = WELDS.map((spec) => {
    const dx = spec.dx ?? 0;
    let shapes = shapesOf(spec.d, dx);
    if (spec.holes) shapes = cut(shapes, spec.holes, dx);
    const cx = spec.box.x + spec.box.w / 2;
    const cy = -(spec.box.y + spec.box.h / 2);
    const { geometry } = slab(shapes, 30, 0, { x: cx, y: cy });
    const { materials, uniforms } = weldMaterials(spec);
    const mesh = new THREE.Mesh(geometry, materials);
    mesh.position.set(cx, cy, 0);
    mesh.visible = false;
    scene.add(mesh);

    // The blueprint: the dashed outline Forge welds to, with corner ticks.
    const blueprint = new THREE.Group();
    if (spec.final) {
      for (const loop of outlines(shapes)) {
        const line = new THREE.LineLoop(
          new THREE.BufferGeometry().setFromPoints(
            loop.map((p) => new THREE.Vector3(p.x, p.y, -0.6)),
          ),
          blueprintLine,
        );
        line.computeLineDistances();
        blueprint.add(line);
      }
      const { x, y, w, h } = spec.box;
      const t = 12;
      const g = 6;
      const ticks: number[] = [];
      for (const [px, py, sx, sy] of [
        [x - g, y - g, 1, 1],
        [x + w + g, y - g, -1, 1],
        [x - g, y + h + g, 1, -1],
        [x + w + g, y + h + g, -1, -1],
      ] as const) {
        ticks.push(px, -py, 0, px + sx * t, -py, 0);
        ticks.push(px, -py, 0, px, -(py + sy * t), 0);
      }
      const tickGeometry = new THREE.BufferGeometry();
      tickGeometry.setAttribute(
        "position",
        new THREE.Float32BufferAttribute(ticks, 3),
      );
      blueprint.add(new THREE.LineSegments(tickGeometry, tickLine));
    }
    scene.add(blueprint);

    const path = new Path2D(spec.d);
    const holes = spec.holes ? new Path2D(spec.holes) : null;
    return {
      spec,
      mesh,
      uniforms,
      blueprint,
      centre: new THREE.Vector3(cx, cy, 0),
      solid: (x, y) =>
        ctx2d.isPointInPath(path, x - dx, y, "evenodd") &&
        !(holes && ctx2d.isPointInPath(holes, x - dx, y, "evenodd")),
      completedAt: null,
    };
  });

  /* --- Forge, his laser and the arc -------------------------------------- */

  const robot = buildRobot();
  scene.add(robot.root);

  // The laser: a flat cyan beam with a white core, from his visor to the tip.
  const beamGeometry = new THREE.CylinderGeometry(1, 1, 1, 4, 1, true);
  beamGeometry.translate(0, 0.5, 0);
  const beamMaterial = new THREE.MeshBasicMaterial({ color: 0x2ec6f5 });
  // The core is inside the beam, so it is drawn over it, not depth tested.
  const coreMaterial = new THREE.MeshBasicMaterial({
    color: 0xffffff,
    depthTest: false,
  });
  const beam = new THREE.Mesh(beamGeometry, beamMaterial);
  const core = new THREE.Mesh(beamGeometry, coreMaterial);
  core.renderOrder = 2;
  scene.add(beam, core);

  const arcStar = createArc();
  scene.add(arcStar.group);

  const sparks = createSparks();
  scene.add(sparks.mesh);

  /* --- rendering --------------------------------------------------------- */

  /** The camera that puts z = 0 on the SVG; the drift moves away from it. */
  const base = { x: 0, y: 0, dist: 1000, unit: 1 };
  const layout = () => {
    const width = section.clientWidth;
    const height = section.clientHeight;
    if (!width || !height) return;
    const s = section.getBoundingClientRect();
    const l = stage.getBoundingClientRect();
    const unit = l.width / VB.width;
    if (!unit) return;
    base.unit = unit;
    base.dist = height / unit / 2 / Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    base.x = (width / 2 - (l.left - s.left)) / unit;
    base.y = -(height / 2 - (l.top - s.top)) / unit;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  };

  /* --- the clock and the director ---------------------------------------- */

  let clock = 0;
  let timeScale = options.speed;
  let script = 0;
  type Waiter = { until: number; script: number; go(): void; stop(): void };
  const waiters: Waiter[] = [];
  const tweens = new Set<() => void>();

  const sleep = (seconds: number) =>
    new Promise<void>((go, stop) =>
      waiters.push({
        until: clock + seconds,
        script,
        go,
        stop: () => stop(CANCEL),
      }),
    );
  const tween = (seconds: number, draw: (k: number) => void) => {
    const mine = script;
    const start = clock;
    return new Promise<void>((go, stop) => {
      const step = () => {
        if (mine !== script) {
          tweens.delete(step);
          stop(CANCEL);
          return;
        }
        const k = clamp01((clock - start) / seconds);
        draw(k);
        if (k >= 1) {
          tweens.delete(step);
          go();
        }
      };
      tweens.add(step);
      step();
    });
  };
  /** Run a script; starting another stops the one playing. */
  const direct = (play: () => Promise<void>) => {
    const mine = ++script;
    busy = true;
    wake();
    play()
      .catch((error) => {
        if (error !== CANCEL) throw error;
      })
      .finally(() => {
        if (mine === script) busy = false;
      });
  };

  /* --- state the frame loop reads ---------------------------------------- */

  let busy = false;
  let mode: "build" | "idle" | "leaving" | "away" = "build";
  let drift = 0;
  let shake = 0;
  let wandOut = 0;
  let arc: "off" | "weld" | "grind" = "off";
  let weldPiece: Piece | null = null;
  const tip = new THREE.Vector3();
  const robotTarget = new THREE.Vector3();
  const robotVel = new THREE.Vector3();
  let stiffness = 40;
  let thrust = 0;
  let flying = true;
  const pointer = new THREE.Vector3(CENTRE.x, CENTRE.y, 0);
  let blinkAt = 2;
  let blinkUntil = 0;

  /** Where the torch tip is on a piece, `p` of the way through its weld. */
  const tipOn = (piece: Piece, p: number, out: THREE.Vector3) => {
    const { box, rows } = piece.spec;
    const r = Math.min(Math.floor(p * rows), rows - 1);
    const f = clamp01(p * rows - r);
    const along = r % 2 === 0 ? f : 1 - f;
    return out.set(
      box.x + along * box.w,
      -(box.y + ((r + 0.5) / rows) * box.h),
      1.5,
    );
  };
  const hoverFor = (piece: Piece, at: THREE.Vector3) => {
    const [hx, hy, hz] = piece.spec.hover;
    // He follows the tip loosely; the laser reaches the rest of the way.
    return robotTarget.set(
      piece.centre.x + (at.x - piece.centre.x) * 0.35 + hx,
      piece.centre.y + (at.y - piece.centre.y) * 0.25 + hy,
      hz,
    );
  };

  const resetPiece = (piece: Piece, built: boolean) => {
    piece.uniforms.uProgress.value = built ? 1 : 0;
    piece.uniforms.uFlat.value = built ? 1 : 0;
    piece.uniforms.uGrind.value = 0;
    piece.completedAt = built ? -100 : null;
    piece.mesh.visible = false;
    piece.blueprint.visible = !built;
  };

  /** Weld one piece, start to finish. */
  const weld = async (piece: Piece, seconds = piece.spec.dur) => {
    piece.mesh.visible = true;
    piece.uniforms.uGrind.value = 0;
    piece.completedAt = null;
    weldPiece = piece;
    arc = "weld";
    stiffness = 90;
    await tween(seconds, (k) => {
      piece.uniforms.uProgress.value = k;
      tipOn(piece, k, tip);
      hoverFor(piece, tip);
    });
    arc = "off";
    piece.completedAt = clock;
    piece.blueprint.visible = false;
    sparks.emit(tip, 20, false, 1.2);
    arcFlash = 1;
  };

  /** Grind a piece back off, last pass first. */
  const grind = async (piece: Piece, seconds: number) => {
    weldPiece = piece;
    piece.uniforms.uGrind.value = 1;
    piece.completedAt = null;
    arc = "grind";
    await tween(seconds, (k) => {
      const p = 1 - k;
      piece.uniforms.uProgress.value = p;
      piece.uniforms.uFlat.value *= 0.8;
      tipOn(piece, p, tip);
      hoverFor(piece, tip);
    });
    arc = "off";
    piece.mesh.visible = false;
  };

  /** Move the torch to where a piece's weld starts. */
  const travel = async (piece: Piece, seconds: number) => {
    weldPiece = piece;
    const from = tip.clone();
    const to = tipOn(piece, 0, new THREE.Vector3());
    await tween(seconds, (k) => {
      const e = easeInOut(k);
      tip.lerpVectors(from, to, e);
      tip.z += Math.sin(e * Math.PI) * 40;
      hoverFor(piece, tip);
    });
  };

  const visor = (up: boolean, seconds = 0.18) => {
    const from = robot.visorUp;
    return tween(seconds, (k) =>
      robot.setVisor(from + ((up ? 1 : 0) - from) * k),
    );
  };

  const coolAll = (k: number) => {
    for (const piece of pieces) {
      if (!piece.mesh.visible) continue;
      piece.uniforms.uFlat.value = Math.max(piece.uniforms.uFlat.value, k);
    }
  };

  const handOff = () => {
    for (const piece of pieces) {
      if (piece.spec.final) host.showPiece(piece.spec.id, true);
      piece.mesh.visible = false;
      piece.blueprint.visible = false;
    }
    host.onBuilt();
  };

  const perch = async () => {
    flying = true;
    stiffness = 26;
    robotTarget.copy(PERCH_AT);
    await sleep(0.9);
    flying = false;
    stiffness = 60;
    mode = "idle";
    timeScale = 1;
  };

  /** The whole intro: fly in, weld everything, hand over, perch. */
  const intro = async () => {
    mode = "build";
    host.onBuildStart();
    timeScale = options.speed;
    for (const piece of pieces) {
      resetPiece(piece, false);
      if (piece.spec.final) host.showPiece(piece.spec.id, false);
    }
    sparks.clear();
    drift = 0;
    wandOut = 0;
    robot.setVisor(1);
    flying = true;

    // In from the top right, past the camera, to the first piece.
    const first = pieces[0]!;
    tipOn(first, 0, tip);
    const view = {
      w: section.clientWidth / base.unit,
      h: section.clientHeight / base.unit,
    };
    const entry = new THREE.CatmullRomCurve3([
      new THREE.Vector3(
        base.x + view.w / 2 + 320,
        base.y + view.h / 2 + 260,
        260,
      ),
      new THREE.Vector3(CENTRE.x + 260, CENTRE.y + 80, base.dist * 0.42),
      new THREE.Vector3(CENTRE.x - 120, CENTRE.y - 60, 380),
      hoverFor(first, tip).clone(),
    ]);
    robot.root.position.copy(entry.getPoint(0));
    robotVel.set(-900, -300, 0);
    stiffness = 30;
    const flyIn = tween(1.7, (k) => {
      robotTarget.copy(entry.getPoint(easeInOut(k)));
    });
    void tween(1.6, (k) => (drift = easeInOut(k)));
    await sleep(1.25);
    await visor(false);
    await flyIn;
    // The laser shoots out.
    await tween(0.22, (k) => (wandOut = easeOut(k)));

    for (let i = 0; i < pieces.length; i++) {
      const piece = pieces[i]!;
      if (i > 0) await travel(piece, 0.13);
      await weld(piece);
      if (piece.spec.id === "zero") {
        // //00 becomes //01: grind the 0 off, weld the 1.
        await sleep(0.12);
        await grind(piece, 0.4);
        await sleep(0.06);
      }
    }
    shake = 1;
    arcFlash = 1.6;

    // Cool down, come back straight on, laser off.
    void tween(0.25, (k) => (wandOut = 1 - easeInOut(k)));
    await tween(0.85, (k) => {
      const e = easeInOut(k);
      drift = 1 - e;
      coolAll(e);
    });
    handOff();
    window.dispatchEvent(new Event(INTRO_DONE_EVENT));
    await sleep(0.15);
    await visor(true, 0.3);
    blinkUntil = clock + 0.12;
    await perch();
  };

  /** Clicked: he grinds one letter off and welds it back. */
  const reweld = async () => {
    const choices = pieces.filter(
      (p) => p.spec.final && p.spec.id !== "tab" && p.spec.id !== "ep-slashes",
    );
    const piece = choices[Math.floor(Math.random() * choices.length)]!;
    mode = "build";
    flying = true;
    stiffness = 40;
    await visor(false);
    tipOn(piece, 1, tip);
    hoverFor(piece, tip);
    piece.mesh.visible = true;
    piece.uniforms.uProgress.value = 1;
    piece.uniforms.uFlat.value = 1;
    piece.completedAt = -100;
    piece.blueprint.visible = true;
    await sleep(0.45);
    host.showPiece(piece.spec.id, false);
    await tween(0.18, (k) => (wandOut = easeOut(k)));
    await grind(piece, 0.45);
    await sleep(0.1);
    await travel(piece, 0.12);
    piece.uniforms.uFlat.value = 0;
    await weld(piece, piece.spec.dur * 1.2);
    void tween(0.2, (k) => (wandOut = 1 - k));
    await tween(0.6, (k) => (piece.uniforms.uFlat.value = easeInOut(k)));
    host.showPiece(piece.spec.id, true);
    piece.mesh.visible = false;
    await visor(true, 0.25);
    await perch();
  };

  /* --- input ------------------------------------------------------------- */

  const raycaster = new THREE.Raycaster();
  const ndc = new THREE.Vector2();
  const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
  const aim = (event: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    ndc.set(
      ((event.clientX - r.left) / r.width) * 2 - 1,
      -((event.clientY - r.top) / r.height) * 2 + 1,
    );
    raycaster.setFromCamera(ndc, camera);
  };
  const overRobot = () =>
    mode === "idle" &&
    raycaster.intersectObjects(robot.solids, false).length > 0;

  const onPointerMove = (event: PointerEvent) => {
    aim(event);
    raycaster.ray.intersectPlane(plane, pointer);
    section.style.cursor = overRobot() ? "pointer" : "";
    wake();
  };
  const onPointerDown = (event: PointerEvent) => {
    if ((event.target as Element).closest("a, button, input")) return;
    aim(event);
    if (overRobot()) {
      section.style.cursor = "";
      direct(reweld);
    } else if (mode === "build" && busy) {
      // Impatient? Fast forward.
      timeScale = options.speed * 4;
    }
  };
  section.addEventListener("pointermove", onPointerMove);
  section.addEventListener("pointerdown", onPointerDown);

  /** Scroll away and he flies off; come back to the top and so does he. */
  const onScroll = () => {
    const h = section.offsetHeight;
    const y = window.scrollY;
    if (mode === "idle" && !busy && y > h * 0.4) {
      mode = "leaving";
      flying = true;
      stiffness = 18;
      robotTarget.set(base.x + 2200, PERCH_AT.y + 1600, 200);
      wake();
      window.setTimeout(() => {
        if (mode === "leaving") mode = "away";
      }, 1400);
    } else if ((mode === "away" || mode === "leaving") && y < h * 0.15) {
      robot.root.position.set(base.x + 1600, PERCH_AT.y + 900, 200);
      robotVel.set(-600, -200, 0);
      direct(perch);
    }
  };
  window.addEventListener("scroll", onScroll, { passive: true });

  let onScreen = true;
  const observer = new IntersectionObserver(([entry]) => {
    onScreen = !!entry?.isIntersecting;
    if (onScreen) wake();
  });
  observer.observe(section);

  const resize = new ResizeObserver(layout);
  resize.observe(section);
  resize.observe(stage);

  /* --- the frame --------------------------------------------------------- */

  let raf = 0;
  let last = 0;
  let first = true;
  let arcFlash = 0;
  const q = new THREE.Quaternion();
  const euler = new THREE.Euler();
  const eyeAt = new THREE.Vector3();
  const reach = new THREE.Vector3();
  const up = new THREE.Vector3(0, 1, 0);
  const spring = new THREE.Vector3();
  const eyesRest = robot.eyes.position.clone();
  const look = new THREE.Vector2();

  const frame = (now: number) => {
    raf = 0;
    const real = last ? Math.min(0.05, (now - last) / 1000) : 1 / 60;
    last = now;
    const dt = real * (mode === "idle" ? 1 : timeScale);
    clock += dt;

    for (let i = waiters.length - 1; i >= 0; i--) {
      const w = waiters[i]!;
      if (w.script !== script) {
        waiters.splice(i, 1);
        w.stop();
      } else if (clock >= w.until) {
        waiters.splice(i, 1);
        w.go();
      }
    }
    for (const step of [...tweens]) step();

    // Camera: straight on at drift 0; a slow orbit and lean-in at 1.
    const lean = weldPiece ? weldPiece.centre : CENTRE;
    const pivot = CENTRE.clone().lerp(lean, 0.1 * drift);
    euler.set(
      0.08 * drift,
      -0.13 * drift + 0.03 * drift * Math.sin(clock * 0.5),
      0,
    );
    q.setFromEuler(euler);
    const offset = new THREE.Vector3(base.x, base.y, base.dist)
      .sub(CENTRE)
      .multiplyScalar(1 - 0.03 * drift)
      .applyQuaternion(q);
    camera.position.copy(pivot).add(offset);
    camera.quaternion.copy(q);
    if (shake > 0.001) {
      camera.position.x += rand(-1, 1) * shake * 7;
      camera.position.y += rand(-1, 1) * shake * 7;
      shake *= Math.exp(-dt * 9);
    }

    // Forge: a damped spring towards his mark, banking into the turns.
    // Stepped in small slices: one long step (fast forward, a slow frame)
    // would overshoot and throw him out of the scene.
    const k = stiffness;
    const slices = Math.max(1, Math.ceil(dt / 0.006));
    const h = dt / slices;
    for (let i = 0; i < slices; i++) {
      spring
        .copy(robotTarget)
        .sub(robot.root.position)
        .multiplyScalar(k)
        .addScaledVector(robotVel, -2 * Math.sqrt(k));
      robotVel.addScaledVector(spring, h);
      robot.root.position.addScaledVector(robotVel, h);
    }
    const bank = THREE.MathUtils.clamp(-robotVel.x * 0.0006, -0.55, 0.55);
    robot.root.rotation.z +=
      (bank - robot.root.rotation.z) * Math.min(1, dt * 10);
    robot.root.rotation.x +=
      (THREE.MathUtils.clamp(-robotVel.y * 0.0004, -0.3, 0.3) -
        robot.root.rotation.x) *
      Math.min(1, dt * 8);
    const speed = robotVel.length();
    thrust +=
      ((flying ? 0.38 + speed / 900 : 0) - thrust) * Math.min(1, dt * 12);
    robot.setThrust(thrust, clock);
    if (flying || mode !== "idle") {
      robot.root.position.y += Math.sin(clock * 5.2) * 0.25;
    }

    // Idle: he watches the pointer and blinks.
    let lookX = 0;
    let lookY = 0;
    let turnX = 0;
    let turnY = 0;
    if (mode === "idle") {
      const head = robot.root.position;
      lookX = THREE.MathUtils.clamp((pointer.x - head.x) * 0.06, -24, 24);
      lookY = THREE.MathUtils.clamp((pointer.y - head.y) * 0.04, -12, 10);
      turnY = THREE.MathUtils.clamp((pointer.x - head.x) * 0.0007, -0.4, 0.4);
      turnX = THREE.MathUtils.clamp(
        -(pointer.y - head.y) * 0.0006,
        -0.25,
        0.25,
      );
      if (clock > blinkAt) {
        blinkUntil = clock + 0.1;
        blinkAt = clock + rand(1.8, 4.8);
      }
    }
    if (mode !== "idle" && wandOut > 0.01) {
      // Working: he keeps his visor on the weld.
      const head = robot.root.position;
      turnY = THREE.MathUtils.clamp((tip.x - head.x) * 0.0016, -0.5, 0.5);
      turnX = THREE.MathUtils.clamp(-(tip.y - head.y) * 0.0012, -0.35, 0.35);
    }
    const ease = Math.min(1, dt * 10);
    look.x += (lookX - look.x) * ease;
    look.y += (lookY - look.y) * ease;
    robot.eyes.position.set(
      eyesRest.x + look.x,
      eyesRest.y + look.y,
      eyesRest.z,
    );
    robot.head.rotation.x += (turnX - robot.head.rotation.x) * ease;
    robot.head.rotation.y += (turnY - robot.head.rotation.y) * ease;
    robot.eyes.scale.y = clock < blinkUntil ? 0.08 : 1;
    robot.root.updateMatrixWorld(true);

    // The laser: from his visor to the tip. Its width flickers in steps.
    robot.emitter.getWorldPosition(eyeAt);
    reach.copy(tip).sub(eyeAt);
    const length = reach.length() * wandOut;
    beam.visible = core.visible = wandOut > 0.01;
    if (beam.visible) {
      const wide = Math.floor(clock / 0.045) % 2 ? 4.6 : 3.2;
      beam.position.copy(eyeAt);
      beam.quaternion.setFromUnitVectors(up, reach.normalize());
      beam.scale.set(wide, length, wide);
      core.position.copy(eyeAt);
      core.quaternion.copy(beam.quaternion);
      core.scale.set(wide * 0.38, length, wide * 0.38);
    }

    // The arc: only while the tip is on metal, as a real arc would be.
    const onMetal =
      arc !== "off" && weldPiece !== null && weldPiece.solid(tip.x, -tip.y);
    if (onMetal) {
      sparks.emit(
        tip,
        Math.ceil(dt * (arc === "grind" ? 230 : 150)),
        arc === "grind",
      );
    }
    arcStar.group.position.set(tip.x, tip.y, tip.z + 3);
    arcStar.set(onMetal, arc === "grind", clock, arcFlash);
    arcFlash *= Math.exp(-dt * 9);

    sparks.update(dt, -VB.height - 30);

    for (const piece of pieces) {
      piece.uniforms.uCool.value =
        piece.completedAt === null ? 0 : Math.max(0, clock - piece.completedAt);
    }

    renderer.render(scene, camera);
    if (first) {
      first = false;
      host.onFirstFrame();
    }

    // On screen he is always alive (he watches the pointer). Off screen the
    // loop stops once nothing is playing; the observer starts it again.
    const moving = busy || mode === "leaving" || sparks.alive > 0;
    if (onScreen ? mode !== "away" || moving : moving) wake();
  };

  function wake() {
    if (!raf) {
      if (!last || performance.now() - last > 100) last = 0;
      raf = requestAnimationFrame(frame);
    }
  }

  layout();
  direct(intro);

  return {
    replay: () => direct(intro),
    dispose: () => {
      script++;
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
      resize.disconnect();
      window.removeEventListener("scroll", onScroll);
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerdown", onPointerDown);
      section.style.cursor = "";
      for (const piece of pieces) {
        piece.mesh.geometry.dispose();
        for (const material of piece.mesh.material as THREE.Material[]) {
          material.dispose();
        }
        piece.blueprint.traverse((o) => {
          if (o instanceof THREE.Line) o.geometry.dispose();
        });
      }
      blueprintLine.dispose();
      tickLine.dispose();
      robot.dispose();
      beamGeometry.dispose();
      beamMaterial.dispose();
      coreMaterial.dispose();
      arcStar.dispose();
      sparks.dispose();
      renderer.dispose();
      canvas.remove();
    },
  };
}
