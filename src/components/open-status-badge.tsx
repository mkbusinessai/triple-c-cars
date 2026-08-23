"use client";

import { useEffect, useState } from "react";

import { isOpenNow } from "@/lib/business-hours";
import type { BusinessHours } from "@/types/database";

const CHECK_INTERVAL_MS = 30_000;

/**
 * Live "Open now" / "Closed" pill. Re-evaluates on an interval so it flips on
 * its own if a visitor leaves the tab open across an opening/closing time,
 * without needing a page refresh.
 */
export function OpenStatusBadge({ hours }: { hours: BusinessHours[] }) {
  // A tick counter rather than storing "open" itself — `open` is derived
  // fresh from the current time on every render, so it also picks up a
  // changed `hours` prop without a separate effect dependency.
  const [, tick] = useState(0);

  useEffect(() => {
    const id = setInterval(() => tick((t) => t + 1), CHECK_INTERVAL_MS);
    return () => clearInterval(id);
  }, []);

  const open = isOpenNow(hours);

  return (
    <span
      className={`inline-flex shrink-0 items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${
        open
          ? "bg-emerald-500/10 text-emerald-400 ring-emerald-500/30"
          : "bg-zinc-500/10 text-zinc-400 ring-zinc-500/30"
      }`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${open ? "bg-emerald-400" : "bg-zinc-400"}`}
        aria-hidden
      />
      {open ? "Open now" : "Closed"}
    </span>
  );
}
