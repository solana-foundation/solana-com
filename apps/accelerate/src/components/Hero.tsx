"use client";

import { useRef } from "react";
import dynamic from "next/dynamic";
import { motion } from "motion/react";
import Image from "next/image";
import { useTranslations } from "@workspace/i18n/client";
import { LumaModal } from "./LumaModal";
import { YoutubeEmbed } from "./YoutubeEmbed";
import { EventHeader } from "./EventHeader";
import { VelocityMarquee } from "./VelocityMarquee";
import { getImagePath } from "@/config";
import { fadeInUp, stagger } from "@/lib/animations";
import type { AccelerateNavEventKey } from "@/data/events";

// three.js stays out of the initial bundle and never runs on the server.
const StreakField = dynamic(
  () => import("./streak/StreakField").then((module) => module.StreakField),
  { ssr: false },
);

interface HeroProps {
  translationPrefix?: string;
  skylineImage?: string;
  logoImage?: string;
  logoAlt?: string;
  showVideo?: boolean;
  showCta?: boolean;
  videoId?: string;
  videoPlatform?: "youtube" | "vimeo";
  vimeoHash?: string;
  ctaLabel?: string;
  lumaId?: string;
  backgroundContent?: React.ReactNode;
  currentEvent?: AccelerateNavEventKey;
  /**
   * City artwork that casts live speed trails behind the hero. Defaults to
   * the skyline image. When `backgroundContent` draws the city instead, pass
   * that artwork laid out on its 1440×932 design frame, so the trails start
   * at what is on screen.
   */
  trailMask?: string;
  /**
   * The event's partner, shown as a label and a small linked logo in the
   * hero's bottom left corner. Its copy comes from `partner.label`,
   * `partner.logoAlt`, and `partner.linkLabel` under the translation prefix.
   */
  partner?: {
    logoImage: string;
    /** Intrinsic size of the logo file, for its aspect ratio. */
    logoWidth: number;
    logoHeight: number;
    href: string;
  };
}

