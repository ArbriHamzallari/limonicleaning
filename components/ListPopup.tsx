"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { TopBar } from "@/components/TopBar";
import type { ListPopupDialog } from "@/components/ListPopupDialog";
import { popupMemory, rememberSeen } from "@/lib/popup-memory";
import { popupOpenSelector } from "@/lib/phone-bar";
import { consentBarSelector, listFormBusySelector, scrollMeter, shouldOffer, showsTopBar } from "@/lib/popup-rules";

const load = () => import("@/components/ListPopupDialog").then((module) => module.ListPopupDialog);

/** How the person moves a page by hand. */
const byHand = ["wheel", "touchmove", "keydown", "pointerdown"] as const;

const nothingKept = { seenThisVisit: false, laterAt: null, done: false };

/**
 * The yellow bar and the free-list pop-up. The bar is part of the page from the server, so nothing
 * moves when the pop-up's own code arrives, after the page is idle. When the pop-up may open by
 * itself is decided in lib/popup-rules.ts; this component only measures.
 */
export function ListPopup() {
  const pathname = usePathname();
  const visible = showsTopBar(pathname);
  const bar = useRef<HTMLButtonElement>(null);
  const openedFromBar = useRef(false);
  const loaded = useRef(false);
  const [Dialog, setDialog] = useState<typeof ListPopupDialog | null>(null);
  const [open, setOpen] = useState(false);

  async function prepare() {
    const component = await load();
    loaded.current = true;
    setDialog(() => component);
  }

  useEffect(() => {
    if (!visible || loaded.current) return;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let idle: number | undefined;
    // Without a connection the pop-up stays away; the yellow bar tries again when it is pressed.
    const fetchCode = () => void prepare().catch(() => {});
    const whenIdle = () => {
      // Safari has no requestIdleCallback.
      if ("requestIdleCallback" in window) idle = window.requestIdleCallback(fetchCode, { timeout: 5000 });
      else timer = setTimeout(fetchCode, 1500);
    };
    if (document.readyState === "complete") whenIdle();
    else window.addEventListener("load", whenIdle, { once: true });
    return () => {
      window.removeEventListener("load", whenIdle);
      clearTimeout(timer);
      if (idle !== undefined) window.cancelIdleCallback(idle);
    };
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    let arrivedAt = Date.now();
    let hiddenAt = document.hidden ? arrivedAt : null;
    let settled = false;
    const meter = scrollMeter(window.scrollY);

    const check = (leftThroughTop: boolean) => {
      if (settled || !loaded.current || document.hidden) return;
      const now = Date.now();
      const state = {
        pathname,
        arrivedAt,
        scrolled: meter.share(),
        leftThroughTop,
        typing:
          (document.activeElement?.matches("input, select, textarea, [contenteditable]") ?? false) ||
          document.querySelector(listFormBusySelector) !== null,
        consentOpen: document.querySelector(consentBarSelector) !== null,
        dialogOpen: document.querySelector(popupOpenSelector) !== null || Boolean(document.fullscreenElement),
      };
      // Storage is asked once, when everything else agrees. Its answer holds for the whole page.
      if (!shouldOffer({ ...state, memory: nothingKept }, now)) return;
      settled = true;
      clearInterval(every);
      if (!shouldOffer({ ...state, memory: popupMemory() }, now) || !rememberSeen()) return;
      openedFromBar.current = false;
      setOpen(true);
    };

    const onHand = () => meter.hand(window.scrollY);
    const onScroll = () => meter.scroll(window.scrollY, document.documentElement.scrollHeight - window.innerHeight);
    const onJump = () => meter.jump();
    const onClick = (event: MouseEvent) => {
      if ((event.target as Element | null)?.closest?.("a[href^='/'], a[href*='#']")) meter.jump();
    };
    // Time in a background tab is not time on the page.
    const onVisibility = () => {
      if (document.hidden) hiddenAt = Date.now();
      else if (hiddenAt !== null) {
        arrivedAt += Date.now() - hiddenAt;
        hiddenAt = null;
      }
    };
    const mouse = window.matchMedia("(hover: hover) and (pointer: fine)");
    const onLeave = (event: MouseEvent) => {
      if (mouse.matches && event.clientY <= 0) check(true);
    };

    const every = setInterval(() => check(false), 1000);
    byHand.forEach((name) => window.addEventListener(name, onHand, { passive: true }));
    window.addEventListener("scroll", onScroll, { passive: true });
    // While the click goes down, before a link handler can move the page. A link to the page that is
    // already open (the logo on the homepage) scrolls it to the top.
    window.addEventListener("click", onClick, { capture: true });
    window.addEventListener("popstate", onJump);
    document.addEventListener("visibilitychange", onVisibility);
    document.documentElement.addEventListener("mouseleave", onLeave);
    return () => {
      clearInterval(every);
      byHand.forEach((name) => window.removeEventListener(name, onHand));
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("click", onClick, { capture: true });
      window.removeEventListener("popstate", onJump);
      document.removeEventListener("visibilitychange", onVisibility);
      document.documentElement.removeEventListener("mouseleave", onLeave);
    };
  }, [pathname, visible]);

  async function openFromBar() {
    try {
      if (!loaded.current) await prepare();
    } catch {
      // The code could not be fetched. The homepage has the same form in the page itself, and a full
      // page load also replaces files that a newer deployment removed.
      // eslint-disable-next-line @next/next/no-location-assign-relative-destination
      window.location.assign("/#lista-titulli");
      return;
    }
    // The person may have moved on to the offer form while the code was on its way.
    if (!showsTopBar(window.location.pathname)) return;
    rememberSeen();
    openedFromBar.current = true;
    setOpen(true);
  }

  function onClosed() {
    setOpen(false);
    // Browsers return focus to what had it before. Safari does not focus a pressed button.
    if (openedFromBar.current) bar.current?.focus({ preventScroll: true });
  }

  return (
    <>
      {visible && <TopBar ref={bar} onOpen={openFromBar} />}
      {Dialog && <Dialog open={open} onClosed={onClosed} />}
    </>
  );
}
