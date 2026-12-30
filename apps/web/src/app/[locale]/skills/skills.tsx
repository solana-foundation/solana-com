import { ArrowRight } from "@boxicons/react/ArrowRight";
import { Link } from "@/utils/Link";
import { getTranslations } from "next-intl/server";
import { SkillItem } from "@/components/skills/SkillCard";
import { SkillsGrid } from "@/components/skills/SkillsGrid";
import { SkillsAudienceToggle } from "@/components/skills/SkillsAudienceToggle";
import { SkillsInstallCommand } from "@/components/skills/SkillsInstallCommand";
import { SkillsHeroBackground } from "@/components/skills/SkillsHeroBackground";
import { Divider } from "@/components/solutions/divider.v2";
import { COMMUNITY_SKILLS } from "@/data/skills/communitySkills";
import { loadEndorsedSkills } from "@/components/skills/loadEndorsedSkills";

export async function SkillsPage() {
  const t = await getTranslations("skills");
  let skills: SkillItem[] = [];

  try {
    skills = await loadEndorsedSkills();
  } catch (error) {
    // Render gracefully with empty skills on error
    console.error("Error loading skills:", error);
  }

  const translations = {
    tagline: t("tagline"),
    title: t("title"),
    description: t("description"),
    errorLoading: t("errorLoading"),
    viewOnGitHub: t("viewOnGitHub"),
    viewSkill: t("viewSkill"),
    filterAll: t("filterAll"),
    searchPlaceholder: t("searchPlaceholder"),
    copyInstallCommand: t("copyInstallCommand"),
    endorsedTitle: t("endorsed.title"),
    endorsedDescription: t("endorsed.description"),
    communityTitle: t("community.title"),
    communityDescription: t("community.description"),
    categories: {
      skill: t("categories.skill"),
      programs: t("categories.programs"),
      testing: t("categories.testing"),
      tooling: t("categories.tooling"),
      frontend: t("categories.frontend"),
      security: t("categories.security"),
      tokens: t("categories.tokens"),
      payments: t("categories.payments"),
      reference: t("categories.reference"),
      defi: t("categories.defi"),
      infrastructure: t("categories.infrastructure"),
    },
  };

  return (
    <div className="bg-black text-white">
      <section className="relative overflow-hidden">
        <SkillsHeroBackground />
        <div className="relative z-10 max-w-[1440px] mx-auto px-[20px] md:px-[32px] xl:px-[40px]">
          <div className="py-[64px] md:py-[112px] xl:py-[160px] flex flex-col gap-6">
            <span className="text-xs font-medium uppercase tracking-widest text-sky-300/80">
              {translations.tagline}
            </span>
            <h1 className="font-brand font-medium text-[40px] md:text-[56px] xl:text-[88px] leading-[1.1] tracking-[-1.6px] md:tracking-[-2.24px] xl:tracking-[-3.52px]">
              {translations.title}
            </h1>
            <p className="text-[#ABABBA] max-w-2xl text-lg md:text-2xl tracking-[-0.36px] md:tracking-[-0.48px] leading-[1.33]">
              {translations.description}
            </p>
            <SkillsAudienceToggle />
            <SkillsInstallCommand copyLabel={translations.copyInstallCommand} />
            <Link
              href="/agents"
              className="group inline-flex w-fit items-center gap-1 rounded-sm text-base text-white no-underline transition-colors hover:text-sky-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-300"
            >
              {t("agentsLink")}
              <ArrowRight
                aria-hidden
                className="!size-5 shrink-0 text-sky-300 transition-transform group-hover:translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </section>

      <Divider />

      {skills.length > 0 || COMMUNITY_SKILLS.length > 0 ? (
        <SkillsGrid
          endorsedSkills={skills}
          communitySkills={COMMUNITY_SKILLS}
          translations={{
            filterAll: translations.filterAll,
            searchPlaceholder: translations.searchPlaceholder,
            viewOnGitHub: translations.viewOnGitHub,
            viewSkill: translations.viewSkill,
            endorsedTitle: translations.endorsedTitle,
            endorsedDescription: translations.endorsedDescription,
            communityTitle: translations.communityTitle,
            communityDescription: translations.communityDescription,
            categories: translations.categories,
          }}
        />
      ) : (
        <p className="text-[#ABABBA] text-center max-w-[1440px] mx-auto px-[20px] md:px-[32px] xl:px-[40px]">
          {translations.errorLoading}
        </p>
      )}
    </div>
  );
}
