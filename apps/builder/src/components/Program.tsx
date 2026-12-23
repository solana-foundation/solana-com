import { getTranslations } from "@workspace/i18n/server";
import { container, label } from "./layout";
import { Build, TurnHeading } from "./motion";
import { ProgramTabs } from "./ProgramTabs";

type Tone = "ink" | "lilac" | "outline";
type Card = { key: string; tone: Tone; wide?: boolean; note?: boolean };

/*
 * The Figma "05 Program — Schedule" block system, carrying each day's theme
 * instead of timed sessions: the large violet block is the theme, the smaller
 * blocks are what happens that day. The design's session filters and times
 * come back when the schedule is announced. `rows` is how many grid rows the
 * day's blocks take at desktop, which the theme block spans.
 */
const DAYS: { key: string; rows: string; cards: Card[] }[] = [
  {
    key: "one",
    rows: "lg:row-span-2",
    cards: [
      { key: "conversations", tone: "ink", wide: true },
      { key: "engineers", tone: "lilac", note: true },
      { key: "newBuilders", tone: "outline", note: true },
    ],
  },
  {
    key: "two",
    rows: "lg:row-span-3",
    cards: [
      { key: "founders", tone: "ink", wide: true },
      { key: "pitch", tone: "lilac" },
      { key: "speedDating", tone: "outline" },
      { key: "demos", tone: "lilac" },
      { key: "feedback", tone: "outline" },
    ],
  },
];

const TONES: Record<Tone, { className: string; fill?: string }> = {
  ink: { className: "text-surface", fill: "bg-ink" },
  lilac: { className: "text-black", fill: "bg-bldr-lilac" },
  outline: { className: "text-ink" },
};

export async function Program({ locale }: { locale: string }) {
  const t = await getTranslations({ locale, namespace: "builder.program" });

  const days = DAYS.map((day) => ({
    id: day.key,
    tab: t(`days.${day.key}.tab`),
    panel: (
      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Build
          as="li"
          fill="bg-bldr-purple"
          outline="none"
          className={`flex min-h-[280px] p-5 text-black sm:col-span-2 lg:min-h-[364px] ${day.rows}`}
        >
          <div className="flex items-start justify-between gap-4">
            <p className="text-[48px] font-bold leading-[0.9] tracking-[-0.03em] md:text-[64px]">
              {t(`days.${day.key}.day`)}
            </p>
            <p className={label}>{t(`days.${day.key}.date`)}</p>
          </div>
          <div className="mt-auto pt-10">
            <h3 className="border-t border-black/20 pt-[14px] text-[28px] font-bold leading-none tracking-[-0.03em] md:text-[36px]">
              {t(`days.${day.key}.theme`)}
            </h3>
            <p className="mt-3 max-w-[520px] text-[18px] leading-[1.1] tracking-[-0.025em] md:text-[20px]">
              {t(`days.${day.key}.summary`)}
            </p>
          </div>
        </Build>

        {day.cards.map((card, i) => {
          const tone = TONES[card.tone];
          const copy = `days.${day.key}.cards.${card.key}`;
          return (
            <Build
              as="li"
              key={card.key}
              delay={0.12 + i * 0.06}
              fill={tone.fill}
              outline={tone.fill ? "none" : "solid"}
              className={`flex min-h-[132px] p-5 sm:min-h-[176px] ${tone.className} ${
                card.wide ? "sm:col-span-2" : ""
              }`}
            >
              <p className={label}>{t(`${copy}.label`)}</p>
              <div className="mt-auto pt-8">
                <h4 className="border-t pt-[14px] text-[22px] font-bold leading-none tracking-[-0.025em] [border-color:color-mix(in_srgb,currentColor_22%,transparent)] md:text-[24px]">
                  {t(`${copy}.title`)}
                </h4>
                {card.note && (
                  <p className="mt-2 text-[15px] leading-[1.15] tracking-[-0.01em] opacity-75">
                    {t(`${copy}.note`)}
                  </p>
                )}
              </div>
            </Build>
          );
        })}
      </ul>
    ),
  }));

  return (
    <section id="program" className="surface-a">
      <div
        className={`${container} pb-16 pt-16 md:pb-24 md:pt-28 xl:pb-[144px] xl:pt-[133px]`}
      >
        <ProgramTabs
          label={t("tabsLabel")}
          heading={
            <TurnHeading
              label={t("heading")}
              lines={[{ text: t("heading") }]}
              className="text-[clamp(44px,8vw,128px)] min-[1200px]:text-[120px]"
            />
          }
          days={days}
        />
      </div>
    </section>
  );
}
