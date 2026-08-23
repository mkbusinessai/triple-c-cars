import { createClient } from "@/lib/supabase/server";
import type { BusinessHours } from "@/types/database";

import { SiteHeaderClient } from "./site-header-client";

export async function SiteHeader() {
  const supabase = await createClient();

  const [settingsQuery, hoursQuery] = await Promise.all([
    supabase.from("site_settings").select("instagram_url, facebook_url").single(),
    supabase.from("business_hours").select("*").order("day_of_week", { ascending: true }),
  ]);

  if (settingsQuery.error) {
    console.error("Failed to load site settings for header:", settingsQuery.error);
  }
  if (hoursQuery.error) {
    console.error("Failed to load business hours for header:", hoursQuery.error);
  }

  return (
    <SiteHeaderClient
      instagramUrl={settingsQuery.data?.instagram_url ?? null}
      facebookUrl={settingsQuery.data?.facebook_url ?? null}
      businessHours={(hoursQuery.data ?? []) as BusinessHours[]}
    />
  );
}
