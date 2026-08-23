import type { Metadata } from "next";

import { requireAdmin } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Enquiries",
};

export default async function AdminEnquiriesPage() {
  const { supabase } = await requireAdmin();

  const { data, error } = await supabase
    .from("enquiries")
    .select("*, vehicles(make, model, year)")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to load enquiries for /admin/enquiries:", error);
  }

  const enquiries = data ?? [];

  return (
    <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
        Enquiries
      </h1>
      <p className="mt-2 text-sm text-zinc-500">
        Express Interest submissions from the site, newest first.
      </p>

      {error ? (
        <p className="mt-8 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Couldn&apos;t load enquiries right now. Please try again shortly.
        </p>
      ) : enquiries.length === 0 ? (
        <p className="mt-8 text-zinc-600">No enquiries yet.</p>
      ) : (
        <div className="mt-8 space-y-4">
          {enquiries.map((enquiry) => (
            <div
              key={enquiry.id}
              className="rounded-xl border border-zinc-200 bg-white p-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p className="font-medium text-zinc-900">{enquiry.name}</p>
                <p className="text-xs text-zinc-500">
                  {new Date(enquiry.created_at).toLocaleString("en-GB", {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </p>
              </div>

              {enquiry.vehicles && (
                <p className="mt-1 text-sm text-zinc-600">
                  {enquiry.vehicles.year} {enquiry.vehicles.make}{" "}
                  {enquiry.vehicles.model}
                </p>
              )}

              <p className="mt-2 text-sm text-zinc-700">{enquiry.message}</p>

              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm">
                <a
                  href={`mailto:${enquiry.email}`}
                  className="text-zinc-600 hover:text-zinc-900"
                >
                  {enquiry.email}
                </a>
                {enquiry.phone && (
                  <a
                    href={`tel:${enquiry.phone}`}
                    className="text-zinc-600 hover:text-zinc-900"
                  >
                    {enquiry.phone}
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
