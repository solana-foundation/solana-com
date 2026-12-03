"use client";

import { useEffect, useId, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import Image from "next/image";
import { useTranslations } from "@workspace/i18n/client";
import { Link } from "@workspace/i18n/routing";
import { LanguageSelector } from "@solana-com/ui-chrome";
import { getImagePath } from "@/config";
import { accelerateNavEvents, type AccelerateNavEventKey } from "@/data/events";
import { LumaModal } from "./LumaModal";

const navLinkBase =
  "whitespace-nowrap font-semibold uppercase tracking-[0.05em] transition-colors text-button";
const navLinkStyle = `${navLinkBase} text-white hover:text-white/80`;
const activeNavLinkStyle = `${navLinkBase} text-accelerate-green hover:text-accelerate-green/80`;

type EventHeaderProps = {
  /**
   * `hero` and `page` show an event logo; `home` leaves the logo slot empty for
   * the homepage's animated logo and lists the events inline.
   */
  variant: "hero" | "page" | "home";
  translationPrefix: string;
  homePath?: string;
  agendaPath?: string | null;
  logoImage?: string;
  logoAlt?: string;
  logoHomePath?: string;
  showSpeakersNav?: boolean;
  showSponsorsNav?: boolean;
  showCta?: boolean;
  ctaLabel?: string;
  lumaId?: string;
  activeNav?: "agenda";
  /** The event this page belongs to, highlighted in the events list. */
  currentEvent?: AccelerateNavEventKey;
};

type NavigationLink = {
  href: string;
  label: string;
  id?: "agenda";
};

export function EventCtaArrow({ className }: { className?: string }) {
  return (
    <svg
      width="8"
      height="8"
      viewBox="0 0 11 11"
      fill="none"
      className={className}
    >
      <path
        d="M2 9L9 2M9 2H4M9 2V7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NavigationItem({
  link,
  active,
  onClick,
}: {
  link: NavigationLink;
  active: boolean;
  onClick?: () => void;
}) {
  const className = active ? activeNavLinkStyle : navLinkStyle;

  if (link.href.startsWith("#")) {
    return (
      <a href={link.href} className={className} onClick={onClick}>
        {link.label}
      </a>
    );
  }

  return (
    <Link
      href={link.href}
      className={className}
      aria-current={active ? "page" : undefined}
      onClick={onClick}
    >
      {link.label}
    </Link>
  );
}

/** Desktop disclosure listing every Accelerate event page. */
function EventsMenu({
  label,
  links,
  currentHref,
}: {
  label: string;
  links: NavigationLink[];
  currentHref?: string;
}) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!containerRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        className={`${navLinkStyle} inline-flex items-center gap-2`}
        onClick={() => setOpen((value) => !value)}
      >
        {label}
        <svg
          width="10"
          height="6"
          viewBox="0 0 10 6"
          fill="none"
          aria-hidden="true"
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path
            d="M1 1L5 5L9 1"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
      <ul
        id={listId}
        hidden={!open}
        className="absolute right-0 top-full z-40 mt-4 min-w-[260px] border border-white/10 bg-accelerate-dark p-2"
      >
        {links.map((link) => (
          <li key={link.href}>
            <Link
              href={link.href}
              aria-current={link.href === currentHref ? "page" : undefined}
              className={`block px-4 py-3 hover:bg-white/5 ${
                link.href === currentHref ? activeNavLinkStyle : navLinkStyle
              }`}
              onClick={() => setOpen(false)}
            >
              {link.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function EventHeader({
  variant,
  translationPrefix,
  homePath = "/accelerate",
  agendaPath = null,
  logoImage,
  logoAlt = "",
  logoHomePath = "/accelerate",
  showSpeakersNav = true,
  showSponsorsNav = true,
  // Accelerate events that have concluded should remain navigational archives,
  // rather than presenting an unavailable ticket flow.
  showCta = false,
  ctaLabel,
  lumaId = "accelerate-miami",
  activeNav,
  currentEvent,
}: EventHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = useTranslations(translationPrefix);
  const tSeries = useTranslations("accelerate.homepage.nav");
  const isHome = variant === "home";
  const isHero = variant === "hero";
  const hashPath = (hash: "speakers" | "sponsors" | "faq") =>
    isHero ? `#${hash}` : `${homePath}#${hash}`;

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };
    // The drawer is hidden from xl up, so close it there to release the lock.
    const desktop = window.matchMedia("(min-width: 1280px)");
    const onDesktopChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileMenuOpen(false);
    };
    document.addEventListener("keydown", onKeyDown);
    desktop.addEventListener("change", onDesktopChange);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
      desktop.removeEventListener("change", onDesktopChange);
    };
  }, [mobileMenuOpen]);

  // Links to sections of the current event. The homepage has none.
  const sectionLinks: NavigationLink[] = isHome
    ? []
    : [
        ...(showSpeakersNav
          ? [{ href: hashPath("speakers"), label: t("nav.speakers") }]
          : []),
        ...(agendaPath
          ? [
              {
                href: agendaPath,
                label: t("nav.agenda"),
                id: "agenda" as const,
              },
            ]
          : []),
        ...(showSponsorsNav
          ? [{ href: hashPath("sponsors"), label: t("nav.sponsors") }]
          : []),
        { href: hashPath("faq"), label: t("nav.faq") },
      ];

  // Every header lists the same events in the same order.
  const eventLinks: NavigationLink[] = accelerateNavEvents.map((event) => ({
    href: event.href,
    label: tSeries(event.key),
  }));
  const currentEventHref = accelerateNavEvents.find(
    (event) => event.key === currentEvent,
  )?.href;

  const isActive = (link: NavigationLink) =>
    activeNav !== undefined && link.id === activeNav;
  const closeMobileMenu = () => setMobileMenuOpen(false);

  const ticketButton = (mobile = false) => (
    <LumaModal lumaId={lumaId}>
      <button
        type="button"
        className={`btn-outline-gradient ${mobile ? "mt-2 w-full" : ""} whitespace-nowrap px-7 py-4 text-button`}
      >
        <span>{ctaLabel || t("nav.requestToJoin")}</span>
        <EventCtaArrow />
      </button>
    </LumaModal>
  );

  const logoHeight = isHero ? "lg:h-[100px]" : "lg:h-[80px]";
  const headerContent = (
    <>
      {isHome || !logoImage ? (
        // Logo space: the animated logo in HomepageHero lands here.
        <div className="h-0 w-0 md:h-[50px] md:w-[88px] lg:h-[80px] lg:w-[141px]" />
      ) : (
        <Link href={logoHomePath} className="flex shrink-0 items-center">
          <Image
            src={getImagePath(logoImage)}
            alt={logoAlt}
            width={197}
            height={100}
            className={`h-[60px] w-auto ${logoHeight}`}
            priority
          />
        </Link>
      )}

      <nav
        aria-label={tSeries("mainNavigation")}
        className="hidden items-center gap-8 xl:flex 2xl:gap-[38px]"
      >
        {sectionLinks.map((link) => (
          <NavigationItem key={link.href} link={link} active={isActive(link)} />
        ))}
        {isHome ? (
          eventLinks.map((link) => (
            <NavigationItem
              key={link.href}
              link={link}
              active={link.href === currentEventHref}
            />
          ))
        ) : (
          <EventsMenu
            label={tSeries("events")}
            links={eventLinks}
            currentHref={currentEventHref}
          />
        )}
        <LanguageSelector className="!text-white/60 hover:!text-white" />
        {showCta && ticketButton()}
      </nav>

      <button
        type="button"
        aria-label={t("nav.openMenu")}
        aria-expanded={mobileMenuOpen}
        className="flex h-11 w-11 shrink-0 items-center justify-center text-white xl:hidden"
        onClick={() => setMobileMenuOpen(true)}
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          aria-hidden="true"
        >
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      </button>
    </>
  );

  const groupLabelStyle =
    "text-xs font-medium uppercase tracking-[0.15em] text-white/50";

  return (
    <>
      {isHome ? (
        <header className="absolute left-0 right-0 top-0 z-20">
          <div className="mx-auto flex h-[80px] max-w-[1920px] items-center justify-between gap-6 px-6 py-4 lg:h-[147px] lg:px-[60px] lg:py-[33px]">
            {headerContent}
          </div>
        </header>
      ) : (
        <header className="relative z-20">
          <div className="container-accelerate flex items-center justify-between gap-6 py-5">
            {headerContent}
          </div>
        </header>
      )}

      <AnimatePresence>
        {mobileMenuOpen && (
          // Stays below the shared dialog layer (z-50) so the Luma form opened
          // from the drawer's CTA appears on top of it.
          <div key="mobile-menu" className="fixed inset-0 z-40 xl:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
              aria-hidden="true"
              onClick={closeMobileMenu}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label={t("nav.menu")}
              initial={{ opacity: 0, x: "100%" }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: "100%" }}
              transition={{ type: "tween", duration: 0.25 }}
              className="absolute right-0 top-0 z-40 flex h-full w-full max-w-[360px] flex-col overflow-y-auto bg-accelerate-dark px-6 py-5"
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-white/60">
                  {t("nav.menu")}
                </span>
                <button
                  type="button"
                  aria-label={t("nav.closeMenu")}
                  className="flex h-11 w-11 items-center justify-center text-white"
                  onClick={closeMobileMenu}
                >
                  <svg
                    width="24"
                    height="24"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    aria-hidden="true"
                  >
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <nav
                aria-label={tSeries("mainNavigation")}
                className="mt-8 flex flex-col gap-8"
              >
                {sectionLinks.length > 0 && (
                  <div className="flex flex-col gap-5">
                    <p className={groupLabelStyle}>{tSeries("onThisPage")}</p>
                    {sectionLinks.map((link) => (
                      <NavigationItem
                        key={link.href}
                        link={link}
                        active={isActive(link)}
                        onClick={closeMobileMenu}
                      />
                    ))}
                  </div>
                )}
                <div className="flex flex-col gap-5 border-white/10 [&:not(:first-child)]:border-t [&:not(:first-child)]:pt-8">
                  <p className={groupLabelStyle}>{tSeries("events")}</p>
                  {eventLinks.map((link) => (
                    <NavigationItem
                      key={link.href}
                      link={link}
                      active={link.href === currentEventHref}
                      onClick={closeMobileMenu}
                    />
                  ))}
                </div>
                <div className="border-t border-white/10 pt-6">
                  <LanguageSelector className="!text-white/60 hover:!text-white" />
                </div>
                {showCta && ticketButton(true)}
              </nav>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
