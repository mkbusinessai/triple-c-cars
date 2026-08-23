"use client";

import { useState, useTransition } from "react";

import { toggleOnSite } from "./actions";

export function OnSiteToggle({ initialValue }: { initialValue: boolean }) {
  const [isOnSite, setIsOnSite] = useState(initialValue);
  const [isPending, startTransition] = useTransition();

  return (
    <button
      type="button"
      disabled={isPending}
      onClick={() => {
        startTransition(async () => {
          const next = await toggleOnSite();
          setIsOnSite(next);
        });
      }}
      className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-colors disabled:opacity-60 ${
        isOnSite
          ? "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
          : "bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
      }`}
    >
      <span
        className={`h-2 w-2 rounded-full ${isOnSite ? "bg-emerald-500" : "bg-zinc-400"}`}
      />
      {isOnSite ? "You're marked in today" : "You're marked out today"}
    </button>
  );
}
