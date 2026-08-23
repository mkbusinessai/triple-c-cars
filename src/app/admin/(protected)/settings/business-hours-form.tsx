"use client";

import { useActionState, useState } from "react";

import type { BusinessHours } from "@/types/database";

import { updateBusinessHours, type BusinessHoursFormState } from "./actions";

const DAY_LABELS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
];

const initialState: BusinessHoursFormState = undefined;

type DayRowState = { openTime: string; closeTime: string; isClosed: boolean };

function toRows(hours: BusinessHours[]): DayRowState[] {
  return DAY_LABELS.map((_, day) => {
    const row = hours.find((h) => h.day_of_week === day);
    return {
      openTime: row?.open_time?.slice(0, 5) ?? "09:00",
      closeTime: row?.close_time?.slice(0, 5) ?? "18:00",
      isClosed: row?.is_closed ?? false,
    };
  });
}

export function BusinessHoursForm({ hours }: { hours: BusinessHours[] }) {
  const [state, formAction, pending] = useActionState(updateBusinessHours, initialState);
  const [rows, setRows] = useState<DayRowState[]>(() => toRows(hours));

  function updateRow(day: number, patch: Partial<DayRowState>) {
    setRows((prev) => prev.map((row, index) => (index === day ? { ...row, ...patch } : row)));
  }

  return (
    <form action={formAction} className="mt-6 max-w-2xl">
      <div className="divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white">
        {DAY_LABELS.map((label, day) => {
          const row = rows[day];
          return (
            <div key={label} className="flex flex-wrap items-center gap-4 px-4 py-3">
              <span className="w-28 shrink-0 text-sm font-medium text-zinc-900">{label}</span>

              <label className="flex items-center gap-1.5 text-sm text-zinc-600">
                <span className="sr-only">{label} opening time</span>
                <input
                  type="time"
                  name={`day-${day}-open`}
                  value={row.openTime}
                  disabled={row.isClosed}
                  onChange={(e) => updateRow(day, { openTime: e.target.value })}
                  className="rounded-lg border border-zinc-300 px-2 py-1.5 text-sm focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 disabled:bg-zinc-100 disabled:text-zinc-400"
                />
                <span aria-hidden>–</span>
                <span className="sr-only">{label} closing time</span>
                <input
                  type="time"
                  name={`day-${day}-close`}
                  value={row.closeTime}
                  disabled={row.isClosed}
                  onChange={(e) => updateRow(day, { closeTime: e.target.value })}
                  className="rounded-lg border border-zinc-300 px-2 py-1.5 text-sm focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500 disabled:bg-zinc-100 disabled:text-zinc-400"
                />
              </label>

              <label className="ml-auto flex items-center gap-2 text-sm text-zinc-600">
                <input
                  type="checkbox"
                  name={`day-${day}-closed`}
                  checked={row.isClosed}
                  onChange={(e) => updateRow(day, { isClosed: e.target.checked })}
                  className="h-4 w-4 rounded border-zinc-300"
                />
                Closed today
              </label>
            </div>
          );
        })}
      </div>

      {state && "error" in state && (
        <p role="alert" className="mt-4 text-sm text-red-600">
          {state.error}
        </p>
      )}
      {state && "success" in state && (
        <p className="mt-4 text-sm text-emerald-600">
          Saved — the Open/Closed badge reflects this on the next page load.
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="mt-4 rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save hours"}
      </button>
    </form>
  );
}
