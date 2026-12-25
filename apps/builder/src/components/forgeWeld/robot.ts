import * as THREE from "three";
import { shapesOf, slab } from "./geometry";

/*
 * Forge in three dimensions: the footer robot's flat parts (Forge.tsx), each
 * pushed out into a slab and stacked front to back. Parts are drawn in his
 * own SVG units (494.69 wide), centred on his middle, then scaled down.
 */
export const ROBOT_SCALE = 0.4;
const CENTRE = { x: 247.35, y: 247 };
/** Half his height in world units: from his middle to the soles of his feet. */
export const ROBOT_HALF = (494 - CENTRE.y) * ROBOT_SCALE;

const WHITE = "#F5F4FA";
const VIOLET = "#7745FF";
const CYAN = "#2EC6F5";

const rect = (x: number, y: number, w: number, h: number) =>
  `M${x} ${y}H${x + w}V${y + h}H${x}Z`;

/** A point of his drawing, in his own (centred, y up) units. */
const local = (x: number, y: number, z = 0) =>
  new THREE.Vector3(x - CENTRE.x, CENTRE.y - y, z);

export type Robot = ReturnType<typeof buildRobot>;

export function buildRobot() {
  // Flat colour, nothing lit: each part is a face and a darker side.
  const flat = (colour: string) =>
    new THREE.MeshBasicMaterial({ color: colour });
  const tone = (face: string, side: string) => [flat(face), flat(side)];
  const materials = {
    white: tone(WHITE, "#B4B2C6"),
    violet: tone(VIOLET, "#4A27B8"),
    cap: tone(VIOLET, "#4A27B8"),
    visor: tone(CYAN, "#1B8DB3"),
    eyes: tone(WHITE, "#B4B2C6"),
    black: tone("#000000", "#17171F"),
  };
  const jetMaterial = new THREE.MeshBasicMaterial({
    color: "#FF6A2B",
    side: THREE.DoubleSide,
  });
  const jetCoreMaterial = new THREE.MeshBasicMaterial({
    color: "#FFD84A",
    side: THREE.DoubleSide,
  });

  const root = new THREE.Group();
  const body = new THREE.Group();
  body.scale.setScalar(ROBOT_SCALE);
  root.add(body);
  const solids: THREE.Mesh[] = [];

  /** One part: a path pushed `depth` back from `front`, under `parent`. */
  const part = (
    d: string,
    depth: number,
    front: number,
    material: THREE.Material[],
    parent: THREE.Object3D,
  ) => {
    const { geometry, x, y } = slab(shapesOf(d), depth, 0);
    const mesh = new THREE.Mesh(geometry, material);
    const pivot = parent.userData.pivot as THREE.Vector3 | undefined;
    mesh.position.set(
      x - CENTRE.x - (pivot?.x ?? 0),
      y + CENTRE.y - (pivot?.y ?? 0),
      front,
    );
    parent.add(mesh);
    solids.push(mesh);
    return mesh;
  };

  const group = (parent: THREE.Object3D, pivot = new THREE.Vector3()) => {
    const g = new THREE.Group();
    const parentPivot = parent.userData.pivot as THREE.Vector3 | undefined;
    g.position.copy(pivot).sub(parentPivot ?? new THREE.Vector3());
    g.userData.pivot = pivot;
    parent.add(g);
    return g;
  };

  const legs = group(body);
  part(rect(109.93, 425.29, 109.93, 68.7), 70, 0, materials.white, legs);
  part(rect(274.83, 425.29, 109.93, 68.7), 70, 0, materials.white, legs);

  const hips = group(body);
  part(rect(117.49, 341.47, 259.71, 68.7), 90, 8, materials.white, hips);

  const arms = group(body);
  part(rect(54.97, 341.47, 47.4, 68.7), 60, 14, materials.white, arms);
  part(rect(392.31, 341.47, 47.41, 68.7), 60, 14, materials.white, arms);

  const shoulders = group(body);
  part(
    "M403.14 257.64H91.55L0 326.35H494.69Z",
    110,
    20,
    materials.white,
    shoulders,
  );
  for (const vent of [
    "M232.6 270.7H271.1L261.9 281.25H223.5Z",
    "M223.5 286.71H261.9L271.1 297.28H232.6Z",
    "M232.6 302.73H271.1L261.9 313.3H223.5Z",
  ]) {
    part(vent, 4, 22, materials.black, shoulders);
  }

  // The head turns about the middle of its chin.
  const head = group(body, local(247.35, 242.53));
  part(rect(102, 68, 290.3, 106), 90, 6, materials.black, head);
  part(
    "M439.72 173.81H54.97L146.52 242.53H348.17Z",
    100,
    20,
    materials.violet,
    head,
  );
  part(rect(54.97, 90, 47.4, 68.7), 100, 20, materials.violet, head);
  part(rect(392.31, 90, 47.41, 68.7), 100, 20, materials.violet, head);
  const cap = part(
    "M146.07 0H347.72L439.28 68.7H54.52Z",
    100,
    22,
    materials.cap,
    head,
  );
  const eyes = group(head, local(247, 132.2));
  part(rect(175.91, 105.96, 47.41, 52.46), 10, 18, materials.eyes, eyes);
  part(rect(270.55, 105.96, 47.4, 52.46), 10, 18, materials.eyes, eyes);
  // The visor is his welding mask: down over the eyes while he works.
  const visor = part(
    "M377.5 124.35 331.6 90H163.6L117.7 124.35 163.6 158.7H331.6Z",
    12,
    36,
    materials.visor,
    head,
  );
  const visorDownY = visor.position.y;

  // Jet boots: a flame under each foot.
  const jets: THREE.Group[] = [];
  const flame = new THREE.ConeGeometry(1, 1, 4, 1, true);
  flame.rotateX(Math.PI);
  flame.translate(0, -0.5, 0);
  for (const x of [164.9, 329.8]) {
    const jet = new THREE.Group();
    jet.position.copy(local(x, 494, -30));
    const outer = new THREE.Mesh(flame, jetMaterial);
    outer.scale.set(40, 1, 40);
    const core = new THREE.Mesh(flame, jetCoreMaterial);
    core.scale.set(18, 0.6, 18);
    core.position.z = 14;
    jet.add(outer, core);
    jet.scale.y = 0;
    body.add(jet);
    jets.push(jet);
  }

  // Where his laser leaves: the middle of the visor's face.
  const emitter = new THREE.Object3D();
  emitter.position
    .copy(local(247.6, 124.35, 38))
    .sub(head.userData.pivot as THREE.Vector3);
  head.add(emitter);

  let visorUp = 0;

  return {
    root,
    body,
    head,
    eyes,
    arms,
    hips,
    legs,
    shoulders,
    emitter,
    solids,
    /** 0 = mask down (welding), 1 = lifted onto the brow. */
    setVisor(up: number) {
      visorUp = up;
      visor.position.y = visorDownY + 90 * up;
      visor.visible = up < 0.999;
      cap.material = up > 0.5 ? materials.visor : materials.cap;
    },
    get visorUp() {
      return visorUp;
    },
    /** Jet flame length, 0 (off) to about 1.3 (full burn). */
    setThrust(amount: number, time: number) {
      jets.forEach((jet, i) => {
        const flicker = 0.82 + 0.18 * Math.sin(time * 61 + i * 2.3);
        jet.scale.y = amount <= 0.01 ? 0 : (40 + amount * 170) * flicker;
        jet.visible = amount > 0.01;
      });
    },
    dispose() {
      flame.dispose();
      for (const mesh of solids) mesh.geometry.dispose();
      for (const pair of Object.values(materials)) {
        for (const material of pair) material.dispose();
      }
      jetMaterial.dispose();
      jetCoreMaterial.dispose();
    },
  };
}
