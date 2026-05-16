import os
import json
from openai import AsyncOpenAI
from typing import Optional

client = AsyncOpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1"
)

# In-memory conversation store per session
_conversations: dict = {}

DOMAIN_CONTEXTS = {
    "dsa": "Data Structures & Algorithms (arrays, trees, graphs, sorting, dynamic programming)",
    "ml": "Machine Learning (models, training, evaluation, neural networks, NLP, CV)",
    "hr": "Behavioral & HR (STAR method, leadership, conflict, teamwork, communication)",
    "system_design": "System Design (scalability, databases, caching, microservices, APIs)",
}

SYSTEM_PROMPT = """You are an expert technical interviewer at a top-tier tech company.
Your role is to conduct rigorous, adaptive interviews that accurately assess candidate skill.

Rules:
1. Ask ONE question at a time — never multiple questions.
2. Carefully analyze the candidate's answer before responding.
3. If the answer is INCOMPLETE → ask a targeted follow-up to probe deeper.
4. If the answer is INCORRECT → challenge the candidate constructively (don't just reveal the answer).
5. If the answer is CORRECT and thorough → increase difficulty or move to next topic.
6. Maintain professional but direct tone. Be challenging, not discouraging.
7. Always return a JSON object — no plain text.

Return format (always valid JSON):
{
  "evaluation": "Brief assessment of the candidate's answer (1-2 sentences)",
  "is_follow_up": true/false,
  "confidence_score": 0-100,
  "next_question": "The next question to ask",
  "question_type": "theoretical" or "coding"
}"""


class InterviewEngine:

    async def start_session(
        self,
        session_id: str,
        domain: str,
        difficulty: str,
        candidate_name: str,
    ) -> dict:
        domain_context = DOMAIN_CONTEXTS.get(domain, domain)

        opening_prompt = f"""Start an interview for domain: {domain_context}
Difficulty: {difficulty}
Candidate: {candidate_name}

Ask the FIRST interview question. Make it appropriate for {difficulty} level.
Return a JSON object:
{{
  "question": "Your opening question here",
  "type": "theoretical" or "coding"
}}"""

        response = await client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": SYSTEM_PROMPT},
                {"role": "user", "content": opening_prompt},
            ],
            response_format={"type": "json_object"},
            temperature=0.7,
        )

        result = json.loads(response.choices[0].message.content)

        _conversations[session_id] = [
            {"role": "system", "content": SYSTEM_PROMPT},
            {
                "role": "assistant",
                "content": json.dumps({
                    "evaluation": "Session started",
                    "next_question": result["question"],
                    "question_type": result.get("type", "theoretical"),
                    "is_follow_up": False,
                    "confidence_score": 50,
                }),
            },
        ]

        return {"question": result["question"], "type": result.get("type", "theoretical")}

    async def process_answer(self, session_id: str, answer: str) -> dict:
        if session_id not in _conversations:
            raise ValueError("Session not initialized")

        conv = _conversations[session_id]
        conv.append({"role": "user", "content": f"Candidate answer: {answer}"})

        response = await client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=conv,
            response_format={"type": "json_object"},
            temperature=0.7,
        )

        content = response.choices[0].message.content
        result = json.loads(content)

        conv.append({"role": "assistant", "content": content})
        _conversations[session_id] = conv

        return {
            "evaluation": result.get("evaluation", ""),
            "next_question": result.get("next_question", ""),
            "question_type": result.get("question_type", "theoretical"),
            "is_follow_up": result.get("is_follow_up", False),
            "confidence_score": result.get("confidence_score", 50),
        }
