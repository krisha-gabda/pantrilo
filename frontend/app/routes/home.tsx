import { useEffect } from "react";
import { useNavigate } from "react-router";
import { useSupabaseSession } from "../hooks/use-supabase-session";

export default function Home() {
  const navigate = useNavigate();
  const { session, isLoading, error } = useSupabaseSession();

  useEffect(() => {
    if (!isLoading && !session && !error) {
      navigate("/", { replace: true });
    }
  }, [error, isLoading, navigate, session]);

  if (error) {
    return <main role="alert">Could not verify your session: {error}</main>;
  }

  if (isLoading || !session) {
    return null;
  }

  return <main />;
}
