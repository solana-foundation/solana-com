"use client";

import { useRef, useEffect, useLayoutEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { Link } from "@workspace/i18n/routing";
import { useTranslations } from "@workspace/i18n/client";

const useBrowserLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;
import {
  motion,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from "motion/react";
import { getImagePath } from "@/config";

// three.js stays out of the initial bundle and never runs on the server.
const StreakField = dynamic(
  () => import("../streak/StreakField").then((module) => module.StreakField),
  { ssr: false },
);

type HeroCity = "hongKong" | "miami";

/** The 2027 events the hero lists. */
const HERO_EVENTS: Array<{
  city: HeroCity;
  messages: "hongKong2027" | "miami2027";
  href: string;
  photo: string;
  skyline: string;
}> = [
  {
    city: "hongKong",
    messages: "hongKong2027",
    href: "/accelerate/hong-kong",
    photo: "/images/homepage/hk-card-photo.jpg",
    skyline: "/images/hk-skyline.svg",
  },
  // Miami 2027 has no event page yet, so it leads to the email signup.
  {
    city: "miami",
    messages: "miami2027",
    href: "#stay-updated",
    photo: "/images/homepage/miami-card-photo.jpg",
    skyline: "/images/miami-skyline.svg",
  },
];

export function HomepageHero() {
  const t = useTranslations("accelerate.homepage");
  const reducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const logoRef = useRef<HTMLImageElement>(null);
  const skylineRef = useRef<HTMLDivElement>(null);
  // Without a hovered row the hero alternates between the two host cities.
  const [cycledCity, setCycledCity] = useState<HeroCity>("hongKong");
  const { scrollY } = useScroll();
  // The event row under the pointer; its city photo follows the cursor.
  const [hoveredCity, setHoveredCity] = useState<HeroCity | null>(null);
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const previewX = useSpring(pointerX, {
    stiffness: 170,
    damping: 22,
    mass: 0.4,
  });
  const previewY = useSpring(pointerY, {
    stiffness: 170,
    damping: 22,
    mass: 0.4,
  });
  const activeCity = hoveredCity ?? cycledCity;
  const activeEvent =
    HERO_EVENTS.find((event) => event.city === activeCity) ?? HERO_EVENTS[0]!;

  useEffect(() => {
    if (hoveredCity) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setCycledCity((city) => (city === "hongKong" ? "miami" : "hongKong"));
    }, 6000);
    return () => window.clearInterval(timer);
  }, [hoveredCity]);

  // The photo leans into its own motion, like everything else on the page.
  const previewTilt = useTransform(
    useVelocity(previewX),
    [-1600, 1600],
    [-10, 10],
    {
      clamp: true,
    },
  );

  // Responsive breakpoint values for the logo animation path.
  // Stored in a ref so the resize handler and scroll handler share state.
  // Defaults to mobile values so SSR / first-paint is correct on small screens.
  const dims = useRef({
    heroTop: 113,
    heroLeft: 48,
    heroHeight: 124,
    navTop: 16,
    navLeft: 24,
    navHeight: 40,
    scrollEnd: 200,
  });

  function ease(t: number) {
    return 1 - Math.pow(1 - t, 3);
  }
  function progress(v: number) {
    return ease(Math.min(Math.max(v / dims.current.scrollEnd, 0), 1));
  }
  function lerp(a: number, b: number, t: number) {
    return a + (b - a) * t;
  }

  // Explicit MotionValues so we can imperatively set them on both scroll
  // *and* resize — useTransform only re-evaluates when scrollY changes,
  // which left desktop showing mobile dims until the first scroll.
  const logoTop = useMotionValue(dims.current.heroTop);
  const logoLeft = useMotionValue(dims.current.heroLeft);
  const logoHeight = useMotionValue(dims.current.heroHeight);

  function recalc(sv: number) {
    const p = progress(sv);
    logoTop.set(lerp(dims.current.heroTop, dims.current.navTop, p));
    logoLeft.set(lerp(dims.current.heroLeft, dims.current.navLeft, p));
    logoHeight.set(lerp(dims.current.heroHeight, dims.current.navHeight, p));
  }

  // Re-derive on every scroll tick.
  useMotionValueEvent(scrollY, "change", recalc);

  // On mount + resize: update breakpoint dims, then immediately recalc so
  // the logo snaps to the right position for the viewport width.
  // useLayoutEffect ensures this runs before the browser paints, preventing
  // a flash of the mobile-default position on desktop screens.
  useBrowserLayoutEffect(() => {
    function update() {
      const xl = window.innerWidth >= 1536;
      const lg = window.innerWidth >= 1024;
      const md = window.innerWidth >= 768;
      dims.current = {
        heroTop: lg ? 196 : md ? 150 : 113,
        heroLeft: xl ? 395 : lg ? 260 : 48,
        heroHeight: xl ? 276 : lg ? 220 : md ? 200 : 124,
        navTop: lg ? 33 : 16,
        navLeft: lg ? 60 : 24,
        navHeight: lg ? 80 : md ? 50 : 40,
        scrollEnd: xl ? 300 : lg ? 240 : 200,
      };
      recalc(scrollY.get());
    }
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  return (
    <section
      ref={sectionRef}
      onPointerMove={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect();
        // Offset so the photo sits beside the cursor, not under it.
        pointerX.set(event.clientX - bounds.left + 28);
        pointerY.set(event.clientY - bounds.top - 236);
      }}
      className="relative z-[1] h-[500px] w-full bg-black md:h-[650px] lg:h-[850px]"
    >
      {/* Host city skyline, alternating between Hong Kong and Miami */}
      <div
        ref={skylineRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 right-[-34%] z-[1] aspect-[1187/932] h-[78%] md:right-[-18%] md:h-[88%] lg:right-[-12%] lg:h-[96%]"
      >
        {HERO_EVENTS.map((event) => (
          <Image
            key={event.city}
            src={getImagePath(event.skyline)}
            alt=""
            fill
            priority={event.city === "hongKong"}
            className={`object-contain transition-opacity duration-700 ${
              activeCity === event.city ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
      </div>

      {/* Speed trails streaming off the skyline toward the wordmark */}
      <StreakField
        target={skylineRef}
        maskSrc={activeEvent.skyline}
        direction={[-1, 0.14]}
        restLength={0.2}
        speedLength={0.8}
        opacity={0.6}
        className="pointer-events-none absolute inset-0 z-0"
      />

      {/* Live trail extruded from the wordmark; it stretches with scroll speed */}
      <StreakField
        target={logoRef}
        maskSrc="/images/solana-accelerate-logo.svg"
        maskMode="white"
        restLength={0.012}
        speedLength={0.5}
        className="pointer-events-none absolute inset-0 z-[3]"
      />

      {/* Left edge fade */}
      <div
        className="pointer-events-none absolute left-0 top-0 z-[2] h-full w-[100px] md:w-[250px] lg:w-[473px]"
        style={{
          background:
            "linear-gradient(to right, black 15.35%, rgba(0,0,0,0) 73.26%)",
        }}
      />

      {/* Bottom fade into the next section */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 z-[2] h-[28%] w-full"
        style={{
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.15) 30%, rgba(0,0,0,0.5) 55%, rgba(0,0,0,0.85) 75%, black 100%)",
        }}
      />

      {/* Scroll-driven logo — shrinks from hero size toward the header slot */}
      <motion.h1
        className="absolute z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        style={{ top: logoTop, left: logoLeft }}
      >
        <Link href="/accelerate" aria-label={t("hero.logoAlt")}>
          <motion.img
            ref={logoRef}
            src={getImagePath("/images/solana-accelerate-logo.svg")}
            alt={t("hero.logoAlt")}
            style={{ height: logoHeight, width: "auto" }}
          />
        </Link>
      </motion.h1>

      {/* 2027 events: each row links to its event and turns the globe to it */}
      <div className="absolute bottom-5 left-6 right-6 z-10 md:bottom-10 md:left-12 md:right-auto md:w-[460px] lg:bottom-14 lg:left-[260px] lg:w-[520px] 2xl:left-[395px]">
        <ul>
          {HERO_EVENTS.map((event) => {
            const className =
              "group flex items-baseline justify-between gap-4 border-t border-white/15 py-3 text-white transition-colors hover:border-accelerate-green focus-visible:border-accelerate-green focus-visible:outline-none md:py-4";
            const content = (
              <>
                <span className="text-[26px] font-light uppercase leading-none tracking-[1px] transition-transform duration-300 group-hover:translate-x-2 group-focus-visible:translate-x-2 md:text-[40px] lg:text-[48px]">
                  {t(`eventLineup.events.${event.messages}.city`)}
                </span>
                <span className="text-right text-[13px] leading-[1.2] text-accelerate-green md:text-[18px]">
                  {t(`eventLineup.events.${event.messages}.dateLocation`)}
                </span>
              </>
            );
            const handlers = {
              onPointerEnter: () => setHoveredCity(event.city),
              onPointerLeave: () => setHoveredCity(null),
            };

            return (
              <li key={event.city}>
                {event.href.startsWith("#") ? (
                  <a href={event.href} className={className} {...handlers}>
                    {content}
                  </a>
                ) : (
                  <Link href={event.href} className={className} {...handlers}>
                    {content}
                  </Link>
                )}
              </li>
            );
          })}
        </ul>

        {/* Accelerate's partner across the 2027 events */}
        <div className="flex flex-col items-start gap-2 border-t border-white/15 pt-3 md:gap-3 md:pt-4">
          <span className="text-[12px] leading-none text-accelerate-gray-100 md:text-[14px]">
            {t("hero.partnerLabel")}
          </span>
          <Image
            src={getImagePath("/images/consensus-logo.svg")}
            alt={t("hero.partnerLogoAlt")}
            width={205}
            height={23}
            className="h-4 w-auto md:h-5 lg:h-6"
          />
        </div>
      </div>

      {/* City photo that follows the cursor over an event row (fine pointers
          only). It stays hidden under reduced motion. */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute left-0 top-0 z-[5] hidden h-[210px] w-[316px] overflow-hidden rounded-[14px] lg:block"
        style={{ x: previewX, y: previewY, rotate: previewTilt }}
        initial={false}
        animate={{
          opacity: hoveredCity && !reducedMotion ? 1 : 0,
          scale: hoveredCity ? 1 : 0.86,
        }}
        transition={{ duration: 0.22, ease: "easeOut" }}
      >
        {HERO_EVENTS.map((event) => (
          <Image
            key={event.city}
            src={getImagePath(event.photo)}
            alt=""
            fill
            sizes="316px"
            className={`object-cover transition-opacity duration-200 ${
              hoveredCity === event.city ? "opacity-100" : "opacity-0"
            }`}
          />
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(103deg,#9945FF_10.43%,#8752F3_30.85%,#5497D5_49.41%,#43B4CA_58.69%,#28E0B9_69.83%,#19FB9B_93.03%)] mix-blend-color" />
      </motion.div>

      {/* Main content */}
      <div className="relative z-10 mx-auto max-w-[1920px] px-6 lg:px-[60px]">
        {/* Logo spacer — reserves the space where the logo starts */}
        <div className="pt-[113px] md:pt-[150px] lg:ml-[200px] lg:pt-[196px] 2xl:ml-[335px]">
          <div className="h-[124px] md:h-[200px] lg:h-[276px]" />
        </div>
      </div>
    </section>
  );
}
