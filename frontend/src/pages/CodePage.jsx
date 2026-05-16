import { useState } from "react";

const LANGUAGES = [
  { id: "python", label: "Python" },
  { id: "javascript", label: "JavaScript" },
  { id: "java", label: "Java" },
  { id: "cpp", label: "C++" },
];

const STARTERS = {
  python: "def solution():\n    # Write your solution here\n    pass\n",
  javascript: "function solution() {\n  // Write your solution here\n}\n",
  java: "public class Solution {\n    public static void main(String[] args) {\n        // Write your solution here\n    }\n}\n",
  cpp: "#include <iostream>\nusing namespace std;\n\nint main() {\n    // Write your solution here\n    return 0;\n}\n",
};

export function CodePage({
  question, questionNumber, codeResult, loading, error,
  onSubmitCode, onContinue, onHome
}) {
  const [language, setLanguage] = useState("python");
  const [code, setCode] = useState(STARTERS["python"]);

  const handleLangChange = (lang) => {
    setLanguage(lang);
    setCode(STARTERS[lang]);
  };

  const handleSubmit = () => {
    if (!code.trim() || loading) return;
    onSubmitCode(code, language);
  };

  return (
    <div className="landing-page code-dash-page">
      <div className="glow-orb orb-1"></div>
      <div className="glow-orb orb-2"></div>
      
      <div className="code-layout">
        <div className="code-left glass-card">
          {/* Header with Logo */}
          <div className="logo" onClick={onHome} style={{ cursor: "pointer", display: "flex", gap: "8px", alignItems: "center", marginBottom: "20px" }}>
            <span className="logo-icon">✨</span>
            <span className="logo-text" style={{ fontSize: "18px", color: "#f8fafc", fontWeight: "600" }}>HirePrep AI</span>
          </div>
          
          {/* Problem */}
          <div className="problem-panel">
            <div className="problem-header">
              <span className="q-number">Q{questionNumber}</span>
              <span className="q-type-badge coding">Coding</span>
            </div>
            <p className="problem-text">{question}</p>
          </div>

          {/* Code result */}
          {codeResult && (
            <div className="result-panel">
              <div className="result-header">
                <span className={`exec-status ${codeResult.execution?.status === "Accepted" ? "pass" : "fail"}`}>
                  {codeResult.execution?.status || "Reviewed"}
                </span>
                <span className="overall-score">
                  {codeResult.review?.overall_score ?? "--"}/100
                </span>
              </div>

              {codeResult.review && (
                <>
                  <div className="score-grid">
                    <ScorePill label="Correctness" val={codeResult.review.correctness_score} />
                    <ScorePill label="Quality" val={codeResult.review.quality_score} />
                  </div>
                  <div className="complexity-row">
                    <span>Time: <code>{codeResult.review.time_complexity}</code></span>
                    <span>Space: <code>{codeResult.review.space_complexity}</code></span>
                  </div>
                  {codeResult.review.strengths?.length > 0 && (
                    <div className="feedback-list strengths">
                      {codeResult.review.strengths.map((s, i) => (
                        <div key={i} className="fb-item">✓ {s}</div>
                      ))}
                    </div>
                  )}
                  {codeResult.review.improvements?.length > 0 && (
                    <div className="feedback-list improvements">
                      {codeResult.review.improvements.map((s, i) => (
                        <div key={i} className="fb-item">△ {s}</div>
                      ))}
                    </div>
                  )}
                  <p className="review-summary">{codeResult.review.summary}</p>
                </>
              )}

              <button className="continue-btn btn-primary" style={{ marginTop: '20px', width: '100%' }} onClick={onContinue}>
                Continue Interview →
              </button>
            </div>
          )}
        </div>

        <div className="code-right glass-card">
          {/* Language selector */}
          <div className="lang-bar">
            {LANGUAGES.map((l) => (
              <button
                key={l.id}
                className={`lang-btn ${language === l.id ? "active" : ""}`}
                onClick={() => handleLangChange(l.id)}
                disabled={!!codeResult}
              >
                {l.label}
              </button>
            ))}
          </div>

          {/* Editor */}
          <textarea
            className="code-editor"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            disabled={!!codeResult || loading}
            spellCheck={false}
          />

          {/* Actions */}
          {!codeResult && (
            <div className="code-actions">
              {error && <span className="error-text">{error}</span>}
              <button
                className="run-btn btn-primary"
                onClick={handleSubmit}
                disabled={loading || !code.trim()}
              >
                {loading ? "Evaluating…" : "Submit Code →"}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ScorePill({ label, val }) {
  const color = val > 70 ? "green" : val > 40 ? "amber" : "red";
  return (
    <div className={`score-pill ${color}`}>
      <span className="pill-label">{label}</span>
      <span className="pill-val">{val ?? "--"}</span>
    </div>
  );
}
