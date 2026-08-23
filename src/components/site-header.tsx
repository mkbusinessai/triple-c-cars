import { createClient } from "@/lib/supabase/server";

import { SiteHeaderClient } from "./site-header-client";

export async function SiteHeader() {
  const supabase = await createClient();
  const { data: settings, error } = await supabase
    .from("site_settings")
    .select("instagram_url, facebook_url")
    .single();

  if (error) {
    console.error("Failed to load site settings for header:", error);
  }

  return (
    <SiteHeaderClient
      instagramUrl={settings?.instagram_url ?? null}
      facebookUrl={settings?.facebook_url ?? null}
    />
  );
}
