import { useNavigate } from "react-router";
import type { FormEvent } from "react";
import { AuthPage } from "../components/auth-page";

export default function Login() {
  const navigate = useNavigate();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate("/home");
  }

  return (
    <AuthPage
      title="Welcome back"
      description="Sign in to pick up where you left off."
      footerPrompt="New to Pantrilo?"
      footerLink="Create an account"
      footerTo="/signup"
    >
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
        <button className="auth-submit" type="submit">
          Sign in
        </button>
      </form>
    </AuthPage>
  );
}
