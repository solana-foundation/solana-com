import { getTranslations } from "@workspace/i18n/server";
import { links } from "@@/src/content/links";
import { ForgeWeldHero } from "./forgeWeld/ForgeWeldHero";
import { container } from "./layout";

export async function Hero({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "builder" });

  return (
    // The welding scene's canvas fills the section, behind the content.
    <section id="top" className="surface-a relative overflow-hidden">
      <div
        className={`${container} relative z-[1] py-10 md:py-[5.7vw] xl:py-[82px]`}
      >
        {/* The lock-up is the page's h1; ForgeWeldHero draws and builds it. */}
        <h1 className="sr-only">{t("hero.title")}</h1>
        <ForgeWeldHero
          registerHref={links.register}
          labels={{
            place: t("hero.place"),
            country: t("hero.country"),
            dateRange: t("hero.dateRange"),
            year: t("hero.year"),
            dates: t("hero.dates"),
            register: t("cta.register"),
            pending: t("cta.pending"),
            rebuild: t("hero.rebuild"),
          }}
        />
      </div>
    </section>
  );
}
