import type { Metadata } from "next";

import { BUSINESS } from "@/lib/business";

import { LoginForm } from "./login-form";

export const metadata: Metadata = {
  title: "Staff Login",
};

export default async function AdminLoginPage({
  searchParams,
}: PageProps<"/admin/login">) {
  const { error } = await searchParams;

  return (
    <main className="flex flex-1 items-center justify-center px-6 py-24">
      <div className="w-full max-w-sm">
        <h1 className="text-xl font-semibold text-zinc-900">Staff login</h1>
        <p className="mt-1 text-sm text-zinc-500">{BUSINESS.name} dashboard</p>

        {error === "not_authorized" && (
          <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
            That account isn&apos;t set up for staff access.
          </p>
        )}

        <LoginForm />
      </div>
    </main>
  );
}
