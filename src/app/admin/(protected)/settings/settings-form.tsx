"use client";

import { useActionState } from "react";

import { updateSiteSettings, type SettingsFormState } from "./actions";

const initialState: SettingsFormState = undefined;

const inputClass =
  "mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500";

export function SettingsForm({
  instagramUrl,
  facebookUrl,
}: {
  instagramUrl: string | null;
  facebookUrl: string | null;
}) {
  const [state, formAction, pending] = useActionState(updateSiteSettings, initialState);

  return (
    <form action={formAction} className="mt-8 max-w-lg space-y-4">
      <div>
        <label htmlFor="instagramUrl" className="block text-sm font-medium text-zinc-700">
          Instagram URL
        </label>
        <input
          id="instagramUrl"
          name="instagramUrl"
          type="url"
          defaultValue={instagramUrl ?? ""}
          placeholder="https://instagram.com/..."
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="facebookUrl" className="block text-sm font-medium text-zinc-700">
          Facebook URL
        </label>
        <input
          id="facebookUrl"
          name="facebookUrl"
          type="url"
          defaultValue={facebookUrl ?? ""}
          placeholder="https://facebook.com/..."
          className={inputClass}
        />
      </div>

      {state && "error" in state && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}
      {state && "success" in state && (
        <p className="text-sm text-emerald-600">Saved.</p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
      >
        {pending ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}
