import type { Metadata } from "next";

import { VehicleForm } from "../vehicle-form";

export const metadata: Metadata = {
  title: "Add Vehicle",
};

export default function AddVehiclePage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
        Add vehicle
      </h1>
      <VehicleForm />
    </main>
  );
}
