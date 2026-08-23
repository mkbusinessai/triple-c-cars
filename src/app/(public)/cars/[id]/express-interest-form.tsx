"use client";

import { useActionState } from "react";

import { submitExpressInterest, type ExpressInterestState } from "./actions";

const initialState: ExpressInterestState = undefined;

export function ExpressInterestForm({
  vehicleId,
  vehicleLabel,
}: {
  vehicleId: string;
  vehicleLabel: string;
}) {
  const action = submitExpressInterest.bind(null, vehicleId, vehicleLabel);
  const [state, formAction, pending] = useActionState(action, initialState);

  if (state?.status === "success") {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-6">
        <p className="font-medium text-emerald-800">Thanks — we&apos;ve got it!</p>
        <p className="mt-1 text-sm text-emerald-700">
          A member of the team will be in touch about the {vehicleLabel} shortly.
        </p>
      </div>
    );
  }

  return (
    <form action={formAction} className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6">
      <h3 className="font-semibold text-navy-950">Express Interest</h3>
      <p className="text-sm text-zinc-500">
        Interested in this {vehicleLabel}? Leave your details and we&apos;ll be in touch.
      </p>

      <div>
        <label htmlFor="name" className="block text-sm font-medium text-zinc-700">
          Name
        </label>
        <input
          id="name"
          name="name"
          type="text"
          required
          className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-navy-700 focus:outline-none focus:ring-1 focus:ring-navy-700"
        />
      </div>

      <div>
        <label htmlFor="email" className="block text-sm font-medium text-zinc-700">
          Email
        </label>
        <input
          id="email"
          name="email"
          type="email"
          required
          className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-navy-700 focus:outline-none focus:ring-1 focus:ring-navy-700"
        />
      </div>

      <div>
        <label htmlFor="phone" className="block text-sm font-medium text-zinc-700">
          Phone <span className="text-zinc-400">(optional)</span>
        </label>
        <input
          id="phone"
          name="phone"
          type="tel"
          className="mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-navy-700 focus:outline-none focus:ring-1 focus:ring-navy-700"
        />
      </div>

      {state?.status === "error" && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-navy-950 transition-colors hover:bg-accent-light disabled:opacity-60"
      >
        {pending ? "Sending…" : "Express Interest"}
      </button>
    </form>
  );
}
