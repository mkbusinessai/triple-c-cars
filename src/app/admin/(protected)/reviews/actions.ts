"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { requireAdmin } from "@/lib/supabase/server";

const reviewSchema = z.object({
  authorName: z.string().trim().min(1),
  rating: z.coerce.number().int().min(1).max(5).optional(),
  body: z.string().trim().min(1),
  isPublished: z.coerce.boolean(),
});

export type ReviewFormState = { error: string } | undefined;

function parseReviewFields(formData: FormData) {
  return reviewSchema.safeParse({
    authorName: formData.get("authorName"),
    rating: formData.get("rating") || undefined,
    body: formData.get("body"),
    isPublished: formData.get("isPublished"),
  });
}

export async function createReview(
  _prevState: ReviewFormState,
  formData: FormData,
): Promise<ReviewFormState> {
  const { supabase } = await requireAdmin();

  const parsed = parseReviewFields(formData);
  if (!parsed.success) {
    return { error: "Check the highlighted fields and try again." };
  }

  const { error } = await supabase.from("reviews").insert({
    author_name: parsed.data.authorName,
    rating: parsed.data.rating ?? null,
    body: parsed.data.body,
    is_published: parsed.data.isPublished,
  });

  if (error) {
    console.error("createReview: insert failed", error);
    return { error: "Could not save the review — try again." };
  }

  revalidatePath("/admin/reviews");
}

export async function updateReview(
  reviewId: string,
  _prevState: ReviewFormState,
  formData: FormData,
): Promise<ReviewFormState> {
  const { supabase } = await requireAdmin();

  const parsed = parseReviewFields(formData);
  if (!parsed.success) {
    return { error: "Check the highlighted fields and try again." };
  }

  const { error } = await supabase
    .from("reviews")
    .update({
      author_name: parsed.data.authorName,
      rating: parsed.data.rating ?? null,
      body: parsed.data.body,
      is_published: parsed.data.isPublished,
    })
    .eq("id", reviewId);

  if (error) {
    console.error("updateReview: update failed", error);
    return { error: "Could not save changes — try again." };
  }

  revalidatePath("/admin/reviews");
}

export async function deleteReview(
  reviewId: string,
): Promise<{ error: string } | undefined> {
  const { supabase } = await requireAdmin();

  const { error } = await supabase.from("reviews").delete().eq("id", reviewId);

  if (error) {
    console.error("deleteReview: delete failed", error);
    return { error: "Could not delete the review — try again." };
  }

  revalidatePath("/admin/reviews");
}
