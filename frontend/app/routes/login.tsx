import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import type { FormEvent } from "react";
import { AuthPage } from "../components/auth-page";
import { useSupabaseSession } from "../hooks/use-supabase-session";
import { getErrorMessage, getSupabaseClient } from "../lib/supabase";

export default function Login() {
  const navigate = useNavigate();
  const { session, isLoading, error: sessionError } = useSupabaseSession();
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (session) {
      navigate("/home", { replace: true });
    }
  }, [navigate, session]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email")).trim();
    const password = String(formData.get("password"));

    try {
      const { data, error: authError } =
        await getSupabaseClient().auth.signInWithPassword({ email, password });

      if (authError) {
        setError(authError.message);
      } else if (data.session) {
        navigate("/home", { replace: true });
      } else {
        setError("Sign in did not return a session. Please try again.");
      }
    } catch (authError) {
      setError(getErrorMessage(authError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthPage
      title="Welcome back"
      description="Sign in to pick up where you left off."
      footerPrompt="New to Pantrilo?"
      footerLink="Create an account"
      footerTo="/signup"
    >
      {isLoading || session ? (
        <p role="status">Checking your session...</p>
      ) : (
        <>
          {(error || sessionError) && <p role="alert">{error || sessionError}</p>}
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="login-email">Email address</label>
              <input
                autoComplete="email"
                id="login-email"
                name="email"
                placeholder="you@example.com"
                required
                type="email"
              />
            </div>
            <div className="form-field">
              <label htmlFor="login-password">Password</label>
              <input
                autoComplete="current-password"
                id="login-password"
                name="password"
                placeholder="Enter your password"
                required
                type="password"
              />
            </div>
            <button className="auth-submit" disabled={isSubmitting} type="submit">
              {isSubmitting ? "Signing in..." : "Sign in"}
            </button>
          </form>
        </>
      )}
    </AuthPage>
  );
}
