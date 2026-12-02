"use client";

// Every attendee page sits in one frame, like the Confex meeting app's, and its banner leads Home.

import type { Meeting } from "@repo/host-contracts";
import { CalendarDays, ChevronLeft, ChevronRight, Menu, Search } from "lucide-react";
import { useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { NavLinks } from "@/base/menu";
import { Logo } from "@/shared/marks";
import { TimeZoneProvider, TimeZoneSwitch } from "@/shared/meeting-time";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/shared/ui/sheet";
import { VersionSwitch } from "@/versions/switch";
import type { VersionId } from "@/versions/versions";

/** The meeting app's frame: grey top bar, a banner, on computers a left-hand menu, and the demo's version bar. */
export function AppShell({
  meeting,
  version,
  signOut,
  children,
}: {
  meeting: Meeting;
  version: VersionId;
  signOut: React.ReactNode;
  children: React.ReactNode;
}) {
  const t = useTranslations("app");
  return (
    <TimeZoneProvider>
      <div className="min-h-dvh">
        <a href="#main" className="sr-only focus:not-sr-only">
          {t("skip")}
        </a>
        <TopBar signOut={signOut} />
        <Link
          href="/"
          className="flex items-center justify-between gap-3 px-4 py-2"
        >
          <Logo />{" "}
          <span className="text-right text-[11px] leading-tight font-semibold tracking-wide text-heading uppercase">
            {meeting.name} <br />
            <span className="font-normal normal-case">{meeting.city}</span>
          </span>
        </Link>
        <div
          className="h-1 bg-linear-to-r from-brand-navy via-brand-sky to-brand-mountain"
          aria-hidden
        />
        <div className="mx-auto flex max-w-6xl">
          <aside className="hidden w-64 shrink-0 border-r lg:block">
            <NavLinks />
          </aside>
          <main id="main" className="min-w-0 flex-1 px-4 pt-5 pb-24 lg:px-8">
            {children}
          </main>
        </div>
        <VersionSwitch current={version} />
      </div>
    </TimeZoneProvider>
  );
}

/** The meeting app's grey bar, in two rows as on a phone: the time-zone switch and Search, then Back, My Schedule,
 *  sign-out and, on phones, the menu, each an icon over its label. The second row stays at the top while the page
 *  scrolls, and on phones a tab on the screen's left edge opens the menu too. */
export function TopBar({ signOut }: { signOut: React.ReactNode }) {
  const t = useTranslations("nav");
  const router = useRouter();
  const atHome = usePathname() === "/";
  const [open, setOpen] = useState(false);
  const back = () => (window.history.length > 1 ? router.back() : router.push("/"));
  return (
    <>
      <div className="flex items-center justify-end gap-5 bg-neutral-100 px-3 pt-2">
        <TimeZoneSwitch />
        <Link href="/search" className={labelledClass}>
          <Search className="size-6" aria-hidden />
          {t("search")}
        </Link>
      </div>
      <div className="sticky top-0 z-40 flex items-center justify-between border-b bg-neutral-100 px-3 py-2 lg:justify-start lg:gap-10">
        {!atHome && (
          <button type="button" onClick={back} className={labelledClass}>
            <ChevronLeft className="size-6" aria-hidden />
            {t("back")}
          </button>
        )}
        <Link href="/schedule" className={labelledClass}>
          <CalendarDays className="size-6" aria-hidden />
          {t("schedule")}
        </Link>
        {signOut}
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger className={`${labelledClass} lg:hidden`}>
            <Menu className="size-6" aria-hidden />
            {t("menu")}
          </SheetTrigger>
          <SheetContent side="left" className="p-0 data-[side=left]:w-full data-[side=left]:sm:max-w-none" closeLabel={t("close")}>
            <SheetHeader>
              <SheetTitle>{t("menu")}</SheetTitle>
            </SheetHeader>
            <div className="min-h-0 flex-1 overflow-y-auto pb-8">
              <NavLinks large onNavigate={() => setOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>
      </div>
      <button
        type="button"
        aria-label={t("openMenu")}
        onClick={() => setOpen(true)}
        className="fixed top-40 left-0 z-30 flex h-24 w-6 items-center justify-center rounded-r-lg bg-neutral-500/80 text-white lg:hidden"
      >
        <ChevronRight className="size-5" aria-hidden />
      </button>
    </>
  );
}

/** A bar button: its icon over its label, as the meeting app shows them. */
const labelledClass = "flex flex-col items-center gap-0.5 text-xs font-medium text-neutral-700";
