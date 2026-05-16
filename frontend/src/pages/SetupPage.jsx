import { useState } from "react";

const DOMAINS = [
  { id: "dsa", label: "Data Structures & Algorithms", icon: "⬡" },
  { id: "ml", label: "Machine Learning", icon: "◈" },
  { id: "system_design", label: "System Design", icon: "◎" },
  { id: "hr", label: "Behavioral / HR", icon: "◇" },
];

const DIFFICULTIES = [
  { id: "easy", label: "Junior", desc: "0–2 years experience" },
  { id: "medium", label: "Mid-level", desc: "2–5 years experience" },
  { id: "hard", label: "Senior", desc: "5+ years experience" },
];

export function SetupPage({ onStart, loading, error, onHome }) {
  const [domain, setDomain] = useState("");
  const [difficulty, setDifficulty] = useState("");
  const [name, setName] = useState("");

  const canStart = domain && difficulty && name.trim();

  return (
    <div className="setup-page landing-page">
      {/* Background Glows */}
      <div className="glow-orb orb-1"></div>
      <div className="glow-orb orb-2"></div>
      <div className="glow-orb orb-3"></div>

      <div className="setup-glass horizontal-layout">
        
        <div className="setup-left">
          <div className="setup-header">
            <div className="logo" onClick={onHome} style={{ cursor: "pointer", alignSelf: "flex-start", marginBottom: "16px" }}>
              <span className="logo-icon">✨</span>
              <span className="logo-text" style={{ fontSize: "24px" }}>HirePrep AI</span>
            </div>
            <h1 className="gradient-text">Interview Setup</h1>
            <p>Adaptive AI interviews with real-time feedback and deep evaluation</p>
          </div>

          <div className="setup-actions" style={{ display: "flex", flexDirection: "column", gap: "24px", marginTop: "auto" }}>
            <section className="name-section">
              <label className="section-label">Your name</label>
              <input
                type="text"
                className="name-input glass-input"
                placeholder="Enter your name"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </section>

            {error && (
              <div style={{ color: "#ef4444", fontSize: "14px", padding: "12px", background: "rgba(239, 68, 68, 0.1)", borderRadius: "8px", border: "1px solid rgba(239, 68, 68, 0.2)" }}>
                <strong>Error:</strong> {error}
                <br/>
                <span style={{ fontSize: "12px", color: "#fca5a5" }}>Make sure your backend is running (`uvicorn main:app --reload --port 8000`)</span>
              </div>
            )}

            <button
              className="start-btn btn-primary"
              disabled={!canStart || loading}
              onClick={() => onStart(domain, difficulty, name.trim())}
            >
              {loading ? "Starting…" : "Begin Interview →"}
            </button>
          </div>
        </div>

        <div className="setup-right">
          <section>
            <label className="section-label">Interview domain</label>
            <div className="domain-grid">
              {DOMAINS.map((d) => (
                <button
                  key={d.id}
                  className={`domain-card glass-card ${domain === d.id ? "selected" : ""}`}
                  onClick={() => setDomain(d.id)}
                >
                  <span className="domain-icon">{d.icon}</span>
                  <span className="domain-label">{d.label}</span>
                </button>
              ))}
            </div>
          </section>

          <section>
            <label className="section-label">Difficulty level</label>
            <div className="difficulty-row">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d.id}
                  className={`difficulty-btn glass-card ${difficulty === d.id ? "selected" : ""}`}
                  onClick={() => setDifficulty(d.id)}
                >
                  <span className="diff-label">{d.label}</span>
                  <span className="diff-desc">{d.desc}</span>
                </button>
              ))}
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
