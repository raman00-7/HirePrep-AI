import os
import json
from openai import AsyncOpenAI
from dotenv import load_dotenv

load_dotenv()

GROQ_API_KEY = os.getenv("GROQ_API_KEY")
client = AsyncOpenAI(api_key=GROQ_API_KEY, base_url="https://api.groq.com/openai/v1")

async def evaluate_resume(resume_text: str) -> dict:
    prompt = f"""
    You are an expert technical recruiter and resume reviewer. 
    Analyze the following resume and provide a structured review.
    
    RESUME TEXT:
    {resume_text}
    
    Evaluate the resume based on:
    1. Overall Impact & Formatting
    2. Experience & Impact (Quantifiable achievements)
    3. Skills & Keywords
    4. Education & Certifications
    
    Provide your response as a strictly valid JSON object with this exact structure:
    {{
        "overall_score": 85, // out of 100
        "summary": "A brief summary of the resume's quality",
        "strengths": ["strength 1", "strength 2"],
        "weaknesses": ["weakness 1", "weakness 2"],
        "tips_for_improvement": ["tip 1", "tip 2"],
        "category_scores": {{
            "impact": 80,
            "skills": 90,
            "clarity": 85
        }},
        "recommended_roles": ["Software Engineer", "Backend Developer"]
    }}
    """
    
    try:
        response = await client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[{"role": "user", "content": prompt}],
            temperature=0.3,
            response_format={"type": "json_object"}
        )
        
        result_text = response.choices[0].message.content
        return json.loads(result_text)
    except Exception as e:
        print(f"Resume evaluation error: {e}")
        return {
            "overall_score": 0,
            "summary": f"Failed to evaluate resume: {str(e)}",
            "strengths": [],
            "weaknesses": [],
            "tips_for_improvement": [],
            "category_scores": {"impact": 0, "skills": 0, "clarity": 0},
            "recommended_roles": []
        }
