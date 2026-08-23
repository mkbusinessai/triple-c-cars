"use server";

import { z } from "zod";

import { requireAdmin } from "@/lib/supabase/server";

const urlOrEmpty = z
  .union([z.literal(""), z.url()])
  .transform((value) => (value === "" ? null : value));

const settingsSchema = z.object({
  instagramUrl: urlOrEmpty,
  facebookUrl: urlOrEmpty,
});

export type SettingsFormState = { error: string } | { success: true } | undefined;

export async function updateSiteSettings(
  _prevState: SettingsFormState,
  formData: FormData,
): Promise<SettingsFormState> {
  const { supabase } = await requireAdmin();

  const parsed = settingsSchema.safeParse({
    instagramUrl: formData.get("instagramUrl"),
    facebookUrl: formData.get("facebookUrl"),
  });

  if (!parsed.success) {
    return { error: "Enter full URLs starting with https://, or leave blank." };
  }

  const { error } = await supabase
    .from("site_settings")
    .update({
      instagram_url: parsed.data.instagramUrl,
      facebook_url: parsed.data.facebookUrl,
    })
    .eq("id", true);

  if (error) {
    console.error("updateSiteSettings: update failed", error);
    return { error: "Could not save — try again." };
  }

  return { success: true };
}
