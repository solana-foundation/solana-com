"use client";

import { motion } from "motion/react";
import { useTranslations } from "@workspace/i18n/client";
import { fadeInUp, stagger } from "@/lib/animations";

/** Placeholder speakers section for an event whose lineup is not announced. */
export function SpeakersComingSoon({
  translationPrefix,
  updatesHref = "#stay-updated",
}: {
  translationPrefix: string;
  updatesHref?: string;
}) {
  const t = useTranslations(translationPrefix);

  return (
    <section id="speakers" className="section-accelerate">
      <div className="container-accelerate">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          variants={stagger}
        >
          <motion.h2 variants={fadeInUp} className="section-heading">
            {t("heading")}
          </motion.h2>

          <div className="section-divider" />

          <motion.div
            variants={fadeInUp}
            className="mx-auto grid max-w-4xl grid-cols-1 gap-4 py-6 lg:grid-cols-[360px_1fr]"
          >
            <p className="gradient-text text-h2">{t("statusLabel")}</p>
            <div>
              <p className="text-h2 text-white">{t("statusValue")}</p>
              <p className="text-p mt-3 text-white/60">{t("description")}</p>
              <a
                href={updatesHref}
                className="btn-outline-gradient mt-6 inline-flex px-7 py-4 text-button"
              >
                <span>{t("getUpdates")}</span>
              </a>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
