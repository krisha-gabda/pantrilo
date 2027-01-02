import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import type { FormEvent } from "react";
import { AuthPage } from "../components/auth-page";
import { useSupabaseSession } from "../hooks/use-supabase-session";
import {
  getErrorMessage,
  getSupabaseClient,
  signInAsGuest,
} from "../lib/supabase";

export default function Login() {
  const navigate = useNavigate();
  const { session, isLoading, error: sessionError } = useSupabaseSession();
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState<"credentials" | "guest" | null>(
    null,
  );

  useEffect(() => {
    if (session) {
      navigate("/home", { replace: true });
    }
  }, [navigate, session]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setSubmitting("credentials");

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
      setSubmitting(null);
    }
  }

  async function handleGuestSignIn() {
    setError(null);
    setSubmitting("guest");

    try {
      await signInAsGuest();
      navigate("/home", { replace: true });
    } catch (authError) {
      setError(getErrorMessage(authError));
    } finally {
      setSubmitting(null);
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
            <button
          className="auth-submit"
          disabled={submitting !== null}
          type="submit"
            >
          {submitting === "credentials" ? "Signing in..." : "Sign in"}
            </button>
          </form>
          <div className="auth-guest-action">
            <span>or</span>
            <button
          className="auth-guest"
          disabled={submitting !== null}
          onClick={handleGuestSignIn}
          type="button"
            >
          {submitting === "guest" ? "Signing in as guest..." : "Continue as guest"}
            </button>
          </div>
        </>
      )}
    </AuthPage>
  );
}