export function Hero({
  translationPrefix = "accelerate",
  skylineImage = "/images/hk-skyline.svg",
  logoImage = "/images/accelerate-apac-logo.svg",
  logoAlt,
  showVideo = true,
  showCta = false,
  videoId = "LsfnC62q8oE",
  videoPlatform = "youtube",
  vimeoHash,
  ctaLabel,
  lumaId,
  backgroundContent,
  currentEvent,
  trailMask = skylineImage,
  partner,
}: HeroProps = {}) {
  const t = useTranslations(translationPrefix);
  const artRef = useRef<HTMLDivElement>(null);

  return (
    // Fill the viewport and grow when the header and hero content need more room.
    <div
      className={`flex flex-col ${partner ? "min-h-svh" : "min-h-[max(100svh,520px)]"}`}
    >
      <section className="relative flex w-full grow flex-col overflow-hidden bg-black">
        {/* Purple/Magenta gradient glow on left */}
        <div className="pointer-events-none absolute -left-[100px] top-0 h-full w-[800px]">
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 70% 60% at 30% 50%, rgba(153, 69, 255, 0.6) 0%, rgba(137, 58, 233, 0.4) 30%, rgba(100, 40, 180, 0.2) 50%, transparent 70%)",
              filter: "blur(60px)",
            }}
          />
        </div>

        {/* Speed trails streaming off the city art; they stretch with scroll speed */}
        <StreakField
          target={artRef}
          maskSrc={trailMask}
          flipX={!backgroundContent}
          direction={[-1, 0.16]}
          restLength={0.16}
          speedLength={0.75}
          opacity={0.55}
          className="pointer-events-none absolute inset-0 z-0"
        />

        {/* Background content (Miami symbols) or default skyline */}
        {backgroundContent ? (
          <div className="pointer-events-none absolute inset-0 z-[1]">
            {/* The background's design frame, which the trail mask fills. It
                stands on the hero's bottom edge once the hero is taller. */}
            <div
              ref={artRef}
              className="absolute left-1/2 top-[max(0px,calc(100%_-_932px))] h-[932px] w-[1440px] -translate-x-1/2"
            />
            {backgroundContent}
          </div>
        ) : (
          <div
            ref={artRef}
            className="pointer-events-none absolute left-1/2 top-0 z-[1] aspect-[1187/932] h-full -translate-x-1/2"
            style={{ transform: "translateX(-50%) scaleY(-1) rotate(180deg)" }}
          >
            <Image
              src={getImagePath(skylineImage)}
              alt=""
              fill
              className="object-contain"
              priority
            />
          </div>
        )}

        {/* Dots pattern (z-2: between skyline and wave) */}
        <div className="pointer-events-none absolute bottom-0 right-0 z-[2] h-[200px] md:h-[250px] lg:h-[322px] w-full">
          <Image
            src={getImagePath("/images/dots.svg")}
            alt=""
            fill
            className="object-cover object-right-bottom"
          />
        </div>

        {/* Wave lines - Footer Element (z-3: top decorative layer) */}
        <div className="pointer-events-none absolute bottom-0 left-0 z-[3] h-[350px] w-full md:h-[430px] lg:h-[526px]">
          <Image
            src={getImagePath("/images/wave-lines.svg")}
            alt=""
            fill
            className="object-cover"
          />
        </div>

        {/* Pills Left */}
        <div
          className="pointer-events-none absolute hidden lg:block"
          style={{
            left: "-62px",
            top: "186px",
            width: "433px",
            height: "191px",
          }}
        >
          <Image
            src={getImagePath("/images/pills-left.svg")}
            alt=""
            width={433}
            height={191}
          />
        </div>

        {/* Pills Right - rotated 180deg */}
        <div
          className="pointer-events-none absolute hidden lg:block"
          style={{
            left: "calc(100% - 419px)",
            top: "261px",
            width: "359px",
            height: "116px",
            transform: "rotate(180deg)",
          }}
        >
          <Image
            src={getImagePath("/images/pills-right.svg")}
            alt=""
            width={359}
            height={116}
          />
        </div>

        <EventHeader
          variant="hero"
          translationPrefix={translationPrefix}
          logoImage={logoImage}
          logoAlt={logoAlt ?? t("nav.logoAlt")}
          showCta={showCta}
          ctaLabel={ctaLabel}
          lumaId={lumaId}
          currentEvent={currentEvent}
        />

        {/* Main Content */}
        <div
          className={`relative z-10 flex grow flex-col items-center justify-center px-4 pt-5 md:px-8 md:pt-10 lg:pt-5 ${
            showVideo ? "pb-6" : "[@media(max-height:519px)]:!py-2"
          }`}
        >
          <motion.div
            initial="hidden"
            animate="visible"
            variants={stagger}
            className={`flex w-full max-w-[960px] flex-col items-center gap-4 md:gap-6 ${
              showVideo ? "" : "[@media(max-height:519px)]:!gap-2"
            }`}
          >
            {showVideo ? (
              <>
                {/* Title row */}
                <motion.div
                  variants={fadeInUp}
                  className="flex items-center justify-center"
                >
                  <h1 className="text-center text-lg font-semibold uppercase tracking-[0.15em] text-accelerate-gray-light sm:text-xl md:text-2xl leading-none">
                    {t("hero.title")}
                    <span className="ml-2 text-accelerate-green">/</span>
                    <span className="ml-2 text-accelerate-green">
                      {t("hero.dateLocation")}
                    </span>
                  </h1>
                </motion.div>

                {/* Event video */}
                <motion.div variants={fadeInUp} className="w-full">
                  <YoutubeEmbed
                    id={videoId}
                    platform={videoPlatform}
                    vimeoHash={vimeoHash}
                    title={t("hero.title")}
                  />
                </motion.div>
              </>
            ) : (
              <>
                {/* Centered hero content — matches Figma layout */}
                <motion.div
                  variants={fadeInUp}
                  className="flex flex-col items-center gap-5 text-center [@media(max-height:519px)]:gap-2"
                >
                  <p className="text-lg text-accelerate-green font-normal leading-[1.1] sm:text-xl md:text-2xl lg:text-[32px] [@media(max-height:519px)]:!text-base/none">
                    {t("hero.dateLocation")}
                  </p>
                  <h1 className="text-3xl font-light leading-none text-accelerate-gray-light font-diatype sm:text-4xl md:text-5xl lg:text-[60px] [@media(max-height:519px)]:!text-3xl/none">
                    {t("hero.title")}
                  </h1>
                </motion.div>

                {/* CTA Button */}
                {showCta && (
                  <motion.div variants={fadeInUp}>
                    <LumaModal lumaId={lumaId ?? "accelerate-miami"}>
                      <button className="btn-cta group h-[56px] w-[320px] max-w-[calc(100vw_-_2rem)] justify-between px-[28px] py-[24px] sm:h-[66px] sm:w-[480px] [@media(max-height:519px)]:!h-11 [@media(max-height:519px)]:!py-2">
                        <span className="text-sm uppercase tracking-[0.9px] font-semibold leading-none sm:text-lg">
                          {ctaLabel || t("nav.requestToJoin")}
                        </span>
                        <Image
                          src={getImagePath("/images/ticket-icon.svg")}
                          alt=""
                          width={18}
                          height={12}
                          className="flex-shrink-0"
                        />
                      </button>
                    </LumaModal>
                  </motion.div>
                )}
              </>
            )}
          </motion.div>
        </div>

        {/* Leave a row for the partner when the window is short. */}
        {partner && (
          <motion.div
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            className="absolute bottom-6 left-6 z-10 flex flex-col items-start gap-2 md:bottom-10 md:gap-3 lg:bottom-12 lg:left-[60px] min-[1680px]:left-[240px] [@media(max-height:519px)]:static [@media(max-height:519px)]:mb-3 [@media(max-height:519px)]:ml-6 [@media(max-height:519px)]:mr-auto [@media(max-height:519px)]:!gap-1"
          >
            <span className="text-[11px] font-semibold uppercase leading-none tracking-[0.15em] text-white/80 md:text-xs">
              {t("partner.label")}
            </span>
            <a
              href={partner.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t("partner.linkLabel")}
              className="block rounded-sm transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-accelerate-green"
            >
              <Image
                src={getImagePath(partner.logoImage)}
                alt={t("partner.logoAlt")}
                width={partner.logoWidth}
                height={partner.logoHeight}
                className="h-8 w-auto md:h-10 lg:h-12 [@media(max-height:519px)]:!h-6"
              />
            </a>
          </motion.div>
        )}
      </section>
      <VelocityMarquee
        className={`shrink-0 ${partner ? "[@media(max-height:519px)]:!py-2" : ""}`}
        items={[t("hero.title"), ...t("hero.dateLocation").split(" / ")]}
      />
    </div>
  );
}
