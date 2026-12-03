import * as THREE from "three";
import type { WeldSpec } from "./pieces";

/*
 * The look is flat vector: nothing is lit. A slab is two flat colours, its
 * face and a darker side, and heat is hard bands of colour, not a glow. The
 * depth comes from the motion.
 */

const TONES = {
  ink: { face: "#FFFFFF", side: "#A9A7BD" },
  violet: { face: "#7745FF", side: "#4A27B8" },
} as const;
const WELD_BANDS = ["#FFFFFF", "#FFD84A", "#FF6A2B"];
const GRIND_BANDS = ["#FFFFFF", "#A5F0FF", "#2EC6F5"];

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const rand = (a: number, b: number) => a + Math.random() * (b - a);

/* ------------------------------------------------------------------------ */
/* The weld material: the slab appears pass by pass behind a white-hot front */
/* ------------------------------------------------------------------------ */

export type WeldUniforms = {
  uProgress: { value: number };
  uRows: { value: number };
  uBoxMin: { value: THREE.Vector2 };
  uBoxSize: { value: THREE.Vector2 };
  /** 1 = cold: the piece's own flat colour, whatever its heat. */
  uFlat: { value: number };
  uDur: { value: number };
  /** Seconds since the weld finished: the bands cool off the piece. */
  uCool: { value: number };
  uGrind: { value: number };
  uWeld: { value: THREE.Color[] };
  uGrindBands: { value: THREE.Color[] };
};

/** A piece's two materials (face, side) and the uniforms they share. */
export function weldMaterials(spec: WeldSpec) {
  const uniforms: WeldUniforms = {
    uProgress: { value: 0 },
    uRows: { value: spec.rows },
    uBoxMin: { value: new THREE.Vector2(-spec.box.w / 2, -spec.box.h / 2) },
    uBoxSize: { value: new THREE.Vector2(spec.box.w, spec.box.h) },
    uFlat: { value: 0 },
    uDur: { value: spec.dur },
    uCool: { value: 0 },
    uGrind: { value: 0 },
    uWeld: { value: WELD_BANDS.map((c) => new THREE.Color(c)) },
    uGrindBands: { value: GRIND_BANDS.map((c) => new THREE.Color(c)) },
  };
  const make = (colour: string) => {
    const base = new THREE.Color(colour);
    const material = new THREE.MeshBasicMaterial({ color: base });
    material.customProgramCacheKey = () => "bldr-weld-flat";
    material.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms, { uBase: { value: base } });
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          "#include <common>\nvarying vec3 vWeldLocal;",
        )
        .replace(
          "#include <begin_vertex>",
          "#include <begin_vertex>\nvWeldLocal = position;",
        );
      shader.fragmentShader = shader.fragmentShader
        .replace(
          "#include <common>",
          `#include <common>
varying vec3 vWeldLocal;
uniform float uProgress, uRows, uFlat, uDur, uCool, uGrind;
uniform vec2 uBoxMin, uBoxSize;
uniform vec3 uBase;
uniform vec3 uWeld[3];
uniform vec3 uGrindBands[3];`,
        )
        .replace(
          "void main() {",
          `void main() {
  // Which pass this point is on, and how far along it (passes snake).
  vec2 q = clamp((vWeldLocal.xy - uBoxMin) / uBoxSize, 0.0, 1.0);
  float row = min(floor((1.0 - q.y) * uRows), uRows - 1.0);
  float along = mod(row, 2.0) < 0.5 ? q.x : 1.0 - q.x;
  float weldAge = uProgress - (row + along) / uRows;
  if (weldAge <= 0.0) discard;`,
        )
        .replace(
          "#include <opaque_fragment>",
          `{
    // Seconds since the torch passed: white, then yellow, then orange.
    float secs = weldAge * uDur + uCool;
    vec3 band = uBase;
    if (secs < 0.035) band = mix(uWeld[0], uGrindBands[0], uGrind);
    else if (secs < 0.1) band = mix(uWeld[1], uGrindBands[1], uGrind);
    else if (secs < 0.2) band = mix(uWeld[2], uGrindBands[2], uGrind);
    outgoingLight = mix(band, uBase, step(0.5, uFlat));
  }
#include <opaque_fragment>`,
        );
    };
    return material;
  };
  const tone = TONES[spec.color];
  return { materials: [make(tone.face), make(tone.side)], uniforms };
}

/* ------------------------------------------------------------------------ */
/* Sparks: Forge's flat diamonds, thrown at the camera, falling and bouncing */
/* ------------------------------------------------------------------------ */

const SPARK_MAX = 420;
const SPARK_TINTS = [
  WELD_BANDS.map((c) => new THREE.Color(c)),
  GRIND_BANDS.map((c) => new THREE.Color(c)),
];

