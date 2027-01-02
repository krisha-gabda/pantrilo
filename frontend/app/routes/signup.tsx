import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import type { FormEvent } from "react";
import { AuthPage } from "../components/auth-page";
import { useSupabaseSession } from "../hooks/use-supabase-session";
import { getErrorMessage, getSupabaseClient } from "../lib/supabase";

export default function Signup() {
  const navigate = useNavigate();
  const { session, isLoading, error: sessionError } = useSupabaseSession();
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (session) {
      navigate("/home", { replace: true });
    }
  }, [navigate, session]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setIsSubmitting(true);

    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name")).trim();
    const email = String(formData.get("email")).trim();
    const password = String(formData.get("password"));

    try {
      const { data, error: authError } = await getSupabaseClient().auth.signUp({
        email,
        password,
        options: { data: { full_name: name } },
      });

      if (authError) {
        setError(authError.message);
      } else if (!data.user) {
        setError("Sign up did not return a user. Please try again.");
      } else if (data.session) {
        navigate("/home", { replace: true });
      } else {
        setNotice(
          "Check your email for a confirmation link before signing in.",
        );
      }
    } catch (authError) {
      setError(getErrorMessage(authError));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <AuthPage
      title="Create your account"
      description="A more organized kitchen starts here."
      footerPrompt="Already have an account?"
      footerLink="Sign in"
      footerTo="/"
    >
      {isLoading || session ? (
        <p role="status">Checking your session...</p>
      ) : (
        <>
          {(error || sessionError) && <p role="alert">{error || sessionError}</p>}
          {notice && <p role="status">{notice}</p>}
          <form className="auth-form" onSubmit={handleSubmit}>
            <div className="form-field">
              <label htmlFor="signup-name">Your name</label>
              <input
                autoComplete="name"
                id="signup-name"
                name="name"
                placeholder="How should we call you?"
                required
                type="text"
              />
            </div>
            <div className="form-field">
              <label htmlFor="signup-email">Email address</label>
              <input
                autoComplete="email"
                id="signup-email"
                name="email"
                placeholder="you@example.com"
                required
                type="email"
              />
            </div>
            <div className="form-field">
              <label htmlFor="signup-password">Password</label>
              <input
                autoComplete="new-password"
                id="signup-password"
                minLength={8}
                name="password"
                placeholder="At least 8 characters"
                required
                type="password"
              />
            </div>
            <button
              className="auth-submit"
              disabled={isSubmitting}
              type="submit"
            >
              {isSubmitting ? "Creating account..." : "Create account"}
            </button>
          </form>
        </>
      )}
    </AuthPage>
  );
}
