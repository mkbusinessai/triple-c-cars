import type { Metadata } from "next";
import Link from "next/link";

import { requireAdmin } from "@/lib/supabase/server";

import { OnSiteToggle } from "./on-site-toggle";

export const metadata: Metadata = {
  title: "Dashboard",
};

export default async function AdminDashboardPage() {
  const { supabase, admin } = await requireAdmin();

  const now = new Date().toISOString();

  const [
    availableVehicles,
    reservedVehicles,
    soldVehicles,
    enquiries,
    upcomingBookings,
    onSiteStaff,
  ] = await Promise.all([
    supabase
      .from("vehicles")
      .select("*", { count: "exact", head: true })
      .eq("status", "available"),
    supabase
      .from("vehicles")
      .select("*", { count: "exact", head: true })
      .eq("status", "reserved"),
    supabase
      .from("vehicles")
      .select("*", { count: "exact", head: true })
      .eq("status", "sold"),
    supabase.from("enquiries").select("*", { count: "exact", head: true }),
    supabase
      .from("viewing_bookings")
      .select("*", { count: "exact", head: true })
      .in("status", ["pending", "confirmed"])
      .gt("start_time", now),
    supabase
      .from("admin_users")
      .select("*")
      .eq("is_on_site", true)
      .order("full_name"),
  ]);

  const results = [
    availableVehicles,
    reservedVehicles,
    soldVehicles,
    enquiries,
    upcomingBookings,
    onSiteStaff,
  ];
  const queryError = results.find((result) => result.error)?.error;
  if (queryError) {
    console.error("Dashboard stats query failed:", queryError);
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            Staff dashboard
          </h1>
          <p className="mt-1 text-sm text-zinc-500">
            Signed in as {admin.full_name || admin.email}
          </p>
        </div>
        <Link
          href="/admin/vehicles/add"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Add vehicle
        </Link>
      </div>

      <div className="mt-6">
        <OnSiteToggle initialValue={admin.is_on_site} />
      </div>

      {queryError && (
        <p className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          Some dashboard data couldn&apos;t be loaded — figures below may be
          incomplete.
        </p>
      )}

      <section className="mt-10">
        <h2 className="text-sm font-medium text-zinc-500">
          Who&apos;s in today
        </h2>
        {onSiteStaff.data && onSiteStaff.data.length > 0 ? (
          <ul className="mt-2 flex flex-wrap gap-2">
            {onSiteStaff.data.map((staff) => (
              <li
                key={staff.id}
                className="rounded-full bg-emerald-100 px-3 py-1 text-sm text-emerald-800"
              >
                {staff.full_name || staff.email}
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-zinc-500">
            No one has marked themselves in yet.
          </p>
        )}
      </section>

      <section className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-3">
        <StatCard label="Available" value={availableVehicles.count ?? 0} />
        <StatCard label="Reserved" value={reservedVehicles.count ?? 0} />
        <StatCard label="Sold" value={soldVehicles.count ?? 0} />
        <StatCard label="Enquiries" value={enquiries.count ?? 0} />
        <StatCard
          label="Upcoming viewings"
          value={upcomingBookings.count ?? 0}
        />
      </section>
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-zinc-200 bg-white p-4">
      <p className="text-2xl font-semibold text-zinc-900">{value}</p>
      <p className="mt-1 text-sm text-zinc-500">{label}</p>
    </div>
  );
}
