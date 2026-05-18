# HirePrep AI - Real-Time AI Interview Platform

A scalable, real-time interactive AI interview simulator built for evaluating candidates' technical and behavioral skills. This platform features dynamic follow-up questions, live code execution, an AI Resume Checker, comprehensive feedback analytics, and real-time voice interactions (Speech-to-Text and Text-to-Speech).

## 🚀 Key Features
- **Real-Time Voice Interaction:** Uses browser-native APIs for lightning-fast Text-to-Speech (reading questions out loud) and Speech-to-Text (live dictation of answers).
- **Free & Extremely Fast LLM:** Powered by Groq's `llama-3.3-70b-versatile` for instantaneous AI responses and evaluations.
- **Live Code Execution:** Integrated with the free Piston API to securely run and evaluate candidate code in multiple languages (Python, JavaScript, Java, C++).
- **AI Resume Checker:** Upload your PDF resume and get an instant AI evaluation of your strengths, improvements, and an overall score out of 100.
- **Dynamic Follow-ups:** The AI adapts on the fly—probing deeper on incomplete answers, challenging wrong ones, and scaling difficulty for correct ones.
- **Post-Interview Dashboard:** Generates a highly detailed feedback report, highlighting strengths, weaknesses, and a final confidence score.

---

## 🛠️ Project Structure

```
HirePrep-AI/
├── backend/
│   ├── main.py               # FastAPI app + API routes
│   ├── interview_engine.py   # Groq LLM interview logic + conversation state
│   ├── code_evaluator.py     # Piston execution + LLM code review
│   ├── resume_evaluator.py   # PyPDF2 resume parsing + LLM evaluation
│   ├── feedback_generator.py # End-of-interview feedback report generator
│   ├── requirements.txt      # Python dependencies
│   └── .env                  # API Keys
│
└── frontend/
    ├── src/
    │   ├── App.jsx            # Root component & Phase router
    │   ├── App.css            # Styles, Voice animations, Dark theme
    │   ├── hooks/
    │   │   └── useInterview.js  # State management logic
    │   ├── pages/
    │   │   ├── LandingPage.jsx  # Main landing and features page
    │   │   ├── SetupPage.jsx    # Domain/difficulty setup
    │   │   ├── InterviewPage.jsx# Voice Q&A interface
    │   │   ├── CodePage.jsx     # Live Code Editor
    │   │   ├── ResumeCheckerPage.jsx # Drag-and-drop resume evaluation
    │   │   └── FeedbackPage.jsx # Result Dashboard
    │   └── utils/
    │       └── api.js           # Backend communication
    ├── index.html
    └── package.json
```

---

## 💻 How to Run the Project from GitHub

### Step 0: Clone the Repository
Open your terminal and clone the repository to your local machine:
```bash
git clone <https://github.com/raman00-7/HirePrep-AI>
cd HirePrep-AI
```

You need to run both the **Backend** and the **Frontend** simultaneously in **two separate terminal tabs**.

### Step 1: Start the Backend Server (Terminal Tab 1)

Open your first terminal and navigate to the backend folder:
```bash
cd backend

# Install the required Python packages
pip install -r requirements.txt

# Create your .env file
# (Copy .env.example or create a new file named .env and add your GROQ_API_KEY)

# Start the FastAPI server
uvicorn main:app --reload --port 8000
```
*Leave this terminal running! Your API is now live at `http://localhost:8000`.*

### Step 2: Start the Frontend App (Terminal Tab 2)

Open a **new** terminal tab, and navigate to the frontend folder:
```bash
cd frontend

# Install Node dependencies (only needed the very first time)
npm install

# Start the Vite React development server
npm run dev
```

### Step 3: Open the App
Go to your browser (Google Chrome is highly recommended for voice features) and open:
👉 **`http://localhost:3000`**

---

## 🔑 API Keys

| Key | Where to get | Required? |
|-----|-------------|-----------|
| `GROQ_API_KEY` | [console.groq.com](https://console.groq.com) | **Yes** |

Make sure your `backend/.env` file looks exactly like this:
```env
GROQ_API_KEY="gsk_your_actual_key_here"
```

---

## 🚨 Troubleshooting & Common Errors

**1. App gets stuck loading after clicking "Begin Interview" or "Upload Resume"**
- **Cause:** Your frontend cannot connect to the backend server.
- **Fix:** Make sure your backend terminal is actively running the command `uvicorn main:app --reload --port 8000`. If it crashed, read the error message in the terminal, fix it, and restart the server. 

**2. The App says "Internal Server Error" or "Unauthorized"**
- **Cause:** Your Groq API key is either missing, invalid, or you've run out of rate limits.
- **Fix:** Ensure you have a `.env` file directly inside the `backend/` folder (NOT the root folder). The file must exactly contain `GROQ_API_KEY="your-key"`. Restart your uvicorn server after creating this file.

**3. Speaker icon (Text-to-Speech) doesn't work**
- **Cause:** Browsers require you to interact with the page before audio can play, or the browser's speech engine got stuck.
- **Fix:** Refresh the page. Our codebase includes a patch (`window.speechSynthesis.resume()`), but if it still happens, make sure you are using Google Chrome, as Safari and Firefox have stricter speech synthesis limitations.

**4. Microphone (Speech-to-Text) isn't picking up words**
- **Cause:** Microphone permissions were denied or no mic is connected.
- **Fix:** Click the small "lock" or "camera/mic" icon in your browser's URL bar and ensure Microphone permissions are set to "Allow" for `localhost:3000`.

---

## 🛣️ Roadmap & Thesis Alignment

**Phase 1: Core Foundation (✅ Completed)**
- Basic Q&A Loop, Dynamic Follow-ups, Live Code Execution.

**Phase 2: Voice Interaction (✅ Completed)**
- Text-to-Speech (reading questions automatically).
- Speech-to-Text (Live dictation of answers via Microphone).

**Phase 3: Resume Integration & Polish (✅ Completed)**
- Resume PDF Upload → extracting data via PyPDF2.
- UI/UX Glassmorphism redesign & Responsive Layouts.

**Phase 4: Persistence (🚧 Next Steps)**
- Database Integration (MongoDB/SQLite) for saving transcripts.
- User Authentication (Login/Signup).
