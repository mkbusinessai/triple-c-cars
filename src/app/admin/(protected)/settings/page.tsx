import type { Metadata } from "next";

import { requireAdmin } from "@/lib/supabase/server";
import type { BusinessHours } from "@/types/database";

import { BusinessHoursForm } from "./business-hours-form";
import { SettingsForm } from "./settings-form";

export const metadata: Metadata = {
  title: "Settings",
};

export default async function AdminSettingsPage() {
  const { supabase } = await requireAdmin();

  const [settingsQuery, hoursQuery] = await Promise.all([
    supabase.from("site_settings").select("instagram_url, facebook_url").single(),
    supabase.from("business_hours").select("*").order("day_of_week", { ascending: true }),
  ]);

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
        Settings
      </h1>

      <section>
        <h2 className="mt-8 text-lg font-semibold text-zinc-900">Site links</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Social links shown in the site header.
        </p>
        <SettingsForm
          instagramUrl={settingsQuery.data?.instagram_url ?? null}
          facebookUrl={settingsQuery.data?.facebook_url ?? null}
        />
      </section>

      <section>
        <h2 className="mt-12 text-lg font-semibold text-zinc-900">Business hours</h2>
        <p className="mt-1 text-sm text-zinc-500">
          Drives the live Open/Closed badge on the public site — changes apply
          as soon as you save.
        </p>
        <BusinessHoursForm hours={(hoursQuery.data ?? []) as BusinessHours[]} />
      </section>
    </main>
  );
}
