import { z } from "zod";

/**
 * Public environment — safe to read in the browser.
 *
 * Each variable is referenced statically (`process.env.NEXT_PUBLIC_X`) so Next
 * can inline it at build time. Reading them dynamically would leave them
 * undefined in client bundles.
 */
const publicEnvSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  /** Canonical site origin, used for absolute URLs in emails and metadata. */
  NEXT_PUBLIC_SITE_URL: z.url().default("http://localhost:3000"),
});

const parsed = publicEnvSchema.safeParse({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
});

if (!parsed.success) {
  throw new Error(
    `Invalid public environment variables — check .env.local against .env.example:\n${z.prettifyError(
      parsed.error,
    )}`,
  );
}

export const env = parsed.data;
