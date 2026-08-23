"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";

import type { Review } from "@/types/database";

import { deleteReview } from "./actions";
import { ReviewForm } from "./review-form";

export function ReviewRow({ review }: { review: Review }) {
  const [isEditing, setIsEditing] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  if (isEditing) {
    return (
      <div className="rounded-xl border border-zinc-200 bg-white p-4">
        <ReviewForm review={review} />
        <button
          type="button"
          onClick={() => setIsEditing(false)}
          className="mt-3 text-sm text-zinc-500 hover:text-zinc-900"
        >
          Cancel
        </button>
      </div>
    );
  }

  function handleDelete() {
    if (!window.confirm(`Delete this review from ${review.author_name}?`)) return;

    setError(null);
    startTransition(async () => {
      const result = await deleteReview(review.id);
      if (result?.error) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="font-medium text-zinc-900">
            {review.author_name}
            {review.rating && (
              <span className="ml-2 text-amber-500" aria-hidden>
                {"★".repeat(review.rating)}
              </span>
            )}
            {!review.is_published && (
              <span className="ml-2 rounded-full bg-zinc-200 px-2 py-0.5 text-xs text-zinc-600">
                Hidden
              </span>
            )}
          </p>
          <p className="mt-1 text-sm text-zinc-600">{review.body}</p>
        </div>
        <div className="flex flex-shrink-0 items-center gap-3 text-sm">
          <button
            type="button"
            onClick={() => setIsEditing(true)}
            className="text-zinc-600 hover:text-zinc-900"
          >
            Edit
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isPending}
            className="text-red-600 hover:text-red-800 disabled:opacity-60"
          >
            {isPending ? "Deleting…" : "Delete"}
          </button>
        </div>
      </div>
      {error && <p className="mt-2 text-xs text-red-600">{error}</p>}
    </div>
  );
}
