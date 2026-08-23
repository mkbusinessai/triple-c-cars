"use server";

import { z } from "zod";

import { requireAdmin } from "@/lib/supabase/server";
import type { TablesInsert } from "@/types/database";

const timeString = z.string().regex(/^\d{2}:\d{2}$/, "Enter a valid time.");

const businessHoursDaySchema = z
  .object({
    day_of_week: z.number().int().min(0).max(6),
    is_closed: z.boolean(),
    open_time: z.union([timeString, z.null()]),
    close_time: z.union([timeString, z.null()]),
  })
  .refine(
    (day) =>
      day.is_closed ||
      (day.open_time !== null && day.close_time !== null && day.close_time > day.open_time),
    { message: "Each open day needs a close time after its open time." },
  );

export type BusinessHoursFormState = { error: string } | { success: true } | undefined;

export async function updateBusinessHours(
  _prevState: BusinessHoursFormState,
  formData: FormData,
): Promise<BusinessHoursFormState> {
  const { supabase } = await requireAdmin();

  const rows = Array.from({ length: 7 }, (_, day) => {
    const isClosed = formData.get(`day-${day}-closed`) === "on";
    const openTimeRaw = formData.get(`day-${day}-open`);
    const closeTimeRaw = formData.get(`day-${day}-close`);

    return {
      day_of_week: day,
      is_closed: isClosed,
      open_time: isClosed ? null : typeof openTimeRaw === "string" ? openTimeRaw : null,
      close_time: isClosed ? null : typeof closeTimeRaw === "string" ? closeTimeRaw : null,
    };
  });

  const parsed = z.array(businessHoursDaySchema).safeParse(rows);

  if (!parsed.success) {
    return { error: "Each open day needs an open time and a close time after it." };
  }

  const { error } = await supabase
    .from("business_hours")
    .upsert(parsed.data as TablesInsert<"business_hours">[], { onConflict: "day_of_week" });

  if (error) {
    console.error("updateBusinessHours: upsert failed", error);
    return { error: "Could not save — try again." };
  }

  return { success: true };
}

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
