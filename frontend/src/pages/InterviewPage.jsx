import { useState, useEffect, useRef } from "react";

let currentUtterance = null; // Prevent garbage collection of utterance

function speakText(text) {
  if (!window.speechSynthesis || !text) return;
  
  // Fix for Chrome/Safari getting stuck
  window.speechSynthesis.resume();
  window.speechSynthesis.cancel();
  
  setTimeout(() => {
    currentUtterance = new SpeechSynthesisUtterance(text);
    
    const voices = window.speechSynthesis.getVoices();
    if (voices.length > 0) {
      // Prefer Google US English, then any US English, then any English
      const engVoice = voices.find(v => v.name.includes('Google') && v.lang.startsWith('en-US'))
                    || voices.find(v => v.lang.startsWith('en-US'))
                    || voices.find(v => v.lang.startsWith('en')) 
                    || voices[0];
      currentUtterance.voice = engVoice;
    }
    
    currentUtterance.rate = 1.0;
    currentUtterance.pitch = 1.0;
    currentUtterance.volume = 1.0;
    
    // Keep reference alive until done
    currentUtterance.onend = () => { currentUtterance = null; };
    currentUtterance.onerror = (e) => { console.error("Speech synthesis error", e); currentUtterance = null; };
    
    window.speechSynthesis.speak(currentUtterance);
  }, 150);
}

export function InterviewPage({
  question, questionType, questionNumber,
  isFollowUp, lastEvaluation, confidenceScore,
  session, loading, error, chatHistory,
  onSubmitAnswer, onEndInterview, onOpenCode, onHome
}) {
  const [answer, setAnswer] = useState("");
  const [interimResult, setInterimResult] = useState("");
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef(null);
  const chatScrollRef = useRef(null);

  // PIP Drag State
  const [pipOffset, setPipOffset] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });

  const handlePointerDown = (e) => {
    setIsDragging(true);
    dragStart.current = { x: e.clientX - pipOffset.x, y: e.clientY - pipOffset.y };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e) => {
    if (!isDragging) return;
    setPipOffset({
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y
    });
  };

  const handlePointerUp = (e) => {
    setIsDragging(false);
    e.currentTarget.releasePointerCapture(e.pointerId);
  };

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [chatHistory, interimResult]);

  // Automatically read the question out loud when it arrives
  useEffect(() => {
    if (question) speakText(question);
  }, [question]);

  // Cleanup when component unmounts
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) window.speechSynthesis.cancel();
      if (recognitionRef.current) recognitionRef.current.stop();
    };
  }, []);

  const toggleListening = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser does not support Voice Recognition. Please use Google Chrome.");
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognitionRef.current = recognition;

    recognition.onresult = (event) => {
      let interim = "";
      let final = "";
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      if (final) {
        setAnswer((prev) => prev + (prev && !prev.endsWith(" ") ? " " : "") + final);
      }
      setInterimResult(interim);
    };

    recognition.onerror = (e) => {
      console.error("Speech recognition error", e);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      setInterimResult("");
    };

    recognition.start();
    setIsListening(true);
  };

  const handleSubmit = () => {
    if (!answer.trim() || loading) return;
    if (window.speechSynthesis) window.speechSynthesis.cancel();
    if (recognitionRef.current) recognitionRef.current.stop();
    setIsListening(false);
    
    onSubmitAnswer(answer.trim());
    setAnswer("");
    setInterimResult("");
  };

  const handleKey = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="landing-page interview-container-page">
      {/* Background Glows */}
      <div className="glow-orb orb-1"></div>
      <div className="glow-orb orb-2"></div>
      
      <div className="interview-main-wrapper">
        <header className="mockup-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="logo" onClick={onHome} style={{ cursor: "pointer", display: "flex", gap: "8px", alignItems: "center" }}>
            <span className="logo-icon">✨</span>
            <span className="logo-text" style={{ fontSize: "18px", color: "#f8fafc", fontWeight: "600" }}>HirePrep AI</span>
          </div>
          <div style={{ display: 'flex', gap: '24px' }}>
            <div className="mockup-topic">Topic: {session?.domain?.toUpperCase() || "General"}</div>
            <div className="mockup-interviewer">Interviewer Name: Lucy</div>
          </div>
        </header>

        <div className="mockup-container">
          
          {/* Left Side: Avatar / Video UI */}
          <div className="mockup-video-pane">
            <div className="video-display">
              <div 
                className="pip-user"
                style={{ transform: `translate(${pipOffset.x}px, ${pipOffset.y}px)` }}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
              >
                {/* Simulated webcam */}
                <div className="webcam-placeholder">👤</div>
              </div>
              
              <div className="avatar-center">
                <div className="ai-animated-avatar">
                  <span className="ai-avatar-icon">🤖</span>
                </div>
              </div>

              {/* Animated audio waves */}
              <div className={`audio-waves ${!loading ? "active" : ""}`}>
                <div className="bar"></div>
                <div className="bar"></div>
                <div className="bar"></div>
                <div className="bar"></div>
                <div className="bar"></div>
              </div>
            </div>

            <div className="video-controls">
              <button className="ctrl-icon" title="Settings" onClick={onEndInterview}>⚙️</button>
              
              <button 
                className="submit-orange-btn" 
                onClick={handleSubmit}
                disabled={!answer.trim() && !interimResult || loading}
              >
                Submit
              </button>

              {questionType === 'coding' && (
                <button className="ctrl-icon code-icon" title="Open Code Editor" onClick={onOpenCode}>
                  {'</>'}
                </button>
              )}
            </div>
          </div>

          {/* Right Side: Conversation Chat */}
          <div className="mockup-chat-pane">
            <div className="chat-header">Conversation</div>
            
            <div className="chat-history" ref={chatScrollRef}>
              {chatHistory?.map((msg, idx) => (
                <div key={idx} className={`chat-bubble ${msg.role}`}>
                  {msg.text}
                  {msg.role === 'interviewer' && (
                    <button 
                      className="inline-speaker-btn"
                      onClick={() => speakText(msg.text)}
                      title="Read out loud"
                    >
                      🔊
                    </button>
                  )}
                </div>
              ))}
              
              {/* Show interim result as a ghost bubble */}
              {(interimResult || answer) && (
                <div className="chat-bubble candidate typing-bubble">
                  {answer} {interimResult && <span className="interim-text">{interimResult}</span>}
                </div>
              )}
              {loading && <div className="chat-bubble interviewer loading-dots">...</div>}
            </div>

            <div className="chat-input-wrapper">
              <div className="chat-input-area">
                <textarea
                  className="mockup-textarea"
                  placeholder="Type your answer or use the mic..."
                  value={answer}
                  onChange={(e) => setAnswer(e.target.value)}
                  onKeyDown={handleKey}
                  disabled={loading}
                />
              </div>
              <button 
                className={`chat-mic-btn ${isListening ? "listening-active" : ""}`} 
                onClick={toggleListening}
                title="Toggle Microphone"
              >
                🎤
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
