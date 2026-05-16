import React, { useState } from "react";
import { api } from "../utils/api";

const COUNTRIES = [
  "India", "United States", "United Kingdom", "Canada", "Australia",
  "Germany", "France", "Singapore", "UAE", "Netherlands",
  "Brazil", "Japan", "South Korea", "Sweden", "Pakistan", "Bangladesh", "Other",
];

const inputStyle = (focused, error) => ({
  width: "100%",
  padding: "11px 14px",
  background: "rgba(255,255,255,0.05)",
  border: `1px solid ${error ? "#ef4444" : focused ? "var(--neon-purple)" : "rgba(255,255,255,0.1)"}`,
  borderRadius: "8px",
  fontSize: "14px",
  color: "#fff",
  outline: "none",
  transition: "border-color 0.2s",
  boxShadow: focused ? "0 0 0 3px rgba(179, 136, 255, 0.15)" : "none",
  backdropFilter: "blur(10px)",
});

function Field({ label, id, type = "text", placeholder, value, onChange, error, required, children }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ marginBottom: 16 }}>
      <label htmlFor={id} style={{ display: "block", fontSize: 12, fontWeight: 500, color: "rgba(255,255,255,0.7)", marginBottom: 6 }}>
        {label} {required && <span style={{ color: "var(--neon-purple)" }}>*</span>}
      </label>
      {children ?? (
        <input
          id={id} type={type} placeholder={placeholder} value={value}
          onChange={(e) => onChange?.(e.target.value)}
          onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
          style={inputStyle(focused, error)}
          autoComplete={type === "password" ? "new-password" : id}
        />
      )}
      {error && <p style={{ fontSize: 11, color: "#ef4444", marginTop: 4 }}>{error}</p>}
    </div>
  );
}

function PasswordStrength({ password }) {
  if (!password) return null;
  const checks = [password.length >= 8, /[A-Z]/.test(password), /[0-9]/.test(password), /[^A-Za-z0-9]/.test(password)];
  const score = checks.filter(Boolean).length;
  const colours = ["#ef4444", "#f97316", "#eab308", "var(--neon-purple)"];
  const labels = ["Weak", "Fair", "Good", "Strong"];
  return (
    <div style={{ marginTop: -8, marginBottom: 14 }}>
      <div style={{ display: "flex", gap: 4, marginBottom: 4 }}>
        {[0, 1, 2, 3].map((i) => (
          <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i < score ? colours[score - 1] : "rgba(255,255,255,0.1)", transition: "background 0.3s" }} />
        ))}
      </div>
      <p style={{ fontSize: 11, color: score > 0 ? colours[score - 1] : "rgba(255,255,255,0.3)" }}>
        {score > 0 ? labels[score - 1] : "Too short"}
      </p>
    </div>
  );
}

function SocialBtn({ icon, label, onClick }) {
  const [hov, setHov] = useState(false);
  return (
    <button type="button" onClick={onClick} onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)}
      style={{
        flex: 1, display: "flex", alignItems: "center", justifyContent: "center", gap: 7,
        padding: "9px 8px", borderRadius: 8,
        background: hov ? "rgba(255,255,255,0.1)" : "rgba(255,255,255,0.05)",
        border: "1px solid rgba(255,255,255,0.1)", fontSize: 13,
        color: "rgba(255,255,255,0.8)", cursor: "pointer", transition: "all 0.15s",
        backdropFilter: "blur(10px)"
      }}>
      {icon}{label}
    </button>
  );
}

const GoogleIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24">
    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" />
    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
  </svg>
);

const GitHubIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
    <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
  </svg>
);

