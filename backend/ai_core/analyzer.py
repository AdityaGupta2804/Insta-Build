"""
LLM-powered build log analyzer.
Supports: Ollama (local), OpenAI, Anthropic, Gemini.
"""

import json
import os
import requests
from dotenv import load_dotenv

load_dotenv(dotenv_path=os.path.join(os.path.dirname(__file__), '..', 'server', '.env'))

AI_PROVIDER = os.getenv("AI_PROVIDER", "ollama")
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
AI_MODEL = os.getenv("AI_MODEL", "llama3.1")
OPENAI_API_KEY = os.getenv("OPENAI_API_KEY", "")
ANTHROPIC_API_KEY = os.getenv("ANTHROPIC_API_KEY", "")
GEMINI_API_KEY = os.getenv("GEMINI_API_KEY", "")


ANALYSIS_PROMPT = """You are a CI/CD build failure analyst. Analyze the following build log excerpt and provide a structured diagnosis.

BUILD LOG:
{log_text}

Respond ONLY with valid JSON in this exact format:
{{
  "root_cause": "A concise 1-2 sentence explanation of why the build failed",
  "severity": "low|medium|high|critical",
  "error_category": "One of: dependency_error, syntax_error, type_error, configuration_error, runtime_error, network_error, permission_error, timeout, unknown",
  "suggested_fix": "A specific, actionable suggestion to fix the issue",
  "key_error": "The single most important error line from the logs"
}}"""


def analyze_with_ollama(prompt: str) -> dict:
    """Call Ollama local LLM."""
    try:
        response = requests.post(
            f"{OLLAMA_URL}/api/generate",
            json={
                "model": AI_MODEL,
                "prompt": prompt,
                "stream": False,
                "format": "json",
            },
            timeout=120
        )
        response.raise_for_status()
        result = response.json()
        return json.loads(result.get("response", "{}"))
    except requests.exceptions.ConnectionError:
        return {"error": "Ollama not available. Install Ollama and run: ollama pull " + AI_MODEL}
    except Exception as e:
        return {"error": f"Ollama analysis failed: {str(e)}"}


def analyze_with_openai(prompt: str) -> dict:
    """Call OpenAI API."""
    if not OPENAI_API_KEY:
        return {"error": "OPENAI_API_KEY not configured"}

    try:
        response = requests.post(
            "https://api.openai.com/v1/chat/completions",
            headers={
                "Authorization": f"Bearer {OPENAI_API_KEY}",
                "Content-Type": "application/json",
            },
            json={
                "model": AI_MODEL if "gpt" in AI_MODEL else "gpt-4o-mini",
                "messages": [{"role": "user", "content": prompt}],
                "response_format": {"type": "json_object"},
                "temperature": 0.2,
            },
            timeout=60
        )
        response.raise_for_status()
        result = response.json()
        content = result["choices"][0]["message"]["content"]
        return json.loads(content)
    except Exception as e:
        return {"error": f"OpenAI analysis failed: {str(e)}"}


def analyze_with_anthropic(prompt: str) -> dict:
    """Call Anthropic API."""
    if not ANTHROPIC_API_KEY:
        return {"error": "ANTHROPIC_API_KEY not configured"}

    try:
        response = requests.post(
            "https://api.anthropic.com/v1/messages",
            headers={
                "x-api-key": ANTHROPIC_API_KEY,
                "anthropic-version": "2023-06-01",
                "Content-Type": "application/json",
            },
            json={
                "model": AI_MODEL if "claude" in AI_MODEL else "claude-3-haiku-20240307",
                "max_tokens": 1024,
                "messages": [{"role": "user", "content": prompt}],
            },
            timeout=60
        )
        response.raise_for_status()
        result = response.json()
        content = result["content"][0]["text"]
        return json.loads(content)
    except Exception as e:
        return {"error": f"Anthropic analysis failed: {str(e)}"}


def analyze_with_gemini(prompt: str) -> dict:
    """Call Google Gemini API."""
    if not GEMINI_API_KEY:
        return {"error": "GEMINI_API_KEY not configured"}

    try:
        model = AI_MODEL if "gemini" in AI_MODEL else "gemini-2.5-flash"
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={GEMINI_API_KEY}"

        response = requests.post(
            url,
            headers={"Content-Type": "application/json"},
            json={
                "contents": [{"parts": [{"text": prompt}]}],
                "generationConfig": {
                    "temperature": 0.2,
                    "responseMimeType": "application/json",
                }
            },
            timeout=60
        )
        response.raise_for_status()
        result = response.json()
        content = result["candidates"][0]["content"]["parts"][0]["text"]
        return json.loads(content)
    except Exception as e:
        return {"error": f"Gemini analysis failed: {str(e)}"}


def analyze_build_logs(processed_log_text: str) -> dict:
    """
    Main entry point: analyze preprocessed build logs with configured LLM.
    Returns structured analysis dict.
    """
    prompt = ANALYSIS_PROMPT.format(log_text=processed_log_text)

    if AI_PROVIDER == "openai":
        result = analyze_with_openai(prompt)
    elif AI_PROVIDER == "anthropic":
        result = analyze_with_anthropic(prompt)
    elif AI_PROVIDER == "gemini":
        result = analyze_with_gemini(prompt)
    else:
        result = analyze_with_ollama(prompt)

    if "error" in result:
        return {
            "root_cause": result["error"],
            "severity": "unknown",
            "error_category": "unknown",
            "suggested_fix": "Ensure AI provider is configured correctly. Check ARCHITECTURE_PLAN.md for setup instructions.",
            "key_error": "",
        }

    return {
        "root_cause": result.get("root_cause", "Unable to determine root cause"),
        "severity": result.get("severity", "medium"),
        "error_category": result.get("error_category", "unknown"),
        "suggested_fix": result.get("suggested_fix", "Review the build logs manually"),
        "key_error": result.get("key_error", ""),
    }
