import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { getErrorMessage, getSupabaseClient } from "../lib/supabase";

export function useSupabaseSession() {
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let authStateChanged = false;
    let unsubscribe = () => {};

    async function loadSession() {
      try {
        const supabase = getSupabaseClient();
        const {
          data: { subscription },
        } = supabase.auth.onAuthStateChange((_event, nextSession) => {
          authStateChanged = true;
          if (active) {
            setSession(nextSession);
            setError(null);
            setIsLoading(false);
          }
        });
        unsubscribe = () => subscription.unsubscribe();

        const { data, error: sessionError } = await supabase.auth.getSession();
        if (!active || authStateChanged) {
          return;
        }
        if (sessionError) {
          throw sessionError;
        }

        setSession(data.session);
      } catch (sessionError) {
        if (active) {
          setError(getErrorMessage(sessionError));
        }
      } finally {
        if (active) {
          setIsLoading(false);
        }
      }
    }

    void loadSession();

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  return { session, isLoading, error };
}
