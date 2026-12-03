"use client";

import { useRef } from "react";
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
const COPIES = 4;

/**
 * A band of outlined type that drifts on its own and is pushed along, and
 * leaned over, by scroll speed. The phrase is read once by assistive
 * technology; the repeats are decorative. Holds still under reduced motion.
 */
export function VelocityMarquee({
  text,
  className = "",
}: {
  text: string;
  className?: string;
}) {
  const reducedMotion = useReducedMotion();
  const { scrollY } = useScroll();
  const velocity = useSpring(useVelocity(scrollY), {
    damping: 50,
    stiffness: 400,
  });
  const skew = useTransform(velocity, [-2600, 2600], [14, -14], {
    clamp: true,
  });
  // Position within one half of the track, in percent of the track's width.
  const offset = useMotionValue(0);
  const x = useTransform(offset, (value) => `${-value}%`);
  const direction = useRef(1);

  useAnimationFrame((_, delta) => {
    if (reducedMotion) return;
    const speed = velocity.get();
    if (speed < -40) direction.current = -1;
    else if (speed > 40) direction.current = 1;
    const step =
      direction.current * (delta / 1000) * (2.4 + Math.abs(speed) / 180);
    offset.set((((offset.get() + step) % 50) + 50) % 50);
  });

  const phrases = Array.from({ length: COPIES * 2 }, (_, index) => index);

  return (
    <div
      className={`relative overflow-hidden bg-black py-6 md:py-10 ${className}`}
    >
      <p className="sr-only">{text}</p>
      <motion.div
        aria-hidden="true"
        className="flex w-max whitespace-nowrap"
        style={{ x, skewX: reducedMotion ? 0 : skew }}
      >
        {phrases.map((index) => (
          <span
            key={index}
            className="px-6 text-[56px] font-light uppercase leading-none tracking-[2px] text-transparent [-webkit-text-stroke:1px_rgba(255,255,255,0.55)] md:px-10 md:text-[96px] lg:text-[128px]"
          >
            {text}
          </span>
        ))}
      </motion.div>
    </div>
  );
}
