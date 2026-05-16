const HIRE_LABELS = {
  strong_yes: { label: "Strong Hire", color: "#22c55e", ring: "conic-gradient(#22c55e 90%, #262626 0)" },
  yes: { label: "Hire", color: "#4ade80", ring: "conic-gradient(#4ade80 75%, #262626 0)" },
  maybe: { label: "Maybe", color: "#fbbf24", ring: "conic-gradient(#fbbf24 50%, #262626 0)" },
  no: { label: "No Hire", color: "#f87171", ring: "conic-gradient(#f87171 25%, #262626 0)" },
  strong_no: { label: "Strong No Hire", color: "#ef4444", ring: "conic-gradient(#ef4444 10%, #262626 0)" },
};

export function FeedbackPage({ feedback, onReset, onHome }) {
  if (!feedback) return null;

  const hire = HIRE_LABELS[feedback.hire_recommendation] || { label: "Review", color: "#8b5cf6", ring: "conic-gradient(#8b5cf6 50%, #262626 0)" };
  const scores = feedback.scores || {};

  return (
    <div className="landing-page dashboard-page">
      <div className="glow-orb orb-1"></div>
      <div className="glow-orb orb-3"></div>

      <div className="dash-layout">
        {/* Aesthetic Sidebar */}
        <div className="dash-sidebar">
          <div className="dash-logo" onClick={onHome} style={{ cursor: 'pointer' }}>✨ HirePrep AI</div>
          <nav className="dash-nav">
            <div className="dash-nav-item active">📊 Dashboard</div>
            <div className="dash-nav-item">📝 Details</div>
            <div className="dash-nav-item" onClick={onReset} style={{ cursor: 'pointer', color: '#f87171' }}>↩ Return Home</div>
          </nav>
        </div>

        {/* Main Dashboard Content */}
        <div className="dash-main">
          <header className="dash-header">
            <div>
              <h1>Performance Analytics</h1>
              <p className="dash-subtext">Candidate: {feedback.candidate_name} | Domain: {feedback.domain?.toUpperCase()}</p>
            </div>
            <button className="btn-primary small" onClick={onReset}>New Interview</button>
          </header>

          {/* KPI Row */}
          <div className="dash-kpi-row">
            <div className="kpi-card">
              <span className="kpi-title">Overall Score</span>
              <span className="kpi-val">{feedback.overall_score} <span className="kpi-sub">/ 100</span></span>
            </div>
            <div className="kpi-card">
              <span className="kpi-title">Technical Depth</span>
              <span className="kpi-val">{scores.technical_depth ?? '--'} <span className="kpi-sub">/ 100</span></span>
            </div>
            <div className="kpi-card">
              <span className="kpi-title">Communication</span>
              <span className="kpi-val">{scores.communication_clarity ?? '--'} <span className="kpi-sub">/ 100</span></span>
            </div>
            <div className="kpi-card">
              <span className="kpi-title">Problem Solving</span>
              <span className="kpi-val">{scores.problem_solving ?? '--'} <span className="kpi-sub">/ 100</span></span>
            </div>
          </div>

          <div className="dash-middle-row">
            {/* Donut Chart / Recommendation */}
            <div className="dash-panel donut-panel">
              <h3>Recommendation</h3>
              <div className="donut-chart" style={{ background: hire.ring }}>
                <div className="donut-inner">
                  <span className="donut-score" style={{ color: hire.color }}>{feedback.overall_score}%</span>
                </div>
              </div>
              <h4 style={{ color: hire.color, marginTop: '16px' }}>{hire.label}</h4>
            </div>

            {/* Bar Charts for Skills */}
            <div className="dash-panel bars-panel">
              <h3>Score Breakdown</h3>
              <div className="dash-bars">
                <DashBar label="Code Quality" val={scores.code_quality} />
                <DashBar label="Confidence" val={scores.confidence} />
                <DashBar label="Technical" val={scores.technical_depth} />
                <DashBar label="Comm." val={scores.communication_clarity} />
                <DashBar label="Problem S." val={scores.problem_solving} />
              </div>
            </div>
          </div>

          <div className="dash-bottom-row">
            <div className="dash-panel list-panel">
              <h3>Strengths</h3>
              <ul className="dash-list strengths">
                {(feedback.strengths || []).map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
            <div className="dash-panel list-panel">
              <h3>Areas to Improve</h3>
              <ul className="dash-list weaknesses">
                {(feedback.weaknesses || []).map((w, i) => <li key={i}>{w}</li>)}
              </ul>
            </div>
            <div className="dash-panel list-panel">
              <h3>Topics to Study</h3>
              <div className="dash-tags">
                {(feedback.topics_to_study || []).map((t, i) => <span key={i} className="dash-tag">{t}</span>)}
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

function DashBar({ label, val }) {
  const score = val ?? 0;
  const color = score > 75 ? "#8b5cf6" : score > 50 ? "#d946ef" : "#f43f5e";
  return (
    <div className="dash-bar-col">
      <div className="dash-bar-track">
        <div className="dash-bar-fill" style={{ height: `${score}%`, background: color }}>
          <span className="dash-bar-tooltip">{score}</span>
        </div>
      </div>
      <span className="dash-bar-label">{label}</span>
    </div>
  );
}
