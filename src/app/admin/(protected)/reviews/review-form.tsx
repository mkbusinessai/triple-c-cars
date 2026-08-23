"use client";

import { useActionState } from "react";

import type { Review } from "@/types/database";

import { createReview, updateReview, type ReviewFormState } from "./actions";

const initialState: ReviewFormState = undefined;

const inputClass =
  "mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500";
const labelClass = "block text-sm font-medium text-zinc-700";

export function ReviewForm({ review }: { review?: Review }) {
  const action = review ? updateReview.bind(null, review.id) : createReview;
  const [state, formAction, pending] = useActionState(action, initialState);

  return (
    <form action={formAction} className="space-y-4">
      <div>
        <label htmlFor="authorName" className={labelClass}>
          Customer name
        </label>
        <input
          id="authorName"
          name="authorName"
          type="text"
          required
          defaultValue={review?.author_name}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="rating" className={labelClass}>
          Rating (1–5, optional)
        </label>
        <input
          id="rating"
          name="rating"
          type="number"
          min={1}
          max={5}
          defaultValue={review?.rating ?? undefined}
          className={inputClass}
        />
      </div>

      <div>
        <label htmlFor="body" className={labelClass}>
          Review
        </label>
        <textarea
          id="body"
          name="body"
          rows={3}
          required
          defaultValue={review?.body}
          className={inputClass}
        />
      </div>

      <div className="flex items-center gap-2">
        <input
          id="isPublished"
          name="isPublished"
          type="checkbox"
          defaultChecked={review?.is_published ?? true}
          className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-500"
        />
        <label htmlFor="isPublished" className="text-sm font-medium text-zinc-700">
          Published (visible on site)
        </label>
      </div>

      {state?.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
      >
        {pending ? "Saving…" : review ? "Save changes" : "Add review"}
      </button>
    </form>
  );
}
