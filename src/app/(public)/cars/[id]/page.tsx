import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";

import { Carousel } from "@/components/carousel";
import { createClient } from "@/lib/supabase/server";
import {
  bodyTypeLabel,
  formatMileage,
  formatPrice,
  fuelTypeLabel,
  gearboxLabel,
} from "@/lib/vehicle-format";
import type { VehicleWithImages } from "@/types/database";

import { ExpressInterestForm } from "./express-interest-form";

export async function generateMetadata({
  params,
}: PageProps<"/cars/[id]">): Promise<Metadata> {
  const { id } = await params;
  const supabase = await createClient();
  const { data: vehicle } = await supabase
    .from("vehicles")
    .select("make, model, year")
    .eq("id", id)
    .maybeSingle();

  if (!vehicle) return { title: "Vehicle" };

  return { title: `${vehicle.year} ${vehicle.make} ${vehicle.model}` };
}

export default async function VehicleDetailPage({
  params,
}: PageProps<"/cars/[id]">) {
  const { id } = await params;
  const supabase = await createClient();

  const { data: vehicle, error } = await supabase
    .from("vehicles")
    .select("*, vehicle_images(*)")
    .eq("id", id)
    .order("sort_order", { referencedTable: "vehicle_images", ascending: true })
    .maybeSingle();

  if (error) {
    console.error("Failed to load vehicle for /cars/[id]:", error);
  }

  if (!vehicle) {
    notFound();
  }

  const typedVehicle = vehicle as VehicleWithImages;
  const vehicleLabel = `${typedVehicle.year} ${typedVehicle.make} ${typedVehicle.model}`;

  const gallerySlides =
    typedVehicle.vehicle_images.length > 0
      ? typedVehicle.vehicle_images.map((image) => (
          <div key={image.id} className="relative aspect-[4/3] bg-zinc-100">
            <Image
              src={image.url}
              alt={vehicleLabel}
              fill
              sizes="(min-width: 1024px) 50vw, 100vw"
              className="object-cover"
              priority
            />
          </div>
        ))
      : [
          <div
            key="placeholder"
            className="flex aspect-[4/3] items-center justify-center bg-zinc-100 text-sm text-zinc-400"
          >
            Photo coming soon
          </div>,
        ];

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Link href="/cars" className="text-sm text-zinc-500 hover:text-navy-950">
        ‹ Back to all vehicles
      </Link>

      <div className="mt-4 grid grid-cols-1 gap-10 lg:grid-cols-2">
        <div>
          <div className="overflow-hidden rounded-xl border border-zinc-200">
            <Carousel items={gallerySlides} ariaLabel={`${vehicleLabel} photos`} />
          </div>
        </div>

        <div>
          <div className="flex items-start justify-between gap-4">
            <h1 className="text-2xl font-semibold tracking-tight text-navy-950 sm:text-3xl">
              {vehicleLabel}
            </h1>
            {typedVehicle.status === "reserved" && (
              <span className="rounded-full bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white">
                Reserved
              </span>
            )}
          </div>

          <p className="mt-2 text-2xl font-bold text-navy-950">
            {formatPrice(typedVehicle.price)}
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-4 border-y border-zinc-200 py-6 text-sm">
            <Spec label="Mileage" value={formatMileage(typedVehicle.mileage)} />
            <Spec label="Fuel type" value={fuelTypeLabel[typedVehicle.fuel_type]} />
            <Spec label="Gearbox" value={gearboxLabel[typedVehicle.gearbox]} />
            <Spec label="Body type" value={bodyTypeLabel[typedVehicle.body_type]} />
          </dl>

          {typedVehicle.description && (
            <p className="mt-6 whitespace-pre-line text-sm text-zinc-600">
              {typedVehicle.description}
            </p>
          )}

          <div className="mt-8">
            <ExpressInterestForm vehicleId={typedVehicle.id} vehicleLabel={vehicleLabel} />
          </div>
        </div>
      </div>
    </main>
  );
}

function Spec({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-zinc-500">{label}</dt>
      <dd className="mt-0.5 font-medium text-navy-950">{value}</dd>
    </div>
  );
}
