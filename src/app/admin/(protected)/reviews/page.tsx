import type { Metadata } from "next";

import { requireAdmin } from "@/lib/supabase/server";
import type { Review } from "@/types/database";

import { ReviewForm } from "./review-form";
import { ReviewRow } from "./review-row";

export const metadata: Metadata = {
  title: "Reviews",
};

export default async function AdminReviewsPage() {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("reviews")
    .select("*")
    .order("sort_order", { ascending: true });

  if (error) {
    console.error("Failed to load reviews for /admin/reviews:", error);
  }

  const reviews = (data ?? []) as Review[];

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
        Reviews
      </h1>
      <p className="mt-2 text-sm text-zinc-500">
        Customer testimonials shown on the homepage. These are entered by
        staff — not pulled live from Google.
      </p>

      <div className="mt-8 rounded-xl border border-zinc-200 bg-zinc-50 p-4">
        <h2 className="text-sm font-medium text-zinc-700">Add a review</h2>
        <div className="mt-3">
          <ReviewForm />
        </div>
      </div>

      {error ? (
        <p className="mt-8 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Couldn&apos;t load reviews right now. Please try again shortly.
        </p>
      ) : reviews.length === 0 ? (
        <p className="mt-8 text-zinc-600">No reviews yet.</p>
      ) : (
        <div className="mt-8 space-y-4">
          {reviews.map((review) => (
            <ReviewRow key={review.id} review={review} />
          ))}
        </div>
      )}
    </main>
  );
}
