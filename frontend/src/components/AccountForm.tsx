import type { SubmitEvent } from "react";
import { useState } from "react";
import { Link, Navigate, useLocation } from "react-router";
import { logIn, signUp } from "../api/auth";
import { errorMessages } from "../api/client";
import { useAuth } from "./Auth";
import Page from "./Page";

const MIN_PASSWORD_LENGTH = 12;

/** The login page, and the sign-up page when `isNew` is set. */
function AccountForm({ isNew = false }: { isNew?: boolean }) {
  const { user, setUser } = useAuth();
  const location = useLocation();
  const [errors, setErrors] = useState<string[]>([]);
  const [sending, setSending] = useState(false);

  // Set only by RequireLogin, so it is always a path inside the app.
  const from = (location.state as { from?: string } | null)?.from ?? "/";
  if (user) return <Navigate to={from} replace />;

  const handleSubmit = async (event: SubmitEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (name: string) => String(data.get(name) ?? "");
    const credentials = { email_address: text("email_address"), password: text("password") };

    const problems: string[] = [];
    if (isNew && !text("name").trim()) problems.push("Name is required.");
    if (!credentials.email_address.trim()) problems.push("Email address is required.");
    if (!credentials.password) problems.push("Password is required.");
    else if (isNew && credentials.password.length < MIN_PASSWORD_LENGTH) {
      problems.push(`The password must have at least ${MIN_PASSWORD_LENGTH} characters.`);
    }
    setErrors(problems);
    if (problems.length > 0) return;

    setSending(true);
    try {
      setUser(await (isNew ? signUp({ name: text("name"), ...credentials }) : logIn(credentials)));
    } catch (error) {
      setErrors(errorMessages(error));
      setSending(false);
    }
  };

  return (
    <Page title={isNew ? "Create an account" : "Log in"} kicker={isNew ? "Welcome" : "Welcome back"} size="small">
      <form className="panel form" onSubmit={(event) => void handleSubmit(event)} noValidate>
        {isNew && (
          <div className="field">
            <label htmlFor="name">Name</label>
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              maxLength={50}
              required
              aria-describedby="name-hint"
            />
            <small id="name-hint">Shown on your posts.</small>
          </div>
        )}
        <div className="field">
          <label htmlFor="email_address">Email address</label>
          <input
            id="email_address"
            name="email_address"
            type="email"
            autoComplete="username"
            maxLength={254}
            required
          />
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete={isNew ? "new-password" : "current-password"}
            required
            aria-describedby={isNew ? "password-hint" : undefined}
          />
          {isNew && <small id="password-hint">At least {MIN_PASSWORD_LENGTH} characters.</small>}
        </div>
        {errors.length > 0 && (
          <ul className="errors" role="alert">
            {errors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        )}
        <div className="form-acts">
          <button type="submit" className="btn grad" disabled={sending}>
            {isNew ? "Sign up" : "Log in"}
          </button>
        </div>
        <p className="form-switch">
          {isNew ? "Already have an account? " : "No account yet? "}
          <Link to={isNew ? "/login" : "/signup"} state={location.state}>
            {isNew ? "Log in" : "Sign up"}
          </Link>
        </p>
      </form>
    </Page>
  );
}

export default AccountForm;
