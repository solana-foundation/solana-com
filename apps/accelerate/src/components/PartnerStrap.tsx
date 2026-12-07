"use client";

import { motion } from "motion/react";
import Image from "next/image";
import { useTranslations } from "@workspace/i18n/client";
import { getImagePath } from "@/config";
import { fadeInUp, stagger } from "@/lib/animations";

/**
 * A band under the hero naming the event's partner: a label and the partner's
 * logo as a link. Copy comes from `label`, `logoAlt`, and `linkLabel` under
 * the translation prefix.
 */
export function PartnerStrap({
  translationPrefix,
  logoImage,
  logoWidth,
  logoHeight,
  href,
}: {
  translationPrefix: string;
  logoImage: string;
  /** Intrinsic size of the logo file, for its aspect ratio. */
  logoWidth: number;
  logoHeight: number;
  href: string;
}) {
  const t = useTranslations(translationPrefix);

  return (
    <section className="border-y border-white/10 bg-[#12091e] px-4 py-10 md:px-8 md:py-14">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        variants={stagger}
        className="mx-auto flex max-w-[960px] flex-col items-center gap-6 text-center md:flex-row md:justify-center md:gap-10 md:text-left"
      >
        <motion.p
          variants={fadeInUp}
          className="text-sm font-semibold uppercase leading-none tracking-[0.15em] text-accelerate-gray-100 md:text-base"
        >
          {t("label")}
        </motion.p>
        <motion.a
          variants={fadeInUp}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={t("linkLabel")}
          className="block rounded-sm opacity-100 transition-opacity hover:opacity-80 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-8 focus-visible:outline-accelerate-green"
        >
          <Image
            src={getImagePath(logoImage)}
            alt={t("logoAlt")}
            width={logoWidth}
            height={logoHeight}
            className="h-[64px] w-auto md:h-[84px] lg:h-[104px]"
          />
        </motion.a>
      </motion.div>
    </section>
  );
}
