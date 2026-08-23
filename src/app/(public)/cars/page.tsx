import type { Metadata } from "next";

import { Reveal } from "@/components/reveal";
import { VehicleCard } from "@/components/vehicle-card";
import { createClient } from "@/lib/supabase/server";
import type { VehicleWithImages } from "@/types/database";

export const metadata: Metadata = {
  title: "Cars & Vans for Sale",
  description:
    "Browse our current stock of used cars and vans in Ipswich.",
};

// Stock changes when staff add or update listings, so a short revalidation
// window beats either always-fresh (a fetch per visitor) or fully static
// (edits taking a redeploy to show).
export const revalidate = 60;

export default async function CarsPage() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("vehicles")
    .select("*, vehicle_images(*)")
    .in("status", ["available", "reserved"])
    .order("created_at", { ascending: false })
    .order("sort_order", { referencedTable: "vehicle_images", ascending: true });

  if (error) {
    console.error("Failed to load vehicles for /cars:", error);
  }

  const vehicles = (data ?? []) as VehicleWithImages[];

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight text-navy-950 sm:text-3xl">
        Cars & Vans for Sale
      </h1>

      {error ? (
        <p className="mt-8 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          We couldn&apos;t load our stock right now. Please try again shortly.
        </p>
      ) : vehicles.length === 0 ? (
        <p className="mt-8 text-zinc-600">
          No vehicles currently in stock — check back soon.
        </p>
      ) : (
        <>
          <p className="mt-2 text-zinc-600">
            {vehicles.length} vehicle{vehicles.length === 1 ? "" : "s"} in
            stock
          </p>

          <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {vehicles.map((vehicle, index) => (
              <Reveal key={vehicle.id} delay={Math.min(index * 0.05, 0.3)}>
                <VehicleCard vehicle={vehicle} />
              </Reveal>
            ))}
          </div>
        </>
      )}
    </main>
  );
}
