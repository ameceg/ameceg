"use client";

import NextImage from "next/image";
import { useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";

const STAGE_TEXT_START = 0.22;
const STAGE_TEXT_END = 0.55;
const STAGE_REVEAL_START = 0.55;

function clamp01(value: number) {
  return Math.min(Math.max(value, 0), 1);
}

function normalize(progress: number, from: number, to: number) {
  return clamp01((progress - from) / (to - from));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function preloadImage(src: string): Promise<void> {
  return new Promise((resolve) => {
    if (typeof window === "undefined" || typeof Image === "undefined") {
      resolve();
      return;
    }

    const img = new Image();

    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = src;
  });
}

export function LogoReveal() {
  const overlayRef = useRef<HTMLDivElement>(null);
  const lockupRef = useRef<HTMLDivElement>(null);
  const ameRef = useRef<HTMLSpanElement>(null);
  const logoRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);

  const progressRef = useRef(0);

  const [ready, setReady] = useState(false);

  const [completed, setCompleted] = useState(() => {
    if (typeof window === "undefined") return false;

    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (typeof window === "undefined") return;

    let cancelled = false;

    const waitForFrame = () =>
      new Promise<void>((resolve) => {
        requestAnimationFrame(() => resolve());
      });

    async function prepare() {
      // Give React/browser one frame to actually paint the initial state.
      await waitForFrame();

      if (cancelled) return;

      const fonts = document.fonts?.ready ?? Promise.resolve();

      await Promise.all([
        preloadImage("/images/logo.svg"),
        preloadImage("/images/hero.png"),
        fonts,
      ]);

      if (cancelled) return;

      // Give the browser another frame after readiness.
      await waitForFrame();

      if (!cancelled) {
        setReady(true);
      }
    }

    void prepare();

    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (completed) return;

    let raf: number | null = null;

    function render() {
      const overlay = overlayRef.current;
      const lockup = lockupRef.current;
      const ame = ameRef.current;
      const logo = logoRef.current;
      const label = labelRef.current;

      if (!overlay || !lockup || !ame || !logo) return;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const p = progressRef.current;

      const lockupWidth = lockup.getBoundingClientRect().width;
      const logoCenter = logo.offsetLeft + logo.offsetWidth / 2;

      const tLockup = easeOutCubic(
        normalize(p, STAGE_TEXT_START, STAGE_TEXT_END),
      );

      const translateX =
        -logoCenter + (-lockupWidth / 2 - -logoCenter) * tLockup;

      lockup.style.transform = `translate(${translateX}px, -50%)`;
      lockup.style.opacity = "1";

      const ameVisible = normalize(p, STAGE_TEXT_START, STAGE_TEXT_END);

      ame.style.opacity = String(ameVisible);

      ame.style.transform = `translateX(${(1 - ameVisible) * 72}px)`;

      const reveal = easeOutCubic(normalize(p, STAGE_REVEAL_START, 1));

      const logoRect = logo.getBoundingClientRect();

      const centerX = logoRect.left + logoRect.width / 2;
      const centerY = logoRect.top + logoRect.height / 2;

      const maxRadius =
        Math.max(
          Math.hypot(centerX, centerY),
          Math.hypot(vw - centerX, centerY),
          Math.hypot(centerX, vh - centerY),
          Math.hypot(vw - centerX, vh - centerY),
        ) * 1.05;

      const radius = reveal * maxRadius;

      const mask = `radial-gradient(circle at ${centerX.toFixed(
        1,
      )}px ${centerY.toFixed(1)}px, transparent 0, transparent ${radius.toFixed(
        1,
      )}px, black ${(radius + 1).toFixed(1)}px)`;

      overlay.style.maskImage = mask;
      overlay.style.webkitMaskImage = mask;

      if (label) {
        label.style.opacity = String(1 - Math.min(1, p * 6));
      }
    }

    function requestRender() {
      if (raf != null) return;

      raf = requestAnimationFrame(() => {
        raf = null;
        render();
      });
    }

    function finish() {
      if (raf != null) {
        cancelAnimationFrame(raf);
      }

      raf = null;
      setCompleted(true);
    }

    function applyProgress(delta: number) {
      const next = clamp01(progressRef.current + delta);

      progressRef.current = next;

      if (next >= 1) {
        finish();
        return;
      }

      requestRender();
    }

    function handleWheel(event: WheelEvent) {
      event.preventDefault();

      const delta = Math.max(-120, Math.min(120, event.deltaY));

      applyProgress(delta / 900);
    }

    let touchStartY: number | null = null;

    function handleTouchStart(event: TouchEvent) {
      touchStartY = event.touches[0].clientY;
    }

    function handleTouchMove(event: TouchEvent) {
      if (touchStartY == null) return;

      event.preventDefault();

      const y = event.touches[0].clientY;
      const delta = touchStartY - y;

      touchStartY = y;

      applyProgress(delta / 900);
    }

    function handleTouchEnd() {
      touchStartY = null;
    }

    requestRender();

    const fontsReady = document.fonts?.ready;

    if (fontsReady) {
      fontsReady.then(requestRender).catch(() => {});
    }

    if (ready) {
      window.addEventListener("wheel", handleWheel, {
        passive: false,
      });

      window.addEventListener("touchstart", handleTouchStart, {
        passive: true,
      });

      window.addEventListener("touchmove", handleTouchMove, {
        passive: false,
      });

      window.addEventListener("touchend", handleTouchEnd);
    }

    return () => {
      window.removeEventListener("wheel", handleWheel);
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);

      if (raf != null) {
        cancelAnimationFrame(raf);
      }

      raf = null;
    };
  }, [completed, ready]);

  useEffect(() => {
    if (completed) return;

    const html = document.documentElement;
    const body = document.body;

    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    const previousOverscroll = body.style.overscrollBehavior;
    const previousScrollY = window.scrollY;

    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.overscrollBehavior = "none";

    return () => {
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
      body.style.overscrollBehavior = previousOverscroll;

      window.scrollTo(0, previousScrollY);
    };
  }, [completed]);

  if (completed) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[60]"
      style={{
        willChange: "mask-image",
      }}
    >
      <div className="absolute inset-0 bg-band" />

      {/* Main AME lockup */}
      <div
        ref={lockupRef}
        className="absolute left-1/2 top-1/2 flex items-center gap-[clamp(1.25rem,3vw,2.5rem)]"
        style={{
          opacity: 0,
          willChange: "transform",
        }}
      >
        <span
          ref={ameRef}
          className="font-black leading-none tracking-[-0.08em] text-white"
          style={{
            fontSize: "clamp(4rem, 11vw, 8rem)",
            opacity: 0,
            willChange: "opacity, transform",
          }}
        >
          AME
        </span>

        {/* The logo holds full visual presence in every state — readiness is
            communicated by the status block below, never by dimming the mark.
            `logoRef` geometry is untouched, so the radial reveal centre is
            unaffected. */}
        <div ref={logoRef} className="size-[clamp(5rem,12vw,9rem)]">
          <NextImage
            src="/images/logo.svg"
            alt="AME"
            width={320}
            height={320}
            unoptimized
            draggable={false}
            className="block size-full select-none"
          />
        </div>
      </div>

      {/* Scoped keyframes for the loading scan. Kept inline so the reveal
          logic stays self-contained and global CSS is untouched.
          Only `transform` is animated: the segment's soft entry and exit come
          from its gradient plus the clipping track, which leaves `opacity`
          free for the class-driven fade when readiness arrives. */}
      <style>{`
@keyframes ame-loader-scan {
  0% {
    transform: translate3d(-24px, 0, 0);
  }
  100% {
    transform: translate3d(56px, 0, 0);
  }
}

.ame-loader-scan {
  animation: ame-loader-scan 2.6s cubic-bezier(0.45, 0, 0.55, 1) infinite;
}

/* Two-class selector so this wins over the shorthand above regardless of
   stylesheet order, letting the scan power down instead of looping unseen. */
.ame-loader-scan.is-done {
  animation-play-state: paused;
}

@media (prefers-reduced-motion: reduce) {
  .ame-loader-scan {
    display: none;
  }
}
`}</style>

      {/* Status — an editorial caption, not a UI state switch.
          Nothing here ever moves. The rule is a single persistent element with
          no `ready`-dependent class, and both labels sit motionless in one
          fixed-height slot at the same coordinate space, so the caption
          changes state without anything appearing to travel.

          The handoff is sequential rather than a cross-fade, so there is a real
          quiet beat instead of two lines sharing the frame. On readiness the
          timeline is: scan powers down and LOADING fades out over 250ms, a
          ~100ms beat where only the static rule remains, then SCROLL TO ENTER
          fades in over 400ms. The 350ms delay lives in the base classes, not
          the ready branch — putting it in the branch would remove the delay on
          the very frame it is meant to take effect.

          `labelRef` carries no transition at all: it stays geometrically
          stationary so its opacity remains reserved for the render loop. */}
      <div
        ref={labelRef}
        className="absolute inset-x-0 top-[calc(50%+clamp(5rem,11vw,9rem))] flex flex-col items-center"
        style={{
          willChange: "opacity",
        }}
      >
        <div className="relative h-[10px] w-full sm:h-[11px]">
          <span
            className={cn(
              "absolute inset-0 flex items-center justify-center",
              "font-sans text-[10px] font-medium uppercase leading-none",
              "tracking-[0.2em] whitespace-nowrap text-white/50 sm:text-[11px]",
              "transition-opacity ease-out duration-[250ms]",
              "motion-reduce:transition-none",
              ready ? "opacity-0" : "opacity-100",
            )}
          >
            Loading
          </span>

          <span
            className={cn(
              "absolute inset-0 flex items-center justify-center",
              "font-sans text-[10px] font-medium uppercase leading-none",
              "tracking-[0.2em] whitespace-nowrap text-white/60 sm:text-[11px]",
              "transition-opacity ease-out duration-[400ms] delay-[350ms]",
              "motion-reduce:transition-none",
              ready ? "opacity-100" : "opacity-0",
            )}
          >
            Scroll to enter
          </span>
        </div>

        {/* Persistent rule — identical in both states, so it never moves. The
            scanning segment is absolutely positioned inside it and powers down
            in step with LOADING, leaving this as the static rule. */}
        <span
          aria-hidden="true"
          className="relative mt-3 block h-px w-14 overflow-hidden bg-gradient-to-r from-transparent via-white/50 to-transparent"
        >
          <span
            className={cn(
              "ame-loader-scan absolute inset-y-0 left-0 w-6",
              "bg-gradient-to-r from-transparent via-white/80 to-transparent",
              "transition-opacity ease-out duration-[250ms]",
              "motion-reduce:transition-none",
              ready ? "is-done opacity-0" : "opacity-100",
            )}
          />
        </span>
      </div>
    </div>
  );
}