export function RegisterPage({ onHome, onSetup, onLogin }) {
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [errors, setErrors] = useState({});

  const [form, setForm] = useState({
    firstName: "", lastName: "", country: "", phone: "",
    username: "", email: "", password: "", confirmPassword: "",
  });

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  function validateStep1() {
    const e = {};
    if (!form.firstName.trim()) e.firstName = "First name is required";
    if (!form.lastName.trim()) e.lastName = "Last name is required";
    if (!form.country) e.country = "Please select your country";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function validateStep2() {
    const e = {};
    if (!/^[a-z0-9_]{3,20}$/.test(form.username.toLowerCase()))
      e.username = "3–20 characters: letters, numbers, underscore only";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = "Enter a valid email address";
    if (form.password.length < 8)
      e.password = "Password must be at least 8 characters";
    if (form.password !== form.confirmPassword)
      e.confirmPassword = "Passwords do not match";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleSubmit() {
    if (!validateStep2()) return;
    setLoading(true);
    setApiError("");
    
    try {
      await api.registerUser({
        first_name: form.firstName,
        last_name: form.lastName,
        country: form.country,
        phone: form.phone || null,
        username: form.username,
        email: form.email,
        password: form.password
      });
      // On success, go to login page
      onLogin();
    } catch (err) {
      setApiError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  const colStyle = {
    width: 420, flexShrink: 0, padding: 48,
    background: "rgba(255,255,255,0.02)",
    borderRight: "1px solid rgba(255,255,255,0.08)",
    display: "flex", flexDirection: "column",
    height: "100vh", position: "sticky", top: 0,
    backdropFilter: "blur(20px)"
  };

  return (
    <div className="landing-page" style={{ minHeight: "100vh", display: "flex", flexDirection: "row", alignItems: "flex-start", justifyContent: "flex-start" }}>
      {/* Background Glows matching the rest of the app */}
      <div className="glow-orb orb-1"></div>
      <div className="glow-orb orb-2"></div>
      <div className="glow-orb orb-3"></div>

      {/* ── Left branding panel ── */}
      <div style={colStyle} className="hide-mobile">
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 56, cursor: "pointer" }} onClick={onHome}>
          <div style={{ width: 34, height: 34, borderRadius: 9, background: "linear-gradient(135deg, var(--neon-purple), var(--neon-blue))", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 13, color: "#0a1a12" }}>✨</div>
          <span style={{ fontWeight: 700, fontSize: 19, color: "#fff" }}>HirePrep AI</span>
        </div>

        <h2 style={{ fontSize: 30, fontWeight: 800, color: "#fff", lineHeight: 1.2, marginBottom: 14 }}>
          Your AI interview<br />
          <span style={{ background: "linear-gradient(135deg, var(--neon-purple), var(--neon-blue))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
            coach awaits.
          </span>
        </h2>
        <p style={{ fontSize: 14, color: "rgba(255,255,255,0.6)", lineHeight: 1.7, marginBottom: 36 }}>
          Create your free account and start practising with an AI
          that challenges you just like a real interviewer.
        </p>

        {[
          ["🧠", "Adaptive AI follow-up questions"],
          ["💻", "Live code editor with AI review"],
          ["📊", "Detailed performance dashboard"],
          ["🎙️", "Voice mode — speak your answers"],
        ].map(([icon, text]) => (
          <div key={text} style={{ display: "flex", alignItems: "center", gap: 12, padding: "10px 0", borderBottom: "1px solid rgba(255,255,255,0.05)" }}>
            <span style={{ fontSize: 18 }}>{icon}</span>
            <span style={{ fontSize: 13, color: "rgba(255,255,255,0.6)" }}>{text}</span>
          </div>
        ))}

        <p style={{ marginTop: "auto", fontSize: 12, color: "rgba(255,255,255,0.4)" }}>
          Free plan · 3 interviews/month · No credit card
        </p>
      </div>

      {/* ── Right form panel ── */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: "48px 24px", overflowY: "auto", height: "100vh", zIndex: 10 }}>
        <div style={{ width: "100%", maxWidth: 460, background: "rgba(30,30,40,0.4)", backdropFilter: "blur(20px)", padding: "40px", borderRadius: "16px", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 8px 32px rgba(0,0,0,0.3)" }}>

          {/* Step indicator */}
          <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", marginBottom: 4 }}>Step {step} of 2</p>
          <h1 style={{ fontSize: 24, fontWeight: 700, color: "#fff", marginBottom: 4 }}>
            {step === 1 ? "Personal information" : "Account setup"}
          </h1>
          <p style={{ fontSize: 14, color: "rgba(255,255,255,0.5)", marginBottom: 20 }}>
            {step === 1 ? "Tell us a bit about yourself." : "Choose your username and password."}
          </p>

          {/* Progress bar */}
          <div style={{ height: 3, background: "rgba(255,255,255,0.08)", borderRadius: 2, marginBottom: 28, overflow: "hidden" }}>
            <div style={{ height: "100%", borderRadius: 2, background: "linear-gradient(90deg, var(--neon-purple), var(--neon-blue))", width: step === 1 ? "50%" : "100%", transition: "width 0.4s ease" }} />
          </div>

          {/* ── STEP 1 ── */}
          {step === 1 && (
            <>
              {/* Social buttons */}
              <div style={{ display: "flex", gap: 8, marginBottom: 18 }}>
                <SocialBtn icon={<GoogleIcon />} label="Google" onClick={() => window.location.href = "http://localhost:8000/auth/google/login"} />
                <SocialBtn icon={<GitHubIcon />} label="GitHub" onClick={() => window.location.href = "http://localhost:8000/auth/github/login"} />
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 22 }}>
                <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.1)" }} />
                <span style={{ fontSize: 12, color: "rgba(255,255,255,0.4)" }}>or register with email</span>
                <div style={{ flex: 1, height: 1, background: "rgba(255,255,255,0.1)" }} />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <Field label="First name" id="firstName" placeholder="Alex"
                  value={form.firstName} onChange={set("firstName")} error={errors.firstName} required />
                <Field label="Last name" id="lastName" placeholder="Kumar"
                  value={form.lastName} onChange={set("lastName")} error={errors.lastName} required />
              </div>

              <Field label="Country" id="country" error={errors.country} required>
                <select
                  id="country" value={form.country} onChange={(e) => { set("country")(e.target.value); }}
                  style={{
                    width: "100%", padding: "11px 14px", background: "rgba(255,255,255,0.05)",
                    border: `1px solid ${errors.country ? "#ef4444" : "rgba(255,255,255,0.1)"}`,
                    borderRadius: 8, fontSize: 14, color: form.country ? "#fff" : "rgba(255,255,255,0.4)",
                    outline: "none", appearance: "none", backdropFilter: "blur(10px)",
                    backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='rgba(255,255,255,0.6)' stroke-width='2'%3E%3Cpolyline points='6 9 12 15 18 9'%3E%3C/polyline%3E%3C/svg%3E")`, backgroundRepeat: "no-repeat", backgroundPosition: "right 12px center"
                  }}
                >
                  <option value="" style={{ color: "#000" }}>Select your country</option>
                  {COUNTRIES.map((c) => <option key={c} value={c} style={{ color: "#000" }}>{c}</option>)}
                </select>
              </Field>
              {errors.country && <p style={{ fontSize: 11, color: "#ef4444", marginTop: -8, marginBottom: 14 }}>{errors.country}</p>}

              <Field label="Phone number" id="phone" type="tel" placeholder="+91 98765 43210"
                value={form.phone} onChange={set("phone")} />

              <button type="button" onClick={() => validateStep1() && setStep(2)}
                style={{ width: "100%", padding: "13px", background: "linear-gradient(135deg, var(--neon-purple), var(--neon-blue))", border: "none", borderRadius: 10, color: "#fff", fontWeight: 700, fontSize: 15, cursor: "pointer", marginTop: 4, transition: "transform 0.2s" }}
                onMouseEnter={(e) => e.target.style.transform = "scale(1.02)"}
                onMouseLeave={(e) => e.target.style.transform = "scale(1)"}
              >
                Continue →
              </button>
            </>
          )}

          {/* ── STEP 2 ── */}
          {step === 2 && (
            <>
              <Field label="Username" id="username" placeholder="alex_kumar99"
                value={form.username} onChange={(v) => set("username")(v.toLowerCase())}
                error={errors.username} required />

              <Field label="Email address" id="email" type="email" placeholder="alex@example.com"
                value={form.email} onChange={set("email")} error={errors.email} required />

              <Field label="Password" id="password" type="password" placeholder="Min 8 characters"
                value={form.password} onChange={set("password")} error={errors.password} required />
              <PasswordStrength password={form.password} />

              <Field label="Confirm password" id="confirmPassword" type="password" placeholder="Repeat your password"
                value={form.confirmPassword} onChange={set("confirmPassword")} error={errors.confirmPassword} required />

              <p style={{ fontSize: 12, color: "rgba(255,255,255,0.4)", lineHeight: 1.6, marginBottom: 18 }}>
                By creating an account you agree to our{" "}
                <span style={{ color: "var(--neon-purple)" }}>Terms of Service</span> and{" "}
                <span style={{ color: "var(--neon-purple)" }}>Privacy Policy</span>.
              </p>

              {apiError && (
                <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#fca5a5", marginBottom: 16 }}>
                  {apiError}
                </div>
              )}

              <div style={{ display: "flex", gap: 10 }}>
                <button type="button" onClick={() => { setStep(1); setErrors({}); }}
                  style={{ flex: 1, padding: "13px", background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)", borderRadius: 10, color: "rgba(255,255,255,0.8)", fontSize: 14, cursor: "pointer", transition: "all 0.2s" }}
                  onMouseEnter={(e) => e.target.style.background = "rgba(255,255,255,0.1)"}
                  onMouseLeave={(e) => e.target.style.background = "rgba(255,255,255,0.05)"}
                >
                  ← Back
                </button>
                <button type="button" onClick={handleSubmit} disabled={loading}
                  style={{ flex: 2, padding: "13px", background: loading ? "rgba(179,136,255,0.4)" : "linear-gradient(135deg, var(--neon-purple), var(--neon-blue))", border: "none", borderRadius: 10, color: "#fff", fontWeight: 700, fontSize: 15, cursor: loading ? "not-allowed" : "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 8, transition: "transform 0.2s" }}
                  onMouseEnter={(e) => !loading && (e.target.style.transform = "scale(1.02)")}
                  onMouseLeave={(e) => !loading && (e.target.style.transform = "scale(1)")}
                >
                  {loading ? (
                    <><div style={{ width: 16, height: 16, borderRadius: "50%", border: "2px solid rgba(255,255,255,0.3)", borderTopColor: "#fff", animation: "spin 0.8s linear infinite" }} />Creating...</>
                  ) : "Create my account ✓"}
                </button>
              </div>
            </>
          )}

          <p style={{ textAlign: "center", marginTop: 24, fontSize: 14, color: "rgba(255,255,255,0.5)" }}>
            Already have an account?{" "}
            <span style={{ color: "var(--neon-purple)", textDecoration: "none", fontWeight: 500, cursor: "pointer" }} onClick={onLogin}>Sign in</span>
          </p>
        </div>
      </div>
    </div>
  );
}
