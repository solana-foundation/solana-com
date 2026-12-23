"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { useTranslations } from "@workspace/i18n/client";
import { Link } from "@workspace/i18n/routing";
import { LanguageSelector } from "@solana-com/ui-chrome";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@workspace/ui";
import { getImagePath } from "@/config";
import { accelerateNavEvents, type AccelerateNavEventKey } from "@/data/events";
import { LumaModal } from "./LumaModal";

const navLinkStyle =
  "whitespace-nowrap font-semibold uppercase tracking-[0.05em] text-white transition-colors hover:text-white/80 text-button";
const activeNavLinkStyle =
  "whitespace-nowrap font-semibold uppercase tracking-[0.05em] text-accelerate-green transition-colors hover:text-accelerate-green/80 text-button";

type EventHeaderProps = {
  variant: "hero" | "page";
  translationPrefix: string;
  logoImage: string;
  logoAlt: string;
  logoHomePath?: string;
  showCta?: boolean;
  ctaLabel?: string;
  lumaId?: string;
  /** The event this page belongs to, highlighted in the nav. */
  currentEvent?: AccelerateNavEventKey;
};

type NavigationLink = {
  href: string;
  label: string;
  current: boolean;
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

  return (
    <Link
      href={link.href}
      className={className}
      aria-current={link.current ? "page" : undefined}
      onClick={onClick}
    >
      {link.label}
    </Link>
  );
}

export function EventHeader({
  variant,
  translationPrefix,
  logoImage,
  logoAlt,
  logoHomePath = "/accelerate",
  // Accelerate events that have concluded should remain navigational archives,
  // rather than presenting an unavailable ticket flow.
  showCta = false,
  ctaLabel,
  lumaId = "accelerate-miami",
  currentEvent,
}: EventHeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const t = useTranslations(translationPrefix);
  const tSeries = useTranslations("accelerate.homepage.nav");
  const isHero = variant === "hero";

  useEffect(() => {
    if (!mobileMenuOpen) return;
    // The menu is hidden from xl up, so close it there to release the page.
    const desktop = window.matchMedia("(min-width: 1280px)");
    const onDesktopChange = (event: MediaQueryListEvent) => {
      if (event.matches) setMobileMenuOpen(false);
    };
    desktop.addEventListener("change", onDesktopChange);
    return () => desktop.removeEventListener("change", onDesktopChange);
  }, [mobileMenuOpen]);

  // Every Accelerate header lists the same events, so each page reaches the rest.
  const navigationLinks: NavigationLink[] = accelerateNavEvents.map(
    (event) => ({
      href: event.href,
      label: tSeries(event.key),
      current: event.key === currentEvent,
    }),
  );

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

      <nav className="hidden items-center gap-[38px] xl:flex">
        {navigationLinks.map((link) => (
          <NavigationItem key={link.href} link={link} active={link.current} />
        ))}
        <LanguageSelector className="!text-white/60 hover:!text-white" />
        {showCta && ticketButton()}
      </nav>

      <DialogTrigger asChild>
        <button
          type="button"
          aria-label={t("nav.openMenu")}
          className="flex h-10 w-10 items-center justify-center text-white xl:hidden"
        >
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </DialogTrigger>
    </>
  );

  return (
    // Radix keeps focus inside the menu, closes it on Escape, returns focus to
    // the menu button, and locks page scroll while it is open.
    <Dialog open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
      {isHero ? (
        <header className="relative z-20 flex items-center justify-between gap-6 px-6 py-5 lg:px-[60px] min-[1680px]:px-[240px]">
          {headerContent}
        </header>
      ) : (
        <header className="relative z-20">
          <div className="container-accelerate flex items-center justify-between py-5 lg:py-5">
            {headerContent}
          </div>
        </header>
      )}

      <DialogContent
        aria-describedby={undefined}
        showCloseButton={false}
        className="left-auto right-0 top-0 flex h-full max-w-[320px] translate-x-0 translate-y-0 flex-col gap-0 rounded-none border-0 bg-accelerate-dark px-6 py-5 shadow-none data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right data-[state=closed]:!zoom-out-100 data-[state=open]:!zoom-in-100 sm:max-w-[320px] xl:hidden"
      >
        <div className="flex items-center justify-between">
          <DialogTitle className="text-sm font-medium text-white/60">
            {t("nav.menu")}
          </DialogTitle>
          <DialogClose asChild>
            <button
              type="button"
              aria-label={t("nav.closeMenu")}
              className="flex h-10 w-10 items-center justify-center text-white"
            >
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M18 6L6 18M6 6l12 12" />
              </svg>
            </button>
          </DialogClose>
        </div>
        <nav className="mt-8 flex flex-col gap-6">
          {navigationLinks.map((link) => (
            <NavigationItem
              key={link.href}
              link={link}
              active={link.current}
              onClick={() => setMobileMenuOpen(false)}
            />
          ))}
          <div className="mt-2">
            <LanguageSelector className="!text-white/60 hover:!text-white" />
          </div>
          {showCta && ticketButton(true)}
        </nav>
      </DialogContent>
    </Dialog>
  );
}
