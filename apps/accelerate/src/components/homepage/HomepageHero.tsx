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
  useScroll,
} from "motion/react";
import { getImagePath } from "@/config";
import type { GlobeCity } from "../globe/GlobeScene";

// three.js stays out of the initial bundle and never runs on the server.
const GlobeScene = dynamic(
  () => import("../globe/GlobeScene").then((module) => module.GlobeScene),
  { ssr: false },
);

/** The 2027 events the hero lists; hovering or focusing one turns the globe. */
const HERO_EVENTS: Array<{
  city: GlobeCity;
  messages: "hongKong2027" | "miami2027";
  href: string;
}> = [
  { city: "hongKong", messages: "hongKong2027", href: "/accelerate/hong-kong" },
  // Miami 2027 has no event page yet, so it leads to the email signup.
  { city: "miami", messages: "miami2027", href: "#stay-updated" },
];

export function HomepageHero() {
  const t = useTranslations("accelerate.homepage");
  const sectionRef = useRef<HTMLElement>(null);
  const [focusedCity, setFocusedCity] = useState<GlobeCity | null>(null);
  const [globeState, setGlobeState] = useState<
    "loading" | "ready" | "unavailable"
  >("loading");
  const { scrollY } = useScroll();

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
      className="relative z-[1] h-[450px] w-full bg-black md:h-[650px] lg:h-[850px]"
    >
      {/* Globe background */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        {globeState === "unavailable" ? (
          // Without WebGL, fall back to the recorded globe.
          <div className="absolute left-[-40%] top-[15%] h-[85%] w-[230%] md:left-[400px] md:top-1/2 md:h-[80%] md:w-[80%] md:-translate-y-1/2">
            <Image
              src={getImagePath("/images/globe-bg.webp")}
              alt=""
              fill
              className="object-cover object-top"
              priority
            />
            <video
              autoPlay
              loop
              muted
              playsInline
              className="absolute inset-0 h-full w-full object-cover"
              controlsList="nodownload"
              poster={getImagePath("/images/globe-bg.webp")}
            >
              <source
                src={getImagePath("/video/globe-export.mp4")}
                type="video/mp4"
              />
            </video>
          </div>
        ) : (
          <GlobeScene
            focus={focusedCity}
            className={`absolute inset-0 transition-opacity duration-1000 ${
              globeState === "ready" ? "opacity-100" : "opacity-0"
            }`}
            onReady={() => setGlobeState("ready")}
            onUnavailable={() => setGlobeState("unavailable")}
          />
        )}
      </div>

      {/* Left edge fade */}
      <div
        className="pointer-events-none absolute left-0 top-0 z-[2] h-full w-[100px] md:w-[250px] lg:w-[473px]"
        style={{
          background:
            "linear-gradient(to right, black 15.35%, rgba(0,0,0,0) 73.26%)",
        }}
      />

      {/* Right edge fade */}
      <div
        className="pointer-events-none absolute right-0 top-0 z-[2] h-full w-[100px] md:w-[250px] lg:w-[473px]"
        style={{
          background:
            "linear-gradient(to left, black 15.35%, rgba(0,0,0,0) 73.26%)",
        }}
      />

      {/* Bottom fade — tall multi-stop gradient for a smooth video blend */}
      <div
        className="pointer-events-none absolute bottom-0 left-0 z-[2] h-[50%] w-full"
        style={{
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0) 0%, rgba(0,0,0,0.15) 30%, rgba(0,0,0,0.5) 55%, rgba(0,0,0,0.85) 75%, black 100%)",
        }}
      />

      {/* Scroll-driven logo — shrinks from hero size toward the header slot */}
      <motion.div
        className="absolute z-10"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        style={{ top: logoTop, left: logoLeft }}
      >
        <Link href="/accelerate" aria-label={t("hero.logoAlt")}>
          <motion.img
            src={getImagePath("/images/solana-accelerate-logo.svg")}
            alt={t("hero.logoAlt")}
            style={{ height: logoHeight, width: "auto" }}
          />
        </Link>
      </motion.div>

      {/* 2027 events: each row links to its event and turns the globe to it */}
      <ul className="absolute bottom-5 left-6 right-6 z-10 md:bottom-10 md:left-12 md:right-auto md:w-[460px] lg:bottom-14 lg:left-[260px] lg:w-[520px] 2xl:left-[395px]">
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
            onPointerEnter: () => setFocusedCity(event.city),
            onPointerLeave: () => setFocusedCity(null),
            onFocus: () => setFocusedCity(event.city),
            onBlur: () => setFocusedCity(null),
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
