import { useEffect } from "react";
import { useInterview } from "./hooks/useInterview";
import { LandingPage } from "./pages/LandingPage";
import { SetupPage } from "./pages/SetupPage";
import { InterviewPage } from "./pages/InterviewPage";
import { CodePage } from "./pages/CodePage";
import { FeedbackPage } from "./pages/FeedbackPage";
import { ResumeCheckerPage } from "./pages/ResumeCheckerPage";
import { RegisterPage } from "./pages/RegisterPage";
import { LoginPage } from "./pages/LoginPage";
import "./App.css";

export default function App() {
  const {
    phase, session, currentQuestion, questionType, questionNumber,
    isFollowUp, lastEvaluation, confidenceScore, codeResult,
    feedback, error, loading, chatHistory,
    goToSetup, goToRegister, goToLogin, startInterview, submitAnswer, submitCode, endInterview,
    resetInterview, continueAfterCode, openCodeEditor, goToResumeChecker, setPhase
  } = useInterview();

  const handleHome = () => {
    resetInterview();
    setPhase("landing");
  };

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const token = params.get("token");
    if (token) {
      localStorage.setItem("token", token);
      // Clean up the URL so the token isn't visible
      window.history.replaceState({}, document.title, window.location.pathname);
      setPhase("setup");
    }
  }, [setPhase]);

  return (
    <div className="app">
      {phase === "landing" && (
        <LandingPage onGetStarted={goToSetup} onGoToResumeChecker={goToResumeChecker} onRegister={goToRegister} onLogin={goToLogin} />
      )}

      {phase === "register" && (
        <RegisterPage onHome={handleHome} onSetup={goToSetup} onLogin={goToLogin} />
      )}

      {phase === "login" && (
        <LoginPage onHome={handleHome} onSetup={goToSetup} onRegister={goToRegister} />
      )}

      {phase === "resume_checker" && (
        <ResumeCheckerPage onBack={() => setPhase("landing")} />
      )}

      {phase === "setup" && (
        <SetupPage onStart={startInterview} loading={loading} error={error} onHome={handleHome} />
      )}

      {phase === "interview" && (
        <InterviewPage
          question={currentQuestion}
          questionType={questionType}
          questionNumber={questionNumber}
          isFollowUp={isFollowUp}
          lastEvaluation={lastEvaluation}
          confidenceScore={confidenceScore}
          session={session}
          loading={loading}
          error={error}
          chatHistory={chatHistory}
          onSubmitAnswer={submitAnswer}
          onEndInterview={endInterview}
          onOpenCode={openCodeEditor}
          onHome={handleHome}
        />
      )}

      {phase === "code" && (
        <CodePage
          question={currentQuestion}
          questionNumber={questionNumber}
          codeResult={codeResult}
          loading={loading}
          error={error}
          onSubmitCode={submitCode}
          onContinue={continueAfterCode}
          onHome={handleHome}
        />
      )}

      {phase === "feedback" && (
        <FeedbackPage feedback={feedback} onReset={resetInterview} onHome={handleHome} />
      )}

      {phase === "loading" && (
        <div className="loading-screen">
          <div className="loading-spinner" />
          <p>Generating feedback…</p>
        </div>
      )}
    </div>
  );
}
