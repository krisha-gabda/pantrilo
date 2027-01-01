import { useNavigate } from "react-router";
import type { FormEvent } from "react";
import { AuthPage } from "../components/auth-page";

export default function Signup() {
  const navigate = useNavigate();

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    navigate("/home");
  }

  return (
    <AuthPage
      title="Create your account"
      description="A more organized kitchen starts here."
      footerPrompt="Already have an account?"
      footerLink="Sign in"
      footerTo="/"
    >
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
        <button className="auth-submit" type="submit">
          Create account
        </button>
      </form>
    </AuthPage>
  );
}
