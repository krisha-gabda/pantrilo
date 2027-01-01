import type { ReactNode } from "react";
import { Link } from "react-router";

type AuthPageProps = {
  title: string;
  description: string;
  children: ReactNode;
  footerPrompt: string;
  footerLink: string;
  footerTo: string;
};

export function AuthPage({
  title,
  description,
  children,
  footerPrompt,
  footerLink,
  footerTo,
}: AuthPageProps) {
  return (
    <main className="auth-page">
      <section className="auth-panel">
        <h1>{title}</h1>
        <p className="form-description">{description}</p>
        {children}
        <p className="auth-switch">
          {footerPrompt} <Link to={footerTo}>{footerLink}</Link>
        </p>
      </section>
    </main>
  );
}
