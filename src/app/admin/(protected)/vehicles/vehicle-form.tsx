"use client";

import { useActionState, useState } from "react";

import { bodyTypeLabel, fuelTypeLabel, gearboxLabel } from "@/lib/vehicle-format";
import type { VehicleWithImages } from "@/types/database";

import { createVehicle, updateVehicle, type VehicleFormState } from "./actions";
import { PhotoUploader } from "./photo-uploader";

const fuelTypeOptions = Object.entries(fuelTypeLabel);
const gearboxOptions = Object.entries(gearboxLabel);
const bodyTypeOptions = Object.entries(bodyTypeLabel);
const statusOptions: [string, string][] = [
  ["available", "Available"],
  ["reserved", "Reserved"],
  ["sold", "Sold"],
];

const initialState: VehicleFormState = undefined;

const inputClass =
  "mt-1 w-full rounded-lg border border-zinc-300 px-3 py-2 text-sm focus:border-zinc-500 focus:outline-none focus:ring-1 focus:ring-zinc-500";
const labelClass = "block text-sm font-medium text-zinc-700";

export function VehicleForm({ vehicle }: { vehicle?: VehicleWithImages }) {
  const action = vehicle ? updateVehicle.bind(null, vehicle.id) : createVehicle;
  const [state, formAction, pending] = useActionState(action, initialState);
  // Photos upload before the vehicle row exists (add) or alongside edits, so
  // they need a storage folder up front — the real id once it exists, or a
  // throwaway one otherwise. Deletion never depends on this naming, it always
  // resolves paths from the stored URL — see storagePathFromPublicUrl.
  const [uploadFolder] = useState(() => vehicle?.id ?? crypto.randomUUID());

  return (
    <form action={formAction} className="mt-8 space-y-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="make" className={labelClass}>
            Make
          </label>
          <input
            id="make"
            name="make"
            type="text"
            required
            defaultValue={vehicle?.make}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="model" className={labelClass}>
            Model
          </label>
          <input
            id="model"
            name="model"
            type="text"
            required
            defaultValue={vehicle?.model}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="year" className={labelClass}>
            Year
          </label>
          <input
            id="year"
            name="year"
            type="number"
            required
            min={1900}
            max={2100}
            defaultValue={vehicle?.year}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="pricePounds" className={labelClass}>
            Price (£)
          </label>
          <input
            id="pricePounds"
            name="pricePounds"
            type="number"
            required
            min={0}
            step={1}
            defaultValue={vehicle ? Math.round(vehicle.price / 100) : undefined}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="mileage" className={labelClass}>
            Mileage
          </label>
          <input
            id="mileage"
            name="mileage"
            type="number"
            required
            min={0}
            defaultValue={vehicle?.mileage}
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="status" className={labelClass}>
            Status
          </label>
          <select
            id="status"
            name="status"
            defaultValue={vehicle?.status ?? "available"}
            className={inputClass}
          >
            {statusOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="fuelType" className={labelClass}>
            Fuel type
          </label>
          <select
            id="fuelType"
            name="fuelType"
            defaultValue={vehicle?.fuel_type ?? "petrol"}
            className={inputClass}
          >
            {fuelTypeOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="gearbox" className={labelClass}>
            Gearbox
          </label>
          <select
            id="gearbox"
            name="gearbox"
            defaultValue={vehicle?.gearbox ?? "manual"}
            className={inputClass}
          >
            {gearboxOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="bodyType" className={labelClass}>
            Body type
          </label>
          <select
            id="bodyType"
            name="bodyType"
            defaultValue={vehicle?.body_type ?? "hatchback"}
            className={inputClass}
          >
            {bodyTypeOptions.map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <input
          id="featured"
          name="featured"
          type="checkbox"
          defaultChecked={vehicle?.featured ?? false}
          className="h-4 w-4 rounded border-zinc-300 text-zinc-900 focus:ring-zinc-500"
        />
        <label htmlFor="featured" className="text-sm font-medium text-zinc-700">
          Show in homepage carousel
        </label>
      </div>

      <div>
        <label htmlFor="description" className={labelClass}>
          Description
        </label>
        <textarea
          id="description"
          name="description"
          rows={4}
          defaultValue={vehicle?.description ?? ""}
          className={inputClass}
        />
      </div>

      <div>
        <span className={labelClass}>Photos</span>
        <PhotoUploader
          folder={uploadFolder}
          inputName="newImages"
          existingImages={
            vehicle?.vehicle_images.map((image) => ({
              id: image.id,
              url: image.url,
            })) ?? []
          }
        />
      </div>

      {state?.error && (
        <p role="alert" className="text-sm text-red-600">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={pending}
        className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-60"
      >
        {pending ? "Saving…" : vehicle ? "Save changes" : "Add vehicle"}
      </button>
    </form>
  );
}
