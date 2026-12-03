import * as THREE from "three";
import { SVGLoader } from "three/addons/loaders/SVGLoader.js";

const loader = new SVGLoader();
const CURVE_POINTS = 6;

const flipPoints = (points: THREE.Vector2[], dx: number) =>
  points.map((p) => new THREE.Vector2(p.x + dx, -p.y));

/**
 * The filled shapes of an SVG path (even-odd), in world orientation: SVG's y
 * runs down, the scene's runs up.
 */
export function shapesOf(d: string, dx = 0): THREE.Shape[] {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}" fill="#000" fill-rule="evenodd"/></svg>`;
  const shapes: THREE.Shape[] = [];
  for (const path of loader.parse(svg).paths) {
    for (const shape of path.toShapes()) {
      const flipped = new THREE.Shape(
        flipPoints(shape.getPoints(CURVE_POINTS), dx),
      );
      flipped.holes = shape.holes.map(
        (hole) => new THREE.Path(flipPoints(hole.getPoints(CURVE_POINTS), dx)),
      );
      shapes.push(flipped);
    }
  }
  return shapes;
}

/** Cut `holes` (a path of its own) out of every shape. */
export function cut(shapes: THREE.Shape[], holes: string, dx = 0) {
  const outlines = shapesOf(holes, dx).map(
    (s) => new THREE.Path(s.getPoints(CURVE_POINTS)),
  );
  for (const shape of shapes) shape.holes.push(...outlines);
  return shapes;
}

/**
 * Extrude shapes back from z = 0, so the front face sits on the plane the
 * camera maps one-to-one onto the page. The bevel stays inside the outline,
 * so seen straight on the slab covers exactly what the SVG does.
 * The geometry is centred on `centre` (world x, y), or on its own box.
 */
export function slab(
  shapes: THREE.Shape[],
  depth: number,
  bevel: number,
  centre?: { x: number; y: number },
) {
  const geometry = new THREE.ExtrudeGeometry(shapes, {
    depth,
    bevelEnabled: bevel > 0,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelOffset: -bevel,
    bevelSegments: 2,
    curveSegments: CURVE_POINTS,
  });
  geometry.computeBoundingBox();
  const box = geometry.boundingBox!;
  const x = centre ? centre.x : (box.min.x + box.max.x) / 2;
  const y = centre ? centre.y : (box.min.y + box.max.y) / 2;
  geometry.translate(-x, -y, -box.max.z);
  return { geometry, x, y };
}

/** The outline of each shape and hole, as closed loops (for the blueprint). */
export function outlines(shapes: THREE.Shape[]) {
  const loops: THREE.Vector2[][] = [];
  for (const shape of shapes) {
    loops.push(shape.getPoints(CURVE_POINTS));
    for (const hole of shape.holes) loops.push(hole.getPoints(CURVE_POINTS));
  }
  return loops;
}
