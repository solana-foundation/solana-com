import { LOCKUP_PIECES, LOCKUP_TAB } from "../heroLockup";

/**
 * What Forge welds, in the order he welds it. Coordinates are lock-up units
 * (the 1342 x 667.358 viewBox, y down).
 */
export type WeldSpec = {
  id: string;
  d: string;
  /** Cut out of `d` (the symbol's S). */
  holes?: string;
  /** Drawn shifted by this much (the 0 that stands in the 1's place). */
  dx?: number;
  color: "ink" | "violet";
  box: { x: number; y: number; w: number; h: number };
  /** Weld passes, top to bottom; each runs the other way to the last. */
  rows: number;
  /** Seconds the weld takes, before the speed factor. */
  dur: number;
  /** Where Forge hovers, relative to the torch tip (world units, y up). */
  hover: [number, number, number];
  /** Whether the finished lock-up shows this piece. */
  final: boolean;
};

const piece = (id: string) => LOCKUP_PIECES.find((p) => p.id === id)!;
const boxOf = (p: { x: number; y: number; w: number; h: number }) => ({
  x: p.x,
  y: p.y,
  w: p.w,
  h: p.h,
});

const TOP: WeldSpec["hover"] = [150, -215, 170];
const MIDDLE: WeldSpec["hover"] = [160, -205, 170];
const BOTTOM: WeldSpec["hover"] = [330, -10, 170];

const ZERO = piece("ep-0");
const ONE = piece("ep-1");
/** The 0 is welded in the 1's slot first, then ground off: //00 to //01. */
export const DIGIT_SHIFT = ONE.x - ZERO.x;

export const WELDS: WeldSpec[] = [
  {
    id: "tab",
    d: LOCKUP_TAB.plate,
    holes: LOCKUP_TAB.s,
    color: "violet",
    box: { x: 0, y: 0, w: 215.49, h: 190.35 },
    rows: 5,
    dur: 0.6,
    hover: TOP,
    final: true,
  },
  ...(["b", "l", "d", "r"] as const).map((id): WeldSpec => ({
    id,
    d: piece(id).d,
    color: "ink",
    box: boxOf(piece(id)),
    rows: 5,
    dur: 0.5,
    hover: TOP,
    final: true,
  })),
  ...(["ep-e", "ep-p", "ep-o", "ep-c", "ep-h"] as const).map(
    (id): WeldSpec => ({
      id,
      d: piece(id).d,
      color: "violet",
      box: boxOf(piece(id)),
      rows: 4,
      dur: 0.38,
      hover: id === "ep-h" ? [-170, -200, 170] : MIDDLE,
      final: true,
    }),
  ),
  {
    id: "ep-slashes",
    d: piece("ep-slashes").d,
    color: "violet",
    box: boxOf(piece("ep-slashes")),
    // One pass per row of slashes.
    rows: 3,
    dur: 0.5,
    hover: BOTTOM,
    final: true,
  },
  {
    id: "ep-0",
    d: ZERO.d,
    color: "violet",
    box: boxOf(ZERO),
    rows: 4,
    dur: 0.42,
    hover: BOTTOM,
    final: true,
  },
  {
    id: "zero",
    d: ZERO.d,
    dx: DIGIT_SHIFT,
    color: "violet",
    box: { ...boxOf(ZERO), x: ZERO.x + DIGIT_SHIFT },
    rows: 4,
    dur: 0.36,
    hover: BOTTOM,
    final: false,
  },
  {
    id: "ep-1",
    d: ONE.d,
    color: "violet",
    box: boxOf(ONE),
    rows: 4,
    dur: 0.42,
    hover: BOTTOM,
    final: true,
  },
];

/** The pieces of the finished lock-up, in drawing order. */
export const FINAL_PIECES = WELDS.filter((w) => w.final);

/** Forge's spot once the lock-up is built: the empty cell above the H, up and
 * right a little so he clears the R and the H. */
export const PERCH = { x: 1252, y: 250 };
