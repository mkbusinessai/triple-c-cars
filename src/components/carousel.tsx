"use client";

import { AnimatePresence, motion, useReducedMotion, type PanInfo } from "framer-motion";
import { useState, type ReactNode } from "react";

const SWIPE_THRESHOLD = 60;

/**
 * Single-item-at-a-time swipeable carousel (drag or the prev/next buttons).
 * Generic over its slide content — used for both the vehicle and reviews
 * carousels on the homepage.
 */
export function Carousel({
  items,
  ariaLabel,
}: {
  items: ReactNode[];
  ariaLabel: string;
}) {
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const shouldReduceMotion = useReducedMotion();

  function goTo(next: number) {
    const clamped = Math.max(0, Math.min(items.length - 1, next));
    if (clamped === index) return;
    setDirection(clamped > index ? 1 : -1);
    setIndex(clamped);
  }

  function handleDragEnd(_: unknown, info: PanInfo) {
    if (info.offset.x < -SWIPE_THRESHOLD) goTo(index + 1);
    else if (info.offset.x > SWIPE_THRESHOLD) goTo(index - 1);
  }

  if (items.length === 0) return null;

  return (
    <div role="region" aria-label={ariaLabel}>
      <div className="relative overflow-hidden">
        <AnimatePresence initial={false} custom={direction}>
          <motion.div
            key={index}
            custom={direction}
            drag={items.length > 1 ? "x" : false}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={handleDragEnd}
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, x: direction >= 0 ? 60 : -60 }
            }
            animate={{ opacity: 1, x: 0 }}
            exit={
              shouldReduceMotion
                ? undefined
                : { opacity: 0, x: direction >= 0 ? -60 : 60 }
            }
            transition={{ duration: shouldReduceMotion ? 0 : 0.25 }}
          >
            {items[index]}
          </motion.div>
        </AnimatePresence>
      </div>

      {items.length > 1 && (
        <div className="mt-4 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={() => goTo(index - 1)}
            disabled={index === 0}
            aria-label="Previous"
            className="rounded-full border border-zinc-300 p-2 text-zinc-600 transition-colors hover:bg-zinc-50 disabled:opacity-30"
          >
            <span aria-hidden>‹</span>
          </button>

          <div className="flex gap-2">
            {items.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => goTo(i)}
                aria-label={`Go to slide ${i + 1}`}
                className={`h-2 w-2 rounded-full transition-colors ${
                  i === index ? "bg-accent" : "bg-zinc-300"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => goTo(index + 1)}
            disabled={index === items.length - 1}
            aria-label="Next"
            className="rounded-full border border-zinc-300 p-2 text-zinc-600 transition-colors hover:bg-zinc-50 disabled:opacity-30"
          >
            <span aria-hidden>›</span>
          </button>
        </div>
      )}
    </div>
  );
}
