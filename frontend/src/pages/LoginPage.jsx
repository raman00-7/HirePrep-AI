import React, { useState } from "react";
import { api } from "../utils/api";

const inputStyle = (focused, error) => ({
  width: "100%",
  padding: "13px 16px",
  background: "rgba(255,255,255,0.05)",
  border: `1px solid ${error ? "#ef4444" : focused ? "var(--neon-purple)" : "rgba(255,255,255,0.1)"}`,
  borderRadius: "10px",
  fontSize: "15px",
  color: "#fff",
  outline: "none",
  transition: "border-color 0.2s, box-shadow 0.2s",
  boxShadow: focused ? "0 0 0 3px rgba(179, 136, 255, 0.15)" : "none",
  backdropFilter: "blur(10px)",
});

function Field({ label, id, type = "text", placeholder, value, onChange, error, required }) {
  const [focused, setFocused] = useState(false);
  return (
    <div style={{ marginBottom: 20 }}>
      <label htmlFor={id} style={{ display: "block", fontSize: 13, fontWeight: 500, color: "rgba(255,255,255,0.7)", marginBottom: 8 }}>
        {label} {required && <span style={{ color: "var(--neon-purple)" }}>*</span>}
      </label>
      <input
        id={id} type={type} placeholder={placeholder} value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)} onBlur={() => setFocused(false)}
        style={inputStyle(focused, error)}
      />
      {error && <p style={{ fontSize: 12, color: "#ef4444", marginTop: 6 }}>{error}</p>}
    </div>
  );
}

export function LoginPage({ onHome, onSetup, onRegister }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState("");
  const [errors, setErrors] = useState({});

  function validate() {
    const e = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) e.email = "Enter a valid email address";
    if (!password) e.password = "Password is required";
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  async function handleLogin() {
    if (!validate()) return;
    setLoading(true);
    setApiError("");

    try {
      const data = await api.loginUser(email, password);
      // Save token to localStorage to stay logged in
      localStorage.setItem("token", data.access_token);
      localStorage.setItem("user", JSON.stringify(data.user));
      
      // Navigate to setup (interview config)
      onSetup();
    } catch (err) {
      setApiError(err.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="landing-page" style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
      {/* Background Glows */}
      <div className="glow-orb orb-1"></div>
      <div className="glow-orb orb-2"></div>
      <div className="glow-orb orb-3"></div>

      <div style={{ width: "100%", maxWidth: 420, padding: 24, zIndex: 10 }}>
        
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 32, cursor: "pointer" }} onClick={onHome}>
          <div style={{ width: 40, height: 40, borderRadius: 10, background: "linear-gradient(135deg, var(--neon-purple), var(--neon-blue))", display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 800, fontSize: 16, color: "#0a1a12" }}>✨</div>
          <span style={{ fontWeight: 700, fontSize: 24, color: "#fff" }}>HirePrep AI</span>
        </div>

        <div style={{ background: "rgba(30,30,40,0.6)", backdropFilter: "blur(24px)", padding: "40px", borderRadius: "20px", border: "1px solid rgba(255,255,255,0.1)", boxShadow: "0 16px 40px rgba(0,0,0,0.4)" }}>
          
          <h1 style={{ fontSize: 28, fontWeight: 700, color: "#fff", marginBottom: 8, textAlign: "center" }}>Welcome back</h1>
          <p style={{ fontSize: 15, color: "rgba(255,255,255,0.5)", marginBottom: 32, textAlign: "center" }}>Log in to your account to continue</p>

          <Field label="Email address" id="email" type="email" placeholder="alex@example.com" value={email} onChange={setEmail} error={errors.email} required />
          
          <div style={{ position: "relative" }}>
            <Field label="Password" id="password" type="password" placeholder="••••••••" value={password} onChange={setPassword} error={errors.password} required />
            <span style={{ position: "absolute", right: 0, top: 0, fontSize: 12, color: "var(--neon-purple)", cursor: "pointer", fontWeight: 500 }}>Forgot password?</span>
          </div>

          {apiError && (
            <div style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.3)", borderRadius: 10, padding: "12px 16px", fontSize: 14, color: "#fca5a5", marginBottom: 20, textAlign: "center" }}>
              {apiError}
            </div>
          )}

          <button type="button" onClick={handleLogin} disabled={loading}
            style={{ width: "100%", padding: "14px", background: loading ? "rgba(179,136,255,0.4)" : "linear-gradient(135deg, var(--neon-purple), var(--neon-blue))", border: "none", borderRadius: 12, color: "#fff", fontWeight: 700, fontSize: 16, cursor: loading ? "not-allowed" : "pointer", transition: "transform 0.2s", marginTop: 8 }}
            onMouseEnter={(e) => !loading && (e.target.style.transform = "scale(1.02)")}
            onMouseLeave={(e) => !loading && (e.target.style.transform = "scale(1)")}
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </div>

        <p style={{ textAlign: "center", marginTop: 28, fontSize: 14, color: "rgba(255,255,255,0.5)" }}>
          Don't have an account?{" "}
          <span style={{ color: "var(--neon-purple)", fontWeight: 500, cursor: "pointer" }} onClick={onRegister}>Sign up</span>
        </p>

      </div>
    </div>
  );
}
