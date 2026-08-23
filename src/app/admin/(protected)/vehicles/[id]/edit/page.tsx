import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { requireAdmin } from "@/lib/supabase/server";
import type { VehicleWithImages } from "@/types/database";

import { VehicleForm } from "../../vehicle-form";

export const metadata: Metadata = {
  title: "Edit Vehicle",
};

export default async function EditVehiclePage({
  params,
}: PageProps<"/admin/vehicles/[id]/edit">) {
  const { id } = await params;
  const { supabase } = await requireAdmin();

  const { data: vehicle, error } = await supabase
    .from("vehicles")
    .select("*, vehicle_images(*)")
    .eq("id", id)
    .order("sort_order", { referencedTable: "vehicle_images", ascending: true })
    .maybeSingle();

  if (error) {
    console.error("Failed to load vehicle for edit:", error);
  }

  if (!vehicle) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
        Edit vehicle
      </h1>
      <VehicleForm vehicle={vehicle as VehicleWithImages} />
    </main>
  );
}
