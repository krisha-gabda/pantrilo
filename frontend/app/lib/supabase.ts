import { createClient, type SupabaseClient } from "@supabase/supabase-js";

let supabase: SupabaseClient | undefined;

export function getSupabaseClient(): SupabaseClient {
  if (typeof window === "undefined") {
    throw new Error("Supabase Auth is only available in the browser.");
  }

  if (!supabase) {
    const url = import.meta.env.VITE_SUPABASE_URL;
    const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

    if (!url || !anonKey) {
      throw new Error(
        "Set VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY in frontend/.env, then restart the frontend.",
      );
    }

    supabase = createClient(url, anonKey);
  }

  return supabase;
}

export async function signInAsGuest() {
  const { data, error } = await getSupabaseClient().auth.signInAnonymously();

  if (error) {
    throw error;
  }
  if (!data.session) {
    throw new Error("Guest sign in did not return a session. Please try again.");
  }

  return data.session;
}

export function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "An unexpected error occurred. Please try again.";
}
