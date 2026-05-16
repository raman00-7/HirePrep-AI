import os
import json
from openai import AsyncOpenAI

client = AsyncOpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1"
)

FEEDBACK_PROMPT = """You are a senior hiring manager generating a comprehensive post-interview feedback report.
Analyze the full interview transcript and produce a detailed, honest, actionable report.

Return only valid JSON:
{
  "overall_score": 0-100,
  "hire_recommendation": "strong_yes" | "yes" | "maybe" | "no" | "strong_no",
  "scores": {
    "technical_depth": 0-100,
    "communication_clarity": 0-100,
    "problem_solving": 0-100,
    "code_quality": 0-100,
    "confidence": 0-100
  },
  "strengths": ["strength 1", "strength 2", "strength 3"],
  "weaknesses": ["weakness 1", "weakness 2"],
  "topics_covered": ["topic 1", "topic 2"],
  "topics_to_study": ["topic 1", "topic 2"],
  "detailed_feedback": "3-4 paragraph comprehensive assessment covering technical skill, communication, areas for growth, and specific moments from the interview",
  "next_steps": "1-2 sentences on what the candidate should do next"
}"""


class FeedbackGenerator:

    async def generate(
        self,
        session_id: str,
        domain: str,
        history: list,
        code_submissions: list,
        candidate_name: str,
    ) -> dict:

        # Build transcript
        transcript_parts = []
        for i, entry in enumerate(history, 1):
            transcript_parts.append(f"Q{i} Answer: {entry['answer']}")
            transcript_parts.append(f"Q{i} Evaluation: {entry['evaluation']}")

        if code_submissions:
            transcript_parts.append("\n--- CODE SUBMISSIONS ---")
            for i, sub in enumerate(code_submissions, 1):
                transcript_parts.append(f"Code {i} ({sub['language']}):\n{sub['code']}")
                if sub.get("result", {}).get("review"):
                    review = sub["result"]["review"]
                    transcript_parts.append(
                        f"Code {i} Score: {review.get('overall_score', 'N/A')}/100"
                    )

        transcript = "\n".join(transcript_parts)

        response = await client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": FEEDBACK_PROMPT},
                {
                    "role": "user",
                    "content": (
                        f"Candidate: {candidate_name}\n"
                        f"Domain: {domain}\n"
                        f"Questions answered: {len(history)}\n\n"
                        f"Interview transcript:\n{transcript}"
                    ),
                },
            ],
            response_format={"type": "json_object"},
            temperature=0.4,
        )

        feedback = json.loads(response.choices[0].message.content)
        feedback["session_id"] = session_id
        feedback["candidate_name"] = candidate_name
        feedback["domain"] = domain
        feedback["total_questions"] = len(history)
        return feedback
