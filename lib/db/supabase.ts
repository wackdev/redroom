import { createBrowserClient } from "@supabase/ssr";
import { createClient as createSupabaseJsClient, SupabaseClient } from "@supabase/supabase-js";

export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.SUPABASE_SERVICE_ROLE_KEY;
  return Boolean(
    url &&
    !url.includes("placeholder") &&
    !url.includes("example.supabase.co") &&
    url.startsWith("http") &&
    key &&
    !key.includes("placeholder")
  );
}

function getSupabaseUrl(): string {
  return process.env.NEXT_PUBLIC_SUPABASE_URL || "https://placeholder-project.supabase.co";
}

function getSupabaseAnonKey(): string {
  return (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    "placeholder-anon-key"
  );
}

/**
 * Creates an environment-safe Supabase client (Browser vs Server).
 */
export function createClient(): SupabaseClient {
  if (typeof window === "undefined") {
    return createSupabaseJsClient(getSupabaseUrl(), getSupabaseAnonKey(), {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return createBrowserClient(getSupabaseUrl(), getSupabaseAnonKey());
}

let browserClientInstance: SupabaseClient | null = null;

/**
 * Returns a shared browser client singleton.
 */
export function getBrowserClient(): SupabaseClient {
  if (typeof window === "undefined") {
    return createClient();
  }
  if (!browserClientInstance) {
    browserClientInstance = createClient();
  }
  return browserClientInstance;
}

/**
 * Creates a server-side administrative client with service-role permissions.
 * Throws if SUPABASE_SERVICE_ROLE_KEY is missing so callers never silently downgrade to anon key.
 */
export function createAdminClient(): SupabaseClient {
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!serviceKey || serviceKey.includes("placeholder")) {
    throw new Error("SUPABASE_SERVICE_ROLE_KEY is required for server admin database operations.");
  }
  return createSupabaseJsClient(getSupabaseUrl(), serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
