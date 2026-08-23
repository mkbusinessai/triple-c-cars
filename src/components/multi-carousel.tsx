"use client";

import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  type PanInfo,
} from "framer-motion";
import { useEffect, useRef, useState, type ReactNode } from "react";

const SWIPE_THRESHOLD_RATIO = 0.2;

function mod(n: number, m: number) {
  return ((n % m) + m) % m;
}

/** 1 slide on mobile, 2 on tablet, 3 on desktop — matches the site's other
 *  sm/lg breakpoints rather than duplicating Tailwind's config in JS. */
function useVisibleCount() {
  const [visibleCount, setVisibleCount] = useState(1);

  useEffect(() => {
    const mqTablet = window.matchMedia("(min-width: 640px)");
    const mqDesktop = window.matchMedia("(min-width: 1024px)");

    function update() {
      setVisibleCount(mqDesktop.matches ? 3 : mqTablet.matches ? 2 : 1);
    }

    update();
    mqTablet.addEventListener("change", update);
    mqDesktop.addEventListener("change", update);
    return () => {
      mqTablet.removeEventListener("change", update);
      mqDesktop.removeEventListener("change", update);
    };
  }, []);

  return visibleCount;
}

/**
 * Shows several slides side by side with circular/infinite swiping.
 *
 * The trick that makes looping trivial: `baseIndex` is an unbounded integer
 * (can grow or shrink forever) and every rendered slot resolves its item via
 * `mod(baseIndex + slot, items.length)` — there is no start/end boundary to
 * special-case. One extra "peek" slide is rendered on each side of the
 * visible window so a drag has something to reveal mid-gesture; once a swipe
 * settles, `baseIndex` shifts and the track snaps back to its resting
 * position instantly (not animated) — invisible to the user because the
 * newly rendered content at that position is identical to what the
 * animation had just finished sliding into place.
 */
export function MultiCarousel({
  items,
  ariaLabel,
}: {
  items: ReactNode[];
  ariaLabel: string;
}) {
  const visibleCount = useVisibleCount();
  const [baseIndex, setBaseIndex] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  const slideRef = useRef<HTMLDivElement>(null);
  const x = useMotionValue(0);
  const [slideWidth, setSlideWidth] = useState(0);

  const count = items.length;
  const loop = count > visibleCount;

  useEffect(() => {
    function measure() {
      if (slideRef.current) {
        setSlideWidth(slideRef.current.getBoundingClientRect().width);
      }
    }
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [visibleCount, count]);

  useEffect(() => {
    x.set(loop ? -slideWidth : 0);
    // Only re-sync the resting position when the layout itself changes —
    // not on every baseIndex change, which snaps the track manually instead.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slideWidth, loop]);

  function settleTo(direction: 1 | 0 | -1) {
    if (!loop || slideWidth === 0) return;

    const rest = -slideWidth;

    if (direction === 0) {
      animate(x, rest, {
        type: shouldReduceMotion ? false : "spring",
        stiffness: 400,
        damping: 40,
        duration: shouldReduceMotion ? 0 : undefined,
      });
      return;
    }

    const target = direction > 0 ? rest - slideWidth : rest + slideWidth;

    void animate(x, target, {
      type: shouldReduceMotion ? false : "spring",
      stiffness: 400,
      damping: 40,
      duration: shouldReduceMotion ? 0 : undefined,
    }).then(() => {
      setBaseIndex((prev) => prev + direction);
      x.set(rest);
    });
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (slideWidth === 0) return;
    const threshold = slideWidth * SWIPE_THRESHOLD_RATIO;
    if (info.offset.x < -threshold) settleTo(1);
    else if (info.offset.x > threshold) settleTo(-1);
    else settleTo(0);
  }

  if (count === 0) return null;

  // Fewer items than the visible window (e.g. only 1-2 featured vehicles)
  // would otherwise wrap around and repeat a card to fill the row.
  const slotCount = loop ? visibleCount + 2 : count;
  const offset = loop ? -1 : 0;
  const slots = Array.from({ length: slotCount }, (_, k) => ({
    key: `${baseIndex}-${k}`,
    item: items[mod(baseIndex + offset + k, count)],
  }));

  // Percentage widths on a flex child only resolve sensibly when the flex
  // container itself has an explicit width — an "auto" container can't be
  // made deliberately wider than the viewport that way, which is exactly
  // what letting slides overflow for a transform-driven carousel needs. So
  // both the track and each slot get an explicit computed width instead of
  // relying on the container's own sizing.
  const trackWidthPercent = (slotCount / visibleCount) * 100;
  const slotWidthPercent = 100 / slotCount;

  return (
    <div role="region" aria-label={ariaLabel}>
      <div className="overflow-hidden">
        <motion.div
          className="flex"
          style={{ x, width: `${trackWidthPercent}%` }}
          drag={loop ? "x" : false}
          dragElastic={0.15}
          onDragEnd={handleDragEnd}
        >
          {slots.map((slot, i) => (
            <div
              key={slot.key}
              ref={i === (loop ? 1 : 0) ? slideRef : undefined}
              style={{ width: `${slotWidthPercent}%` }}
              className="flex-shrink-0 px-3"
            >
              {slot.item}
            </div>
          ))}
        </motion.div>
      </div>

      {loop && (
        <div className="mt-6 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => settleTo(-1)}
            aria-label="Previous"
            className="rounded-full border border-zinc-300 p-2 text-zinc-600 transition-colors hover:bg-zinc-50"
          >
            <span aria-hidden>‹</span>
          </button>

          <div className="flex gap-2">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setBaseIndex(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-2 w-2 rounded-full transition-colors ${
                  mod(baseIndex, count) === i ? "bg-accent" : "bg-zinc-300"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => settleTo(1)}
            aria-label="Next"
            className="rounded-full border border-zinc-300 p-2 text-zinc-600 transition-colors hover:bg-zinc-50"
          >
            <span aria-hidden>›</span>
          </button>
        </div>
      )}
    </div>
  );
}
