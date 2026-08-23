import "server-only";

import { Resend } from "resend";

import { serverEnv } from "@/lib/env.server";

let client: Resend | undefined;

function resend(): Resend {
  client ??= new Resend(serverEnv().RESEND_API_KEY);
  return client;
}

/**
 * Notifies staff of a new "Express Interest" enquiry. Fire-and-log: a failed
 * notification email shouldn't fail the enquiry submission itself — the
 * enquiry is already safely in the database either way, so staff can also
 * find it from /admin/enquiries even if this email never arrives.
 */
export async function sendExpressInterestNotification(params: {
  name: string;
  email: string;
  phone: string | null;
  message: string;
}) {
  const env = serverEnv();

  const { error } = await resend().emails.send({
    from: env.RESEND_FROM_EMAIL,
    to: env.ENQUIRY_NOTIFICATION_EMAIL,
    replyTo: params.email,
    subject: "New Express Interest enquiry",
    text: [
      params.message,
      "",
      `Name: ${params.name}`,
      `Email: ${params.email}`,
      params.phone ? `Phone: ${params.phone}` : null,
    ]
      .filter((line): line is string => line !== null)
      .join("\n"),
  });

  if (error) {
    console.error("sendExpressInterestNotification: Resend error", error);
  }
}
