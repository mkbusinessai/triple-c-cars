"use server";

import { z } from "zod";

import { sendExpressInterestNotification } from "@/lib/email";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";

const expressInterestSchema = z.object({
  name: z.string().trim().min(1),
  email: z.email(),
  phone: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ? value : null)),
});

export type ExpressInterestState = { status: "error"; error: string } | { status: "success" } | undefined;

export async function submitExpressInterest(
  vehicleId: string,
  vehicleLabel: string,
  _prevState: ExpressInterestState,
  formData: FormData,
): Promise<ExpressInterestState> {
  const parsed = expressInterestSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
  });

  if (!parsed.success) {
    return { status: "error", error: "Check your details and try again." };
  }

  // The public can only INSERT into enquiries, not read them back — by
  // design, see the RLS policies. So this duplicate-submission guard uses
  // the admin client for its read; the actual write below still goes
  // through the regular RLS-constrained client.
  const oneMinuteAgo = new Date(Date.now() - 60_000).toISOString();
  const { count: recentCount } = await createAdminClient()
    .from("enquiries")
    .select("*", { count: "exact", head: true })
    .eq("email", parsed.data.email)
    .gt("created_at", oneMinuteAgo);

  if ((recentCount ?? 0) > 0) {
    return {
      status: "error",
      error: "You've already sent an enquiry — please wait a moment before trying again.",
    };
  }

  const message = `${parsed.data.name} wants to see ${vehicleLabel}`;

  const supabase = await createClient();
  const { error } = await supabase.from("enquiries").insert({
    vehicle_id: vehicleId,
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    message,
  });

  if (error) {
    console.error("submitExpressInterest: insert failed", error);
    return { status: "error", error: "Something went wrong — please try again." };
  }

  await sendExpressInterestNotification({
    name: parsed.data.name,
    email: parsed.data.email,
    phone: parsed.data.phone,
    message,
  });

  return { status: "success" };
}
