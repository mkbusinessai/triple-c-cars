import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { requireAdmin } from "@/lib/supabase/server";
import { formatMileage, formatPrice } from "@/lib/vehicle-format";
import type { VehicleWithImages } from "@/types/database";

import { DeleteVehicleButton } from "./delete-vehicle-button";

export const metadata: Metadata = {
  title: "Vehicles",
};

const STATUS_STYLES: Record<string, string> = {
  available: "bg-emerald-100 text-emerald-800",
  reserved: "bg-amber-100 text-amber-800",
  sold: "bg-zinc-200 text-zinc-700",
};

export default async function AdminVehiclesPage() {
  const { supabase } = await requireAdmin();

  // Unlike the public /cars page, staff see every status — RLS lets an admin
  // read sold vehicles too, so there's no status filter here.
  const { data, error } = await supabase
    .from("vehicles")
    .select("*, vehicle_images(*)")
    .order("created_at", { ascending: false })
    .order("sort_order", { referencedTable: "vehicle_images", ascending: true });

  if (error) {
    console.error("Failed to load vehicles for /admin/vehicles:", error);
  }

  const vehicles = (data ?? []) as VehicleWithImages[];

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Vehicles
        </h1>
        <Link
          href="/admin/vehicles/add"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Add vehicle
        </Link>
      </div>

      {error ? (
        <p className="mt-8 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Couldn&apos;t load vehicles right now. Please try again shortly.
        </p>
      ) : vehicles.length === 0 ? (
        <p className="mt-8 text-zinc-600">
          No vehicles yet — add your first one to get started.
        </p>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border border-zinc-200">
          <table className="min-w-full divide-y divide-zinc-200 text-sm">
            <thead className="bg-zinc-50 text-left text-xs font-medium uppercase tracking-wide text-zinc-500">
              <tr>
                <th className="px-4 py-3">Photo</th>
                <th className="px-4 py-3">Vehicle</th>
                <th className="px-4 py-3">Price</th>
                <th className="px-4 py-3">Mileage</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100 bg-white">
              {vehicles.map((vehicle) => {
                const thumbnail = vehicle.vehicle_images[0];
                return (
                  <tr key={vehicle.id}>
                    <td className="px-4 py-3">
                      <div className="relative h-12 w-16 overflow-hidden rounded-md bg-zinc-100">
                        {thumbnail ? (
                          <Image
                            src={thumbnail.url}
                            alt=""
                            fill
                            sizes="64px"
                            className="object-cover"
                          />
                        ) : null}
                      </div>
                    </td>
                    <td className="px-4 py-3 font-medium text-zinc-900">
                      {vehicle.featured && (
                        <span title="Shown in homepage carousel" className="mr-1 text-amber-500">
                          ★
                        </span>
                      )}
                      {vehicle.make} {vehicle.model}
                      <span className="ml-1 font-normal text-zinc-500">
                        ({vehicle.year})
                      </span>
                    </td>
                    <td className="px-4 py-3 text-zinc-700">
                      {formatPrice(vehicle.price)}
                    </td>
                    <td className="px-4 py-3 text-zinc-700">
                      {formatMileage(vehicle.mileage)}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium capitalize ${STATUS_STYLES[vehicle.status]}`}
                      >
                        {vehicle.status}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-3">
                        <Link
                          href={`/admin/vehicles/${vehicle.id}/edit`}
                          className="text-zinc-600 hover:text-zinc-900"
                        >
                          Edit
                        </Link>
                        <DeleteVehicleButton
                          vehicleId={vehicle.id}
                          vehicleName={`${vehicle.make} ${vehicle.model}`}
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
