import Image from "next/image";
import Link from "next/link";

import {
  bodyTypeLabel,
  formatMileage,
  formatPrice,
  fuelTypeLabel,
  gearboxLabel,
} from "@/lib/vehicle-format";
import type { VehicleWithImages } from "@/types/database";

export function VehicleCard({ vehicle }: { vehicle: VehicleWithImages }) {
  const primaryImage = vehicle.vehicle_images[0];

  return (
    <Link
      href={`/cars/${vehicle.id}`}
      className="group block overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
    >
      <div className="relative aspect-[4/3] bg-zinc-100">
        {primaryImage ? (
          <Image
            src={primaryImage.url}
            alt={`${vehicle.make} ${vehicle.model}`}
            fill
            sizes="(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-zinc-400">
            Photo coming soon
          </div>
        )}

        {vehicle.status === "reserved" && (
          <span className="absolute left-3 top-3 rounded-full bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white shadow">
            Reserved
          </span>
        )}
      </div>

      <div className="p-4">
        <h2 className="text-lg font-semibold text-navy-950">
          {vehicle.make} {vehicle.model}
        </h2>
        <p className="mt-0.5 text-sm text-zinc-500">
          {vehicle.year} · {formatMileage(vehicle.mileage)} ·{" "}
          {gearboxLabel[vehicle.gearbox]}
        </p>

        <div className="mt-4 flex items-baseline justify-between gap-2 border-t border-zinc-100 pt-3">
          <span className="text-xl font-bold text-navy-950">
            {formatPrice(vehicle.price)}
          </span>
          <span className="text-right text-xs text-zinc-500">
            {fuelTypeLabel[vehicle.fuel_type]} · {bodyTypeLabel[vehicle.body_type]}
          </span>
        </div>
      </div>
    </Link>
  );
}
