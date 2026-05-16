import { useState, useCallback } from "react";
import { api } from "../utils/api";

export function useInterview() {
  const [phase, setPhase] = useState("landing"); // landing | setup | interview | code | feedback | loading
  const [session, setSession] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(null);
  const [questionType, setQuestionType] = useState("theoretical");
  const [questionNumber, setQuestionNumber] = useState(1);
  const [isFollowUp, setIsFollowUp] = useState(false);
  const [lastEvaluation, setLastEvaluation] = useState("");
  const [confidenceScore, setConfidenceScore] = useState(50);
  const [codeResult, setCodeResult] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]); // Array of { role, text }

  const goToSetup = useCallback(() => {
    setPhase("setup");
  }, []);

  const goToRegister = useCallback(() => {
    setPhase("register");
  }, []);

  const goToLogin = useCallback(() => {
    setPhase("login");
  }, []);

  const startInterview = useCallback(async (domain, difficulty, candidateName) => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.startInterview(domain, difficulty, candidateName);
      setSession({ id: data.session_id, domain, difficulty, candidateName });
      setCurrentQuestion(data.question);
      setQuestionType(data.question_type);
      setQuestionNumber(1);
      setChatHistory([{ role: 'interviewer', text: data.question }]);
      setPhase("interview");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);

  const submitAnswer = useCallback(async (answer) => {
    if (!session) return;
    setLoading(true);
    setError(null);
    setChatHistory(prev => [...prev, { role: 'candidate', text: answer }]);
    
    try {
      const data = await api.submitAnswer(session.id, answer);
      setLastEvaluation(data.evaluation_summary);
      setConfidenceScore(data.confidence_score);
      setIsFollowUp(data.follow_up);
      setCurrentQuestion(data.next_question);
      setQuestionType(data.question_type);
      setQuestionNumber(data.question_number);
      setChatHistory(prev => [...prev, { role: 'interviewer', text: data.next_question }]);

      if (data.question_type === "coding") {
        setPhase("code");
      } else {
        setPhase("interview");
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [session]);

  const submitCode = useCallback(async (code, language) => {
    if (!session) return;
    setLoading(true);
    setError(null);
    try {
      const data = await api.submitCode(session.id, code, language);
      setCodeResult(data);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [session]);

  const endInterview = useCallback(async () => {
    if (!session) return;
    setLoading(true);
    setPhase("loading"); // Show the dedicated loading screen for the dashboard
    setError(null);
    try {
      const data = await api.getFeedback(session.id);
      setFeedback(data);
      setPhase("feedback");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [session]);

  const resetInterview = useCallback(() => {
    setPhase("landing");
    setSession(null);
    setCurrentQuestion(null);
    setQuestionType("theoretical");
    setQuestionNumber(1);
    setIsFollowUp(false);
    setLastEvaluation("");
    setConfidenceScore(50);
    setCodeResult(null);
    setFeedback(null);
    setError(null);
    setChatHistory([]);
  }, []);

  const continueAfterCode = useCallback(() => {
    setCodeResult(null);
    setPhase("interview");
  }, []);

  const openCodeEditor = useCallback(() => {
    setPhase("code");
  }, []);

  const goToResumeChecker = useCallback(() => {
    setPhase("resume_checker");
  }, []);

  return {
    phase, session, currentQuestion, questionType, questionNumber,
    isFollowUp, lastEvaluation, confidenceScore, codeResult,
    feedback, error, loading, chatHistory,
    goToSetup, goToRegister, goToLogin, startInterview, submitAnswer, submitCode, endInterview,
    resetInterview, continueAfterCode, openCodeEditor, goToResumeChecker, setPhase
  };
}
