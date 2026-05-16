from dotenv import load_dotenv
load_dotenv()

import os
from fastapi import FastAPI, HTTPException, UploadFile, File, Request, Depends
from fastapi.responses import JSONResponse, RedirectResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional
import uuid
import PyPDF2
import io

from fastapi_sso.sso.google import GoogleSSO
from fastapi_sso.sso.github import GithubSSO

from interview_engine import InterviewEngine
from code_evaluator import CodeEvaluator
from feedback_generator import FeedbackGenerator
from resume_evaluator import evaluate_resume

import models
import schemas
import crud
import auth
from database import engine, get_db
from sqlalchemy.orm import Session

app = FastAPI(title="HirePrep AI API", version="1.0.0")

# Initialize SSO
google_sso = GoogleSSO(
    client_id=os.getenv("GOOGLE_CLIENT_ID", ""),
    client_secret=os.getenv("GOOGLE_CLIENT_SECRET", ""),
    redirect_uri="http://localhost:8000/auth/google/callback",
    allow_insecure_http=True
)

github_sso = GithubSSO(
    client_id=os.getenv("GITHUB_CLIENT_ID", ""),
    client_secret=os.getenv("GITHUB_CLIENT_SECRET", ""),
    redirect_uri="http://localhost:8000/auth/github/callback",
    allow_insecure_http=True
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    print(f"Global Error: {exc}")
    return JSONResponse(
        status_code=500,
        content={"detail": str(exc)},
        headers={"Access-Control-Allow-Origin": "http://localhost:3000"}
    )

interview_engine = InterviewEngine()
code_evaluator = CodeEvaluator()
feedback_generator = FeedbackGenerator()

# Create tables if they don't exist
models.Base.metadata.create_all(bind=engine)

# In-memory session store (use Redis in production)
sessions: dict = {}


# ─── Models ───────────────────────────────────────────────────────────────────

class StartInterviewRequest(BaseModel):
    domain: str          # "dsa" | "ml" | "hr" | "system_design"
    difficulty: str      # "easy" | "medium" | "hard"
    candidate_name: Optional[str] = "Candidate"

class AnswerRequest(BaseModel):
    session_id: str
    answer: str

class CodeSubmitRequest(BaseModel):
    session_id: str
    code: str
    language: str        # "python" | "javascript" | "java" | "cpp"

class FeedbackRequest(BaseModel):
    session_id: str


# ─── Routes ───────────────────────────────────────────────────────────────────

@app.get("/health")
def health_check():
    return {"status": "ok", "version": "1.0.0"}

@app.post("/auth/register", response_model=schemas.UserResponse)
def register(user: schemas.UserCreate, db: Session = Depends(get_db)):
    db_user = crud.get_user_by_email(db, email=user.email)
    if db_user:
        raise HTTPException(status_code=400, detail="Email already registered")
    db_username = crud.get_user_by_username(db, username=user.username)
    if db_username:
        raise HTTPException(status_code=400, detail="Username already taken")
    
    return crud.create_user(db=db, user=user)

@app.post("/auth/login", response_model=schemas.Token)
def login(req: schemas.LoginRequest, db: Session = Depends(get_db)):
    user = crud.get_user_by_email(db, email=req.email)
    if not user or not crud.verify_password(req.password, user.hashed_password):
        raise HTTPException(status_code=401, detail="Invalid email or password")
    
    access_token = auth.create_access_token(data={"sub": user.email, "user_id": user.id})
    return {"access_token": access_token, "token_type": "bearer", "user": user}

@app.get("/auth/google/login")
async def google_login():
    return await google_sso.get_login_redirect()

@app.get("/auth/google/callback")
async def google_callback(request: Request, db: Session = Depends(get_db)):
    user_info = await google_sso.verify_and_process(request)
    if not user_info:
        raise HTTPException(status_code=400, detail="Google authentication failed")
    
    user = crud.get_or_create_oauth_user(db, email=user_info.email, name=user_info.display_name)
    access_token = auth.create_access_token(data={"sub": user.email, "user_id": user.id})
    
    # Redirect to frontend with the token
    return RedirectResponse(url=f"http://localhost:3000/?token={access_token}")

@app.get("/auth/github/login")
async def github_login():
    return await github_sso.get_login_redirect()

@app.get("/auth/github/callback")
async def github_callback(request: Request, db: Session = Depends(get_db)):
    user_info = await github_sso.verify_and_process(request)
    if not user_info:
        raise HTTPException(status_code=400, detail="GitHub authentication failed")
    
    user = crud.get_or_create_oauth_user(db, email=user_info.email, name=user_info.display_name)
    access_token = auth.create_access_token(data={"sub": user.email, "user_id": user.id})
    
    return RedirectResponse(url=f"http://localhost:3000/?token={access_token}")

@app.post("/interview/start")
async def start_interview(req: StartInterviewRequest):
    session_id = str(uuid.uuid4())
    first_question = await interview_engine.start_session(
        session_id=session_id,
        domain=req.domain,
        difficulty=req.difficulty,
        candidate_name=req.candidate_name,
    )
    sessions[session_id] = {
        "domain": req.domain,
        "difficulty": req.difficulty,
        "candidate_name": req.candidate_name,
        "history": [],
        "code_submissions": [],
        "question_count": 1,
    }
    return {
        "session_id": session_id,
        "question": first_question["question"],
        "question_type": first_question["type"],   # "theoretical" | "coding"
        "question_number": 1,
    }


@app.post("/interview/answer")
async def submit_answer(req: AnswerRequest):
    if req.session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found")

    session = sessions[req.session_id]
    result = await interview_engine.process_answer(
        session_id=req.session_id,
        answer=req.answer,
    )

    session["history"].append({
        "answer": req.answer,
        "evaluation": result["evaluation"],
    })
    session["question_count"] += 1

    return {
        "evaluation_summary": result["evaluation"],
        "next_question": result["next_question"],
        "question_type": result["question_type"],
        "question_number": session["question_count"],
        "follow_up": result.get("is_follow_up", False),
        "confidence_score": result.get("confidence_score", 0),
    }


@app.post("/interview/code")
async def submit_code(req: CodeSubmitRequest):
    if req.session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found")

    result = await code_evaluator.evaluate(
        code=req.code,
        language=req.language,
        session_id=req.session_id,
    )

    sessions[req.session_id]["code_submissions"].append({
        "code": req.code,
        "language": req.language,
        "result": result,
    })

    return result


@app.post("/interview/feedback")
async def get_feedback(req: FeedbackRequest):
    if req.session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found")

    session = sessions[req.session_id]
    feedback = await feedback_generator.generate(
        session_id=req.session_id,
        domain=session["domain"],
        history=session["history"],
        code_submissions=session["code_submissions"],
        candidate_name=session["candidate_name"],
    )

    return feedback


@app.get("/interview/session/{session_id}")
def get_session(session_id: str):
    if session_id not in sessions:
        raise HTTPException(status_code=404, detail="Session not found")
    s = sessions[session_id]
    return {
        "session_id": session_id,
        "domain": s["domain"],
        "difficulty": s["difficulty"],
        "question_count": s["question_count"],
        "answers_given": len(s["history"]),
    }

@app.post("/resume/evaluate")
async def evaluate_resume_endpoint(file: UploadFile = File(...)):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported.")
    
    try:
        content = await file.read()
        pdf_reader = PyPDF2.PdfReader(io.BytesIO(content))
        text = ""
        for page in pdf_reader.pages:
            text += page.extract_text() + "\n"
            
        if not text.strip():
            raise HTTPException(status_code=400, detail="Could not extract text from PDF.")
            
        result = await evaluate_resume(text)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
