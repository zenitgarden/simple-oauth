import { useState, type FormEvent } from "react";
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";

type Mode = "login" | "register";

export default function Login() {
  const { user, loading, error, loginWithCredentials, register, loginWithGoogle, clearError } = useAuth();
  const [mode, setMode] = useState<Mode>("login");
  const [displayName, setDisplayName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (loading) {
    return (
      <div className="page">
        <div className="spinner" />
      </div>
    );
  }

  if (user) return <Navigate to="/dashboard" replace />;

  const switchMode = (m: Mode) => {
    setMode(m);
    clearError();
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (mode === "register") {
        await register(displayName, email, password);
      } else {
        await loginWithCredentials(email, password);
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page">
      <div className="card login-card">
        <h1>{mode === "login" ? "Welcome back" : "Create account"}</h1>
        <p className="subtitle">
          {mode === "login" ? "Sign in to your account" : "Get started for free"}
        </p>

        {/* Tabs */}
        <div className="tabs">
          <button
            className={`tab ${mode === "login" ? "active" : ""}`}
            onClick={() => switchMode("login")}
            type="button"
          >
            Sign In
          </button>
          <button
            className={`tab ${mode === "register" ? "active" : ""}`}
            onClick={() => switchMode("register")}
            type="button"
          >
            Register
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {mode === "register" && (
            <input
              id="input-name"
              type="text"
              className="input"
              placeholder="Full name"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              required
              autoComplete="name"
            />
          )}
          <input
            id="input-email"
            type="email"
            className="input"
            placeholder="Email address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            autoComplete="email"
          />
          <input
            id="input-password"
            type="password"
            className="input"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
            autoComplete={mode === "register" ? "new-password" : "current-password"}
          />

          {error && <p className="error-msg">{error}</p>}

          <button className="btn-primary" type="submit" disabled={submitting} id="submit-button">
            {submitting ? "Please wait..." : mode === "login" ? "Sign In" : "Create Account"}
          </button>
        </form>

        {/* Divider */}
        <div className="or-divider">
          <span>or</span>
        </div>

        {/* Google */}
        <button className="btn-google" onClick={loginWithGoogle} id="google-login-button" type="button">
          <svg width="20" height="20" viewBox="0 0 48 48" fill="none">
            <path d="M44.5 20H24v8.5h11.8C34.7 33.9 30.1 37 24 37c-7.2 0-13-5.8-13-13s5.8-13 13-13c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 4.1 29.6 2 24 2 11.8 2 2 11.8 2 24s9.8 22 22 22c11 0 21-8 21-22 0-1.3-.2-2.7-.5-4z" fill="#FFC107"/>
            <path d="M5.3 14.7l7.1 5.2C14.1 16.6 18.7 14 24 14c3.1 0 5.9 1.1 8.1 2.9l6.4-6.4C34.6 7.1 29.6 5 24 5c-7.5 0-14 4.4-17 10.7z" fill="#FF3D00"/>
            <path d="M24 44c5.2 0 10-1.8 13.7-5l-6.7-5.5c-2 1.5-4.5 2.5-7 2.5-5.9 0-10.9-4-12.7-9.5l-7.1 5.5C7.3 38.5 15 44 24 44z" fill="#4CAF50"/>
            <path d="M44.5 20H24v8.5h11.8c-.9 2.5-2.5 4.6-4.6 6l6.7 5.5C41.6 36.6 46 30.8 46 24c0-1.3-.2-2.7-.5-4z" fill="#1976D2"/>
          </svg>
          Continue with Google
        </button>
      </div>
    </div>
  );
}
