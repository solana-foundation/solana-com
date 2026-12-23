"use client";

import { motion } from "motion/react";
import { Link } from "@workspace/i18n/routing";
import Image from "next/image";
import { useTranslations } from "@workspace/i18n/client";
import { getImagePath } from "@/config";
import { fadeInUp, stagger } from "@/lib/animations";

interface AgendaBannerProps {
  /** Anchor id for in-page navigation. */
  id?: string;
  showSessionsCount?: boolean;
  translationPrefix?: string;
  agendaPath?: string;
  eventName?: string;
  variant?: "full" | "cta";
  sessionsCount?: string;
  speakersCount?: string;
  showSpeakersCount?: boolean;
  fullDayCount?: string;
}

export function AgendaBanner({
  id,
  showSessionsCount = true,
  translationPrefix = "accelerate.agendaBanner",
  agendaPath = "/accelerate/hong-kong/agenda",
  eventName,
  variant = "full",
  sessionsCount,
  speakersCount,
  showSpeakersCount = true,
  fullDayCount,
}: AgendaBannerProps = {}) {
  const t = useTranslations(translationPrefix);

  const highlights =
    variant === "full"
      ? [
          ...(showSessionsCount
            ? [
                {
                  count: sessionsCount ?? t("sessionsCount"),
                  label: t("sessionsLabel"),
                },
              ]
            : []),
          ...(showSpeakersCount
            ? [
                {
                  count: speakersCount ?? t("speakersCount"),
                  label: t("speakersLabel"),
                },
              ]
            : []),
          {
            count: fullDayCount ?? t("fullDayCount"),
            label: t("fullDayLabel"),
          },
        ]
      : [];

  const ctaContent = (
    <>
      <span className="text-sm uppercase font-semibold sm:text-base sm:tracking-[0.9px]">
        {t("viewFullAgenda")}
        {eventName ? ` (${eventName})` : ""}
      </span>
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        className="transition-transform group-hover:translate-x-1"
      >
        <path
          d="M6 12L10 8L6 4"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </>
  );

  return (
    <section
      id={id}
      className="relative overflow-hidden bg-black py-16 lg:py-24"
    >
      {/* Background gradient effects */}
      <div className="pointer-events-none absolute inset-0">
        {/* Purple glow on left */}
        <div
          className="absolute -left-[200px] top-1/2 h-[600px] w-[600px] -translate-y-1/2"
          style={{
            background:
              "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(153, 69, 255, 0.3) 0%, transparent 70%)",
            filter: "blur(80px)",
          }}
        />
        {/* Green glow on right */}
        <div
          className="absolute -right-[200px] top-1/2 h-[600px] w-[600px] -translate-y-1/2"
          style={{
            background:
              "radial-gradient(ellipse 50% 50% at 50% 50%, rgba(25, 251, 155, 0.2) 0%, transparent 70%)",
            filter: "blur(80px)",
          }}
        />
      </div>

      {/* Pattern background */}
      <div className="pointer-events-none absolute inset-0 z-0 opacity-30">
        <Image
          src={getImagePath("/images/pattern-bgr.svg")}
          alt=""
          fill
          className="object-cover"
        />
      </div>

      <div className="container-accelerate relative z-10">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={stagger}
          className="text-center"
        >
          {variant === "full" || eventName ? (
            <motion.p
              variants={fadeInUp}
              className="mb-4 text-sm font-medium uppercase tracking-[0.2em] text-accelerate-green"
            >
              {eventName ?? t("eyebrow")}
            </motion.p>
          ) : null}

          {/* Heading */}
          <motion.h2
            variants={fadeInUp}
            className={`${variant === "cta" ? "mb-8" : "mb-6"} text-3xl font-light text-accelerate-gray-light sm:text-4xl md:text-5xl lg:text-6xl`}
          >
            {t("heading")}{" "}
            <span className="gradient-text">{t("headingHighlight")}</span>
          </motion.h2>

          {variant === "full" ? (
            <motion.p
              variants={fadeInUp}
              className="mx-auto mb-10 max-w-2xl text-lg text-white/60"
            >
              {t("description")}
            </motion.p>
          ) : null}

          {variant === "full" ? (
            <motion.div
              variants={fadeInUp}
              className="mb-10 flex flex-wrap items-center justify-center gap-8 lg:gap-16"
            >
              {highlights.map((item) => (
                <div key={item.label} className="text-center">
                  <p className="gradient-text text-4xl font-semibold lg:text-5xl">
                    {item.count}
                  </p>
                  <p className="mt-1 text-sm uppercase tracking-wider text-white/50">
                    {item.label}
                  </p>
                </div>
              ))}
            </motion.div>
          ) : null}

          {/* CTA Button */}
          <motion.div variants={fadeInUp}>
            {agendaPath.startsWith("#") ? (
              // Same-page anchors skip the locale-aware Link.
              <a
                href={agendaPath}
                className="group btn-cta h-[56px] px-8 sm:h-[66px]"
              >
                {ctaContent}
              </a>
            ) : (
              <Link
                href={agendaPath}
                className="group btn-cta h-[56px] px-8 sm:h-[66px]"
              >
                {ctaContent}
              </Link>
            )}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
