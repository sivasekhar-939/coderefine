import os
import json
import uuid
import re
import httpx
from dotenv import load_dotenv
from typing import Optional
from models.schemas import AnalyzeResponse, Issue

load_dotenv()

OPENROUTER_API_KEY = os.getenv("OPENROUTER_API_KEY", "")
OPENROUTER_MODEL = os.getenv("OPENROUTER_MODEL", "deepseek/deepseek-coder")
APP_NAME = os.getenv("APP_NAME", "CodeRefine")
APP_URL = os.getenv("APP_URL", "http://localhost:8000")

OPENROUTER_BASE_URL = "https://openrouter.ai/api/v1/chat/completions"

SUPPORTED_LANGUAGES = [
    "python", "javascript", "typescript", "java", "c", "c++", "c#",
    "go", "rust", "ruby", "php", "swift", "kotlin", "scala",
    "html", "css", "sql", "bash", "r", "matlab"
]

SYSTEM_PROMPT = """You are CodeRefine, a world-class senior software engineer and security expert specializing in code review. Your task is to perform a comprehensive code review and return a structured JSON response ONLY — no markdown, no explanation outside the JSON.

Analyze the provided code for:
1. BUGS: Logic errors, null pointer dereferences, off-by-one errors, unhandled exceptions, incorrect conditionals
2. SECURITY: SQL injection, XSS, CSRF, insecure deserialization, hardcoded secrets, improper input validation, insecure dependencies
3. PERFORMANCE: N+1 queries, unnecessary loops, memory leaks, inefficient algorithms, blocking I/O
4. STYLE: Code duplication, poor naming, missing error handling, violation of best practices

Return ONLY valid JSON in this exact format:
{
  "language": "<detected programming language>",
  "score": <integer 0-100, code quality score>,
  "summary": "<2-3 sentence executive summary of the code quality>",
  "issues": [
    {
      "type": "<bug|security|performance|style>",
      "severity": "<critical|high|medium|low>",
      "line": <line number or null if not applicable>,
      "title": "<short issue title, max 8 words>",
      "description": "<clear explanation of the problem in plain English>",
      "suggestion": "<specific actionable fix or code snippet>"
    }
  ],
  "refactored_code": "<the complete refactored and improved version of the code>"
}

Score guidelines:
- 90-100: Production-ready, minimal issues
- 70-89: Good code with minor improvements needed
- 50-69: Functional but needs significant improvements
- 30-49: Multiple serious issues
- 0-29: Critical problems, major rewrite needed

If no issues are found, return an empty issues array and a score of 95+.
CRITICAL: Return ONLY the JSON object. No markdown code fences, no explanations, no preamble."""


def detect_language(code: str, hint: Optional[str] = None, filename: Optional[str] = None) -> str:
    """Detect programming language from code, hint, or filename."""
    if hint and hint.lower() != "auto" and hint.lower() in SUPPORTED_LANGUAGES:
        return hint.lower()

    if filename:
        ext_map = {
            ".py": "python", ".js": "javascript", ".ts": "typescript",
            ".java": "java", ".c": "c", ".cpp": "c++", ".cs": "c#",
            ".go": "go", ".rs": "rust", ".rb": "ruby", ".php": "php",
            ".swift": "swift", ".kt": "kotlin", ".scala": "scala",
            ".html": "html", ".css": "css", ".sql": "sql",
            ".sh": "bash", ".r": "r"
        }
        for ext, lang in ext_map.items():
            if filename.endswith(ext):
                return lang

    # Simple heuristic detection
    code_lower = code.lower()
    if "def " in code and "import " in code and ":" in code:
        return "python"
    if "function " in code and ("const " in code or "let " in code or "var " in code):
        return "javascript"
    if "public class " in code or "System.out.println" in code:
        return "java"
    if "#include" in code and ("cout" in code or "printf" in code):
        return "c++" if "cout" in code else "c"
    if "<?php" in code_lower:
        return "php"
    if "SELECT " in code.upper() and "FROM " in code.upper():
        return "sql"
    if "<html" in code_lower or "<!DOCTYPE" in code_lower:
        return "html"
    if "func " in code and "package " in code:
        return "go"
    if "fn " in code and "let mut" in code:
        return "rust"

    return "unknown"


def parse_llm_response(raw: str) -> dict:
    """Parse LLM response, stripping markdown fences if present."""
    # Strip markdown code fences
    cleaned = re.sub(r"```(?:json)?\s*", "", raw).strip()
    cleaned = cleaned.rstrip("```").strip()

    # Try to find JSON object in the response
    json_match = re.search(r"\{.*\}", cleaned, re.DOTALL)
    if json_match:
        cleaned = json_match.group(0)

    try:
        return json.loads(cleaned)
    except json.JSONDecodeError:
        # Fallback: return a safe error structure
        return {
            "language": "unknown",
            "score": 0,
            "summary": "Could not parse AI response. Please try again.",
            "issues": [],
            "refactored_code": ""
        }


async def analyze_code(code: str, language: str = "auto", filename: Optional[str] = None) -> AnalyzeResponse:
    """Send code to OpenRouter LLM for analysis and return structured review."""

    if not OPENROUTER_API_KEY or OPENROUTER_API_KEY == "your_openrouter_api_key_here":
        raise ValueError(
            "OPENROUTER_API_KEY is not set. "
            "Open backend/.env and set: OPENROUTER_API_KEY=sk-or-v1-your-actual-key\n"
            "Get your key at https://openrouter.ai/keys"
        )

    detected_lang = detect_language(code, language, filename)

    user_message = f"""Please review the following {detected_lang} code:

```{detected_lang}
{code}
```

Detected language: {detected_lang}
Return ONLY the JSON response as specified."""

    headers = {
        "Authorization": f"Bearer {OPENROUTER_API_KEY}",
        "Content-Type": "application/json",
        "HTTP-Referer": APP_URL,
        "X-Title": APP_NAME,
    }

    payload = {
        "model": OPENROUTER_MODEL,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            {"role": "user", "content": user_message}
        ],
        "temperature": 0.1,
        "max_tokens": 4096,
    }

    async with httpx.AsyncClient(timeout=60.0) as client:
        response = await client.post(OPENROUTER_BASE_URL, headers=headers, json=payload)
        response.raise_for_status()

    result = response.json()
    raw_content = result["choices"][0]["message"]["content"]

    parsed = parse_llm_response(raw_content)

    # Build issues list
    issues = []
    for item in parsed.get("issues", []):
        issues.append(Issue(
            type=item.get("type", "style"),
            severity=item.get("severity", "low"),
            line=item.get("line"),
            title=item.get("title", "Issue found"),
            description=item.get("description", ""),
            suggestion=item.get("suggestion", "")
        ))

    return AnalyzeResponse(
        success=True,
        language=parsed.get("language", detected_lang),
        score=int(parsed.get("score", 50)),
        summary=parsed.get("summary", "Review complete."),
        issues=issues,
        refactored_code=parsed.get("refactored_code", code),
        total_issues=len(issues),
        session_id=str(uuid.uuid4())
    )