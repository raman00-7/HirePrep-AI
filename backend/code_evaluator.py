import os
import json
import httpx
from openai import AsyncOpenAI

client = AsyncOpenAI(
    api_key=os.getenv("GROQ_API_KEY"),
    base_url="https://api.groq.com/openai/v1"
)

# Removed Judge0 in favor of free Piston API

CODE_REVIEW_PROMPT = """You are a senior software engineer reviewing interview code submissions.
Analyze the code on these dimensions:
1. Correctness — does it solve the problem?
2. Time complexity — what is the Big-O?
3. Space complexity — memory usage?
4. Edge cases — are they handled?
5. Code quality — clean, readable, idiomatic?

Return only valid JSON:
{
  "correctness_score": 0-100,
  "time_complexity": "O(...)",
  "space_complexity": "O(...)",
  "edge_cases_handled": true/false,
  "quality_score": 0-100,
  "overall_score": 0-100,
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "summary": "2-3 sentence overall assessment"
}"""


class CodeEvaluator:

    async def evaluate(self, code: str, language: str, session_id: str) -> dict:
        execution_result = await self._execute_code(code, language)
        llm_review = await self._llm_review(code, language, execution_result)

        return {
            "execution": execution_result,
            "review": llm_review,
        }

    async def _execute_code(self, code: str, language: str) -> dict:
        lang_map = {
            "python": "python",
            "javascript": "javascript",
            "java": "java",
            "cpp": "cpp"
        }
        
        piston_lang = lang_map.get(language)
        if not piston_lang:
            return {"status": "error", "message": f"Unsupported language: {language}"}

        try:
            async with httpx.AsyncClient(timeout=15) as http:
                response = await http.post(
                    "https://emkc.org/api/v2/piston/execute",
                    json={
                        "language": piston_lang,
                        "version": "*",
                        "files": [{"content": code}]
                    }
                )
                
                if response.status_code != 200:
                    return {"status": "error", "message": f"API Error: {response.status_code}"}
                    
                data = response.json()
                run = data.get("run", {})
                
                is_error = run.get("code") != 0 or bool(run.get("stderr"))
                status_desc = "Error" if is_error else "Accepted"
                
                return {
                    "status": status_desc,
                    "stdout": run.get("stdout", ""),
                    "stderr": run.get("stderr", ""),
                    "time": None,
                    "memory": None,
                }

        except httpx.TimeoutException:
            return {"status": "timeout", "message": "Execution timed out"}
        except Exception as e:
            return {"status": "error", "message": str(e)}

    async def _llm_review(self, code: str, language: str, execution_result: dict) -> dict:
        exec_context = f"Execution result: {json.dumps(execution_result)}" if execution_result else ""

        response = await client.chat.completions.create(
            model="llama-3.3-70b-versatile",
            messages=[
                {"role": "system", "content": CODE_REVIEW_PROMPT},
                {
                    "role": "user",
                    "content": f"Language: {language}\n\nCode:\n```{language}\n{code}\n```\n\n{exec_context}",
                },
            ],
            response_format={"type": "json_object"},
            temperature=0.3,
        )

        return json.loads(response.choices[0].message.content)
