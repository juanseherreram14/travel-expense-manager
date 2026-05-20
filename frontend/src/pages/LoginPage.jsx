import { useState } from "react";
import { Navigate } from "react-router-dom";

import Button from "../components/Button";
import Card from "../components/Card";
import Input from "../components/Input";
import { useAuth } from "../hooks/useAuth";

const initialForm = {
  name: "",
  email: "",
  password: "",
};

function LoginPage() {
  const { isAuthenticated, login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState({});
  const [loading, setLoading] = useState(false);

  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setFieldErrors({});

    const nextFieldErrors = {};
    const normalizedEmail = form.email.trim();
    const password = form.password;
    const fullName = form.name.trim();

    if (!normalizedEmail) {
      nextFieldErrors.email = "Email is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
      nextFieldErrors.email = "Enter a valid email address.";
    }

    if (!password) {
      nextFieldErrors.password = "Password is required.";
    } else if (password.length < 6) {
      nextFieldErrors.password = "Password must contain at least 6 characters.";
    }

    if (mode === "register" && !fullName) {
      nextFieldErrors.name = "Full name is required.";
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setError("Please correct the highlighted fields.");
      return;
    }

    setLoading(true);

    try {
      if (mode === "register") {
        await register({ ...form, email: normalizedEmail, name: fullName });
      } else {
        await login({ email: normalizedEmail, password });
      }
    } catch (requestError) {
      setError(
        requestError.message ||
          "We could not sign you in right now. Please verify your credentials and try again.",
      );
    } finally {
      setLoading(false);
    }
  }

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: value,
    }));
    setFieldErrors((current) => {
      if (!current[name]) {
        return current;
      }
      const nextErrors = { ...current };
      delete nextErrors[name];
      return nextErrors;
    });
    setError("");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-app-bg px-4 py-10">
      <div className="grid w-full max-w-5xl gap-6 lg:grid-cols-[320px_minmax(0,420px)]">
        <Card title="Travel Expense Manager" description="Internal workspace for report registration and invoice review.">
          <div className="space-y-4 text-[14px] text-text-secondary">
            <p>Use this application to create travel expense reports, upload invoices, and validate extracted fields before reporting totals.</p>
            <div className="rounded-[8px] border border-border bg-app-bg px-4 py-3">
              <p className="text-[13px] font-medium text-text-primary">Typical users</p>
              <p className="mt-1 text-[13px] text-text-secondary">
                Employees, finance assistants, and small business owners.
              </p>
            </div>
            <div className="rounded-[8px] border border-border bg-app-bg px-4 py-3">
              <p className="text-[13px] font-medium text-text-primary">Main tasks</p>
              <p className="mt-1 text-[13px] text-text-secondary">
                Create reports, upload invoices, review extracted data, and monitor report status.
              </p>
            </div>
          </div>
        </Card>

        <Card title={mode === "register" ? "Create account" : "Sign in"} description="Enter your details to access the application.">
          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                setMode("login");
                setError("");
                setFieldErrors({});
              }}
              className={`rounded-lg px-4 py-2 text-[14px] font-medium ${
                mode === "login" ? "bg-primary text-white" : "border border-border bg-surface text-text-primary"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setMode("register");
                setError("");
                setFieldErrors({});
              }}
              className={`rounded-lg px-4 py-2 text-[14px] font-medium ${
                mode === "register" ? "bg-primary text-white" : "border border-border bg-surface text-text-primary"
              }`}
            >
              Register
            </button>
          </div>

          <form onSubmit={handleSubmit} className="mt-8 space-y-5">
            {mode === "register" ? (
              <Input
                label="Full name"
                name="name"
                value={form.name}
                onChange={handleChange}
                required
                error={fieldErrors.name}
              />
            ) : null}
            <Input
              label="Email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              required
              error={fieldErrors.email}
            />
            <Input
              label="Password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              required
              error={fieldErrors.password}
            />
            {error ? (
              <p className="rounded-[10px] border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-error" role="alert">
                {error}
              </p>
            ) : null}
            <Button type="submit" variant="primary" fullWidth disabled={loading}>
              {loading
                ? "Please wait..."
                : mode === "register"
                  ? "Create account"
                  : "Sign in"}
            </Button>
          </form>
        </Card>
      </div>
    </div>
  );
}

export default LoginPage;
