"use server";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/admin/login");
}

/** Flips the current staff member's on-site status. Returns the new value. */
export async function toggleOnSite(): Promise<boolean> {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/admin/login");
  }

  const { data: admin, error: fetchError } = await supabase
    .from("admin_users")
    .select("is_on_site")
    .eq("id", user.id)
    .single();

  if (fetchError || !admin) {
    throw new Error("Could not read on-site status.");
  }

  const nextValue = !admin.is_on_site;

  const { error: updateError } = await supabase
    .from("admin_users")
    .update({ is_on_site: nextValue })
    .eq("id", user.id);

  if (updateError) {
    throw new Error("Could not update on-site status.");
  }

  return nextValue;
}
