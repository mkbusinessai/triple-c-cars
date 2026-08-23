import "server-only";

import { z } from "zod";

/**
 * Server-only environment — secrets that must never reach the browser.
 *
 * The `server-only` import makes importing this from a Client Component a
 * build error rather than a leak.
 *
 * Validation is lazy: `serverEnv()` parses on first use so that a missing
 * Resend or OpenAI key doesn't break unrelated routes at build time.
 */
const serverEnvSchema = z.object({
  /** Full-access key. Bypasses RLS — only ever use it in trusted server code. */
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),

  /** Enquiry and viewing-booking notification emails. */
  RESEND_API_KEY: z.string().min(1),
  RESEND_FROM_EMAIL: z.email(),
  /** Where staff notifications are delivered. */
  ENQUIRY_NOTIFICATION_EMAIL: z.email(),

  /** AI concierge: conversation layer only, never stock or booking truth. */
  ASSISTANT_PROVIDER: z.enum(["openai", "none"]).default("none"),
  OPENAI_API_KEY: z.string().min(1).optional(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | undefined;

export function serverEnv(): ServerEnv {
  if (cached) return cached;

  const parsed = serverEnvSchema.safeParse({
    SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY,
    RESEND_API_KEY: process.env.RESEND_API_KEY,
    RESEND_FROM_EMAIL: process.env.RESEND_FROM_EMAIL,
    ENQUIRY_NOTIFICATION_EMAIL: process.env.ENQUIRY_NOTIFICATION_EMAIL,
    ASSISTANT_PROVIDER: process.env.ASSISTANT_PROVIDER,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  });

  if (!parsed.success) {
    throw new Error(
      `Invalid server environment variables — check .env.local against .env.example:\n${z.prettifyError(
        parsed.error,
      )}`,
    );
  }

  if (parsed.data.ASSISTANT_PROVIDER === "openai" && !parsed.data.OPENAI_API_KEY) {
    throw new Error(
      "ASSISTANT_PROVIDER is 'openai' but OPENAI_API_KEY is not set.",
    );
  }

  cached = parsed.data;
  return cached;
}
