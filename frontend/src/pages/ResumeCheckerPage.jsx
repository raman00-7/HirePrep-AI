import React, { useState } from 'react';

export function ResumeCheckerPage({ onBack }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile(e.target.files[0]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      setFile(e.dataTransfer.files[0]);
    }
  };

  const handleSubmit = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch("http://localhost:8000/resume/evaluate", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Failed to evaluate resume");
      }

      const data = await response.json();
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (result) {
    return <ResumeDashboard result={result} onBack={onBack} onReset={() => { setResult(null); setFile(null); }} />;
  }

  return (
    <div className="landing-page dashboard-page">
      <div className="glow-orb orb-1"></div>
      <div className="glow-orb orb-2"></div>
      
      <div className="resume-upload-container">
        <div className="logo back-btn" onClick={onBack} style={{ cursor: "pointer", display: "flex", gap: "8px", alignItems: "center" }}>
          <span className="logo-icon">✨</span>
          <span className="logo-text" style={{ fontSize: "20px", color: "#f8fafc", fontWeight: "600" }}>HirePrep AI</span>
        </div>
        
        <div className="resume-card glass-card" style={{ marginTop: '40px' }}>
          <h2>AI Resume Checker</h2>
          <p>Upload your PDF resume and get an instant AI review on how to improve your chances.</p>
          
          <div 
            className={`drop-zone ${file ? 'has-file' : ''}`}
            onDragOver={(e) => e.preventDefault()}
            onDrop={handleDrop}
          >
            <div className="drop-icon">📄</div>
            {file ? (
              <p className="file-name">{file.name}</p>
            ) : (
              <p>Drag & Drop your resume here, or click to browse</p>
            )}
            <input 
              type="file" 
              accept="application/pdf" 
              onChange={handleFileChange} 
              id="file-upload" 
              className="file-input-hidden"
            />
            {!file && <label htmlFor="file-upload" className="browse-btn">Browse Files</label>}
          </div>

          {error && <div className="error-toast">{error}</div>}

          <button 
            className="btn-primary evaluate-btn" 
            onClick={handleSubmit} 
            disabled={!file || loading}
          >
            {loading ? "Evaluating..." : "Evaluate Resume"}
          </button>
        </div>
      </div>
    </div>
  );
}

function ResumeDashboard({ result, onBack, onReset }) {
  const getRingColor = (score) => {
    if (score > 80) return "conic-gradient(#22c55e " + score + "%, #262626 0)";
    if (score > 60) return "conic-gradient(#fbbf24 " + score + "%, #262626 0)";
    return "conic-gradient(#ef4444 " + score + "%, #262626 0)";
  };

  const getTextColor = (score) => {
    if (score > 80) return "#22c55e";
    if (score > 60) return "#fbbf24";
    return "#ef4444";
  };

  return (
    <div className="landing-page dashboard-page resume-dashboard">
      <div className="glow-orb orb-3"></div>
      
      <div className="dash-layout">
        <div className="dash-main">
          <header className="dash-header">
            <div>
              <h1>Resume Evaluation Results</h1>
              <p className="dash-subtext">AI Analysis complete</p>
            </div>
            <div style={{ display: 'flex', gap: '12px' }}>
              <button className="btn-secondary small" onClick={onReset}>Scan Another</button>
              <button className="btn-primary small" onClick={onBack}>Home</button>
            </div>
          </header>

          <div className="dash-middle-row" style={{ gridTemplateColumns: "1fr 2fr" }}>
            <div className="dash-panel donut-panel">
              <h3>Overall Score</h3>
              <div className="donut-chart" style={{ background: getRingColor(result.overall_score) }}>
                <div className="donut-inner">
                  <span className="donut-score" style={{ color: getTextColor(result.overall_score) }}>{result.overall_score}</span>
                </div>
              </div>
              <h4 style={{ color: "#f8fafc", marginTop: '16px', textAlign: 'center', maxWidth: '200px', fontSize: '13px' }}>
                {result.summary}
              </h4>
            </div>

            <div className="dash-panel bars-panel">
              <h3>Category Scores</h3>
              <div className="dash-bars">
                {Object.entries(result.category_scores || {}).map(([key, val]) => (
                  <DashBar key={key} label={key.charAt(0).toUpperCase() + key.slice(1)} val={val} />
                ))}
              </div>
            </div>
          </div>

          <div className="dash-bottom-row" style={{ gridTemplateColumns: "repeat(2, 1fr)" }}>
            <div className="dash-panel list-panel">
              <h3>Strengths</h3>
              <ul className="dash-list strengths">
                {(result.strengths || []).map((s, i) => <li key={i}>{s}</li>)}
              </ul>
            </div>
            <div className="dash-panel list-panel">
              <h3>Areas for Improvement</h3>
              <ul className="dash-list weaknesses">
                {(result.weaknesses || []).map((w, i) => <li key={i}>{w}</li>)}
              </ul>
            </div>
          </div>

          <div className="dash-bottom-row" style={{ marginTop: '20px' }}>
             <div className="dash-panel list-panel">
              <h3>Tips for Improvement</h3>
              <ul className="dash-list">
                {(result.tips_for_improvement || []).map((t, i) => <li key={i}>💡 {t}</li>)}
              </ul>
            </div>
            <div className="dash-panel list-panel">
              <h3>Recommended Roles</h3>
              <div className="dash-tags">
                {(result.recommended_roles || []).map((t, i) => <span key={i} className="dash-tag">{t}</span>)}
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
  const color = score > 80 ? "#8b5cf6" : score > 60 ? "#d946ef" : "#f43f5e";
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
