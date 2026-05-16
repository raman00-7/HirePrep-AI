import React from "react";

export function LandingPage({ onGetStarted, onGoToResumeChecker, onRegister, onLogin }) {
  return (
    <div className="landing-page">
      {/* Background Glows */}
      <div className="glow-orb orb-1"></div>
      <div className="glow-orb orb-2"></div>
      <div className="glow-orb orb-3"></div>

      <header className="landing-header">
        <div className="logo" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} style={{ cursor: 'pointer' }}>
          <span className="logo-icon">✨</span>
          <span className="logo-text">HirePrep AI</span>
        </div>
        <nav className="landing-nav">
          <a href="#features">Features</a>
          <a href="#testimonials">Testimonials</a>
          <a href="#team">Team</a>
          <div className="nav-actions">
            <button className="nav-btn sponsor-btn" onClick={onLogin} style={{ background: "transparent", border: "1px solid rgba(255,255,255,0.2)" }}>
              Login
            </button>
            <button className="nav-btn sponsor-btn" onClick={onRegister}>
              <span>✨</span> Sign Up
            </button>
            <a href="https://github.com" target="_blank" rel="noreferrer" className="nav-icon">
              {/* GitHub SVG */}
              <svg height="24" width="24" viewBox="0 0 16 16" fill="currentColor">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"></path>
              </svg>
            </a>
          </div>
        </nav>
      </header>

      <main className="landing-main">
        <div className="hero-content">
          <h1 className="hero-title">
            <span className="gradient-text">Ace Your Next Interview</span>
          </h1>
          <p className="hero-subtitle">
            Practice with AI-powered mock interviews and get personalized feedback to improve your interview skills and land your dream job.
          </p>
          <div className="hero-buttons">
            <button className="btn-primary" onClick={onGetStarted}>
              Get Started <span className="arrow">→</span>
            </button>
            <button className="btn-secondary" onClick={onGoToResumeChecker}>
              Resume Checker 📄
            </button>
            <button className="btn-secondary" onClick={onRegister} style={{ borderColor: 'var(--neon-purple)', color: 'var(--neon-purple)' }}>
              Sign Up
            </button>
            <button className="btn-secondary" onClick={onLogin} style={{ borderColor: 'rgba(255,255,255,0.2)', color: '#fff' }}>
              Login
            </button>
          </div>
        </div>

        <div className="scroll-indicator">
          <span className="scroll-arrow">↓</span>
          <span className="scroll-text">Scroll to explore</span>
        </div>
      </main>

      <section id="features" className="features-section">
        <h2 className="section-title">Features</h2>
        <p className="section-subtitle">Our AI Mock Interview platform offers a range of powerful features:</p>

        <div className="features-grid">
          <div className="feature-card">
            <div className="feature-icon">🎙️</div>
            <h3>Real-Time Voice</h3>
            <p>Speak naturally. Our AI listens and responds with ultra-low latency voice interaction.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">💻</div>
            <h3>Live Code Execution</h3>
            <p>Write and run code in multiple languages within our built-in live editor.</p>
          </div>
          <div className="feature-card">
            <div className="feature-icon">📊</div>
            <h3>Deep Analytics</h3>
            <p>Get a comprehensive post-interview report highlighting your strengths and areas to improve.</p>
          </div>
        </div>
      </section>

      <section id="team" className="team-section">
        <h2 className="section-title">Meet Our Team</h2>
        <p className="section-subtitle">The brilliant minds behind this project</p>

        <div className="team-grid">
          <div className="team-card">
            <div className="team-avatar">👨‍💻</div>
            <h3>MD ARMAN</h3>
            <p className="team-id">ID: 161022748115</p>
            <button className="btn-secondary team-details-btn">View Details</button>
          </div>
          <div className="team-card">
            <div className="team-avatar">👨‍💻</div>
            <h3>RAMAN KUMAR</h3>
            <p className="team-id">ID: 161022748118</p>
            <button className="btn-secondary team-details-btn">View Details</button>
          </div>
          <div className="team-card">
            <div className="team-avatar">👨‍💻</div>
            <h3>MAZHER ALI</h3>
            <p className="team-id">ID: 161022748111</p>
            <button className="btn-secondary team-details-btn">View Details</button>
          </div>
        </div>
      </section>
    </div>
  );
}