export function createSparks() {
  const pos = new Float32Array(SPARK_MAX * 3);
  const vel = new Float32Array(SPARK_MAX * 3);
  const life = new Float32Array(SPARK_MAX);
  const span = new Float32Array(SPARK_MAX);
  const kind = new Uint8Array(SPARK_MAX);
  const diamond = new THREE.Shape([
    new THREE.Vector2(-8, 0),
    new THREE.Vector2(0, 5),
    new THREE.Vector2(8, 0),
    new THREE.Vector2(0, -5),
  ]);
  const geometry = new THREE.ShapeGeometry(diamond);
  const material = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide });
  const mesh = new THREE.InstancedMesh(geometry, material, SPARK_MAX);
  mesh.frustumCulled = false;
  const matrix = new THREE.Matrix4();
  const at = new THREE.Vector3();
  const turn = new THREE.Quaternion();
  const size = new THREE.Vector3();
  const zAxis = new THREE.Vector3(0, 0, 1);
  const none = new THREE.Matrix4().makeScale(0, 0, 0);
  for (let i = 0; i < SPARK_MAX; i++) {
    mesh.setMatrixAt(i, none);
    mesh.setColorAt(i, SPARK_TINTS[0]![0]!);
  }
  let next = 0;
  let alive = 0;

  const emit = (
    from: THREE.Vector3,
    count: number,
    grind: boolean,
    power = 1,
  ) => {
    for (let n = 0; n < count; n++) {
      const i = next;
      next = (next + 1) % SPARK_MAX;
      const dir = new THREE.Vector3(
        rand(-1, 1),
        rand(-0.25, 1.25),
        rand(0.15, 1.2),
      ).normalize();
      const speed = rand(220, 700) * power;
      pos.set([from.x, from.y, from.z + 2], i * 3);
      vel.set([dir.x * speed, dir.y * speed, dir.z * speed], i * 3);
      span[i] = rand(0.3, 0.85);
      life[i] = span[i]!;
      kind[i] = grind ? 1 : 0;
    }
  };

  const update = (dt: number, floor: number) => {
    alive = 0;
    const drag = Math.exp(-1.3 * dt);
    for (let i = 0; i < SPARK_MAX; i++) {
      const o = i * 3;
      if (life[i]! <= 0) {
        mesh.setMatrixAt(i, none);
        continue;
      }
      alive++;
      life[i] = life[i]! - dt;
      vel[o + 1] = vel[o + 1]! - 1500 * dt;
      for (let k = 0; k < 3; k++) {
        vel[o + k] = vel[o + k]! * drag;
        pos[o + k] = pos[o + k]! + vel[o + k]! * dt;
      }
      if (pos[o + 1]! < floor && vel[o + 1]! < 0) {
        pos[o + 1] = floor;
        vel[o + 1] = -vel[o + 1]! * 0.32;
        vel[o] = vel[o]! * 0.6;
        vel[o + 2] = vel[o + 2]! * 0.6;
      }
      // Size and colour go in steps as the spark burns out.
      const t = clamp01(life[i]! / span[i]!);
      const stage = t > 0.66 ? 0 : t > 0.33 ? 1 : 2;
      const scale = [1, 0.72, 0.42][stage]!;
      const speed = Math.hypot(vel[o]!, vel[o + 1]!);
      at.set(pos[o]!, pos[o + 1]!, pos[o + 2]!);
      turn.setFromAxisAngle(zAxis, Math.atan2(vel[o + 1]!, vel[o]!));
      size.set(scale * (1 + speed / 420), scale, 1);
      mesh.setMatrixAt(i, matrix.compose(at, turn, size));
      mesh.setColorAt(i, SPARK_TINTS[kind[i]!]![stage]!);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
  };

  return {
    mesh,
    emit,
    update,
    clear: () => life.fill(0),
    get alive() {
      return alive;
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
      mesh.dispose();
    },
  };
}

/* ------------------------------------------------------------------------ */
/* The arc: a flat four-point star at the torch tip, flickering in steps     */
/* ------------------------------------------------------------------------ */

function star(radius: number) {
  const points: THREE.Vector2[] = [];
  for (let i = 0; i < 8; i++) {
    const r = i % 2 ? radius * 0.3 : radius;
    const a = (i / 8) * Math.PI * 2;
    points.push(new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r));
  }
  return new THREE.ShapeGeometry(new THREE.Shape(points));
}

export function createArc() {
  const group = new THREE.Group();
  const outerMaterial = new THREE.MeshBasicMaterial({ color: WELD_BANDS[2] });
  const innerMaterial = new THREE.MeshBasicMaterial({ color: "#FFFFFF" });
  const outerGeometry = star(40);
  const innerGeometry = star(22);
  const outer = new THREE.Mesh(outerGeometry, outerMaterial);
  const inner = new THREE.Mesh(innerGeometry, innerMaterial);
  inner.position.z = 0.5;
  group.add(outer, inner);
  group.visible = false;

  return {
    group,
    /** `flash` is the burst when a piece is finished, 0 to about 1.5. */
    set(on: boolean, grind: boolean, clock: number, flash: number) {
      group.visible = on || flash > 0.08;
      if (!group.visible) return;
      // Two poses, swapped every 45ms: a flicker in steps, not a pulse.
      const beat = Math.floor(clock / 0.045) % 2;
      group.rotation.z = beat ? Math.PI / 4 : 0;
      group.scale.setScalar((on ? (beat ? 1 : 0.68) : 0) + flash * 1.5);
      outerMaterial.color.set(grind ? GRIND_BANDS[2]! : WELD_BANDS[2]!);
    },
    dispose() {
      outerGeometry.dispose();
      innerGeometry.dispose();
      outerMaterial.dispose();
      innerMaterial.dispose();
    },
  };
}
