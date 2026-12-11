"use client";

import { useEffect, useRef } from "react";
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";

/** Copies of the phrase per half; two halves make the loop seamless. */
const COPIES = 6;
/** How long the ticker keeps drifting once the page stops scrolling. */
const IDLE_DRIFT_MS = 4000;

/**
 * A ticker of the event's facts, split by green slashes, that is pushed
 * along, and leaned over, by scroll speed. It drifts for a few seconds after
 * the page loads or stops scrolling, then eases to rest, so nothing on the
 * page moves for long on its own. It fades out at both edges. The phrase is
 * read once by assistive technology; the repeats are decorative. Holds still
 * under reduced motion.
 */
export function VelocityMarquee({
  items,
  className = "",
}: {
  /** The facts to repeat, in order, such as the event name, date, and city. */
  items: string[];
  className?: string;
}) {
  const reducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), {
    damping: 50,
    stiffness: 400,
  });
  const skew = useTransform(velocity, [-2600, 2600], [6, -6], {
    clamp: true,
  });
  // Position within one half of the track, in percent of the track's width.
  const offset = useMotionValue(0);
  const trackRef = useRef<HTMLDivElement>(null);
  // The track is anchored to the page's start edge, so it travels the other
  // way on right-to-left pages; otherwise a gap opens behind it.
  const travel = useRef(-1);
  const x = useTransform(offset, (value) => `${travel.current * value}%`);
  const direction = useRef(1);
  const lastActiveAt = useRef(0);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    travel.current = getComputedStyle(track).direction === "rtl" ? 1 : -1;
  }, []);

  useAnimationFrame((elapsed, delta) => {
    if (reducedMotion) return;
    const speed = velocity.get();
    if (speed < -40) direction.current = -1;
    else if (speed > 40) direction.current = 1;
    if (Math.abs(speed) > 40) lastActiveAt.current = elapsed;
    // Motion caps delta on slow frames, so use elapsed time for the stop.
    const remaining = IDLE_DRIFT_MS - (elapsed - lastActiveAt.current);
    if (remaining <= 0) return;
    // Ease the drift out over its last second.
    const drift = 0.3 * Math.min(remaining / 1000, 1);
    const step =
      direction.current * (delta / 1000) * (drift + Math.abs(speed) / 900);
    offset.set((((offset.get() + step) % 50) + 50) % 50);
  });

  const phrases = Array.from({ length: COPIES * 2 }, (_, index) => index);

  return (
    <div
      className={`relative overflow-hidden bg-black py-4 md:py-5 ${className}`}
    >
      <p className="sr-only">{items.join(" / ")}</p>
      <div className="[mask-image:linear-gradient(to_right,transparent,black_12%,black_88%,transparent)]">
        <motion.div
          ref={trackRef}
          aria-hidden="true"
          className="flex w-max whitespace-nowrap text-sm uppercase leading-none tracking-[0.15em] text-accelerate-gray-light md:text-lg lg:text-xl"
          style={{ x, skewX: reducedMotion ? 0 : skew }}
        >
          {phrases.map((index) => (
            <span key={index} className="flex">
              {items.map((item) => (
                <span key={item} className="flex">
                  <span>{item}</span>
                  <span className="px-4 text-accelerate-green md:px-6">/</span>
                </span>
              ))}
            </span>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
