import type { Metadata } from "next";

import { requireAdmin } from "@/lib/supabase/server";

import { SettingsForm } from "./settings-form";

export const metadata: Metadata = {
  title: "Settings",
};

export default async function AdminSettingsPage() {
  const { supabase } = await requireAdmin();

  const { data } = await supabase
    .from("site_settings")
    .select("instagram_url, facebook_url")
    .single();

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
        Settings
      </h1>
      <p className="mt-2 text-sm text-zinc-500">
        Social links shown in the site header.
      </p>
      <SettingsForm
        instagramUrl={data?.instagram_url ?? null}
        facebookUrl={data?.facebook_url ?? null}
      />
    </main>
  );
}
