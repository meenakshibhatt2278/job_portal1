"""
resumes/ai_service.py

AI service layer — powered by Google Gemini API.

Public functions:
    parse_resume_with_ai(extracted_text)                      →  dict | None
    analyze_ats_with_ai(extracted_text, job_description="")  →  dict   ← never None
    match_resume_with_job(extracted_text, job_data)          →  dict | None

All response shapes are identical to the previous Grok implementation.
The React frontend requires zero changes.
"""

import os
import re
import json
import time
import traceback
from pathlib import Path

from dotenv import load_dotenv
from google import genai
from google.genai import types as genai_types

# ── Load .env from the backend root at import time ─────────────────────────────
_ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(_ENV_PATH, override=True)

# ── Gemini model ───────────────────────────────────────────────────────────────
_GEMINI_MODEL_NAME = "gemini-2.5-flash"

# Module-level client — initialised lazily on first call
_gemini_client = None


def _get_model():
    """
    Configure Gemini with GEMINI_API_KEY and return the client.
    Caches the client after first successful initialisation.
    Returns (client, None) on success or (None, reason_str) on failure.
    """
    global _gemini_client

    # ── Return cached client immediately if already initialised ───────────────
    if _gemini_client is not None:
        return _gemini_client, None

    api_key = os.environ.get("GEMINI_API_KEY", "").strip()

    print("[AIService] ========== GEMINI DEBUG ==========", flush=True)
    print(f"[AIService] ENV FILE PATH  : {_ENV_PATH}", flush=True)
    print(f"[AIService] ENV FILE EXISTS: {_ENV_PATH.exists()}", flush=True)
    print(f"[AIService] API key detected: {'YES' if api_key else 'NO'}", flush=True)
    print(f"[AIService] Key length     : {len(api_key)}", flush=True)
    print(f"[AIService] Using model    : {_GEMINI_MODEL_NAME}", flush=True)
    print("[AIService] ==========================================", flush=True)

    if not api_key:
        msg = "GEMINI_API_KEY is missing from backend/.env"
        print(f"[AIService] ❌ {msg}", flush=True)
        return None, msg

    try:
        client = genai.Client(api_key=api_key)
        _gemini_client = client
        print("[AIService] ✓ Gemini client initialised", flush=True)
        return _gemini_client, None
    except Exception as e:
        msg = f"Gemini init failed — {type(e).__name__}: {e}"
        print(f"[AIService] ❌ {msg}", flush=True)
        traceback.print_exc()
        return None, msg


# ── ATS fallback ───────────────────────────────────────────────────────────────

def _ats_fallback(reason: str) -> dict:
    """Return a structurally valid ATS dict when AI is unavailable or fails."""
    return {
        "ats_score":        0,
        "summary":          f"AI analysis unavailable: {reason}",
        "technical_skills": [],
        "soft_skills":      [],
        "missing_skills":   [],
        "strengths":        [],
        "weaknesses":       [],
        "suggestions":      [
            "Ensure GEMINI_API_KEY is set in backend/.env (no quotes, no spaces).",
            "Get a free key from https://aistudio.google.com/app/apikey",
            "Restart the Django server after updating .env.",
        ],
        "_ai_error": reason,
    }


# ── Shared helpers ─────────────────────────────────────────────────────────────

def _call_gemini(client, prompt: str, _max_retries: int = 6) -> str:
    """
    Send a single prompt to Gemini and return the raw text response.

    Automatically retries on 429 per-minute rate-limit errors using the
    retry delay reported by the API itself (+ 1 s buffer).
    Raises on hard daily-quota exhaustion or after all retries fail.
    """
    print(f"[AIService] → Sending request to Gemini ({_GEMINI_MODEL_NAME}), "
          f"prompt length: {len(prompt)} chars", flush=True)

    for attempt in range(1, _max_retries + 1):
        try:
            response = client.models.generate_content(
                model=_GEMINI_MODEL_NAME,
                contents=prompt,
                config=genai_types.GenerateContentConfig(
                    temperature=0.1, max_output_tokens=4096
                ),
            )
            raw = response.text.strip()
            print(f"[AIService] ← Raw Gemini response ({len(raw)} chars):", flush=True)
            print(raw[:800] + ("..." if len(raw) > 800 else ""), flush=True)
            return raw

        except Exception as exc:
            err_str = str(exc)
            is_per_minute = (
                "429" in err_str
                and "RESOURCE_EXHAUSTED" in err_str
                and "PerMinute" in err_str
                and "PerDay" not in err_str
            )
            if is_per_minute and attempt < _max_retries:
                delay_match = re.search(r"retryDelay.*?(\d+)s", err_str)
                wait_s = int(delay_match.group(1)) + 1 if delay_match else 15
                print(
                    f"[AIService] ⏳ Rate limited (5 req/min free tier) - "
                    f"waiting {wait_s}s then retry (attempt {attempt}/{_max_retries})",
                    flush=True,
                )
                time.sleep(wait_s)
                continue
            raise


def _extract_json_from_response(raw: str) -> str:
    """
    Robustly extract the first valid JSON object from a Gemini response.
    Handles bare JSON, ```json fences, and JSON buried in explanation text.
    """
    if not raw:
        return ""

    text = raw.strip()

    # Strip markdown code fences
    if text.startswith("```"):
        text = re.sub(r"^```[a-zA-Z]*\n?", "", text, count=1)
        text = re.sub(r"\n?```$", "", text.strip())
        text = text.strip()

    # Find first {...} block when surrounded by explanation text
    if not text.startswith("{"):
        match = re.search(r"\{.*\}", text, re.DOTALL)
        if match:
            text = match.group(0)

    return text.strip()


def _validate_keys(parsed: dict, required_keys: set, label: str) -> dict:
    """Fill any missing top-level keys with type-appropriate safe defaults."""
    missing = required_keys - parsed.keys()
    if missing:
        print(f"[AIService] ⚠ {label}: response missing keys {missing} — filling defaults", flush=True)
        for key in missing:
            if key in {"name", "email", "phone", "summary", "recommendation"}:
                parsed[key] = ""
            elif key in {"ats_score", "match_percentage"}:
                parsed[key] = 0
            else:
                parsed[key] = []
    return parsed


# ── ATS-specific helpers ───────────────────────────────────────────────────────

_ATS_LIST_KEYS = (
    "technical_skills", "soft_skills", "missing_skills",
    "strengths", "weaknesses", "suggestions",
)
_ATS_MAX_LIST  = 3   # cap every list to avoid future truncation


def _repair_truncated_json(raw: str) -> str:
    """
    Attempt to repair a truncated JSON string so it can be parsed.

    Strategy (in order):
      1. Find the rightmost complete key-value pair and truncate after it.
      2. Close any unclosed arrays and the object itself.

    Returns an empty string if repair is not feasible.
    """
    text = raw.strip()
    if not text.startswith("{"):
        return ""

    # Remove any trailing comma / partial value after the last complete item
    # e.g. ..."Django",\n  "missing   →  we want to keep everything up to "Django"
    # Find the last position of a properly closed string or list
    # Regex: last occurrence of a closing ] or " before garbage
    clean = re.sub(r',\s*$', '', text)            # drop trailing comma
    clean = re.sub(r',\s*"[^"]*$', '', clean)     # drop partial key at end
    clean = re.sub(r',\s*\[[^\]]*$', '', clean)   # drop partial array at end

    # Count open braces/brackets and close them
    open_braces   = clean.count('{') - clean.count('}')
    open_brackets = clean.count('[') - clean.count(']')

    if open_braces < 0 or open_brackets < 0:
        return ""   # more closes than opens — corrupt beyond repair

    suffix = ']' * open_brackets + '}' * open_braces
    repaired = clean + suffix

    # Quick validation: can it parse?
    try:
        json.loads(repaired)
        return repaired
    except json.JSONDecodeError:
        return ""


def _sanitise_ats_result(parsed: dict) -> dict:
    """
    Post-process a parsed ATS dict:
      - Ensure ats_score is an int in [1, 100].
      - Cap every list field to _ATS_MAX_LIST items.
      - Trim summary to the first sentence (≤ 200 chars).
      - Remove internal _ai_error if somehow present from a previous run.
    """
    # ats_score
    try:
        score = int(parsed.get("ats_score", 0))
        parsed["ats_score"] = max(1, min(100, score))
    except (ValueError, TypeError):
        parsed["ats_score"] = 0

    # Lists
    for key in _ATS_LIST_KEYS:
        val = parsed.get(key, [])
        if not isinstance(val, list):
            val = [str(val)] if val else []
        parsed[key] = val[:_ATS_MAX_LIST]

    # Summary — first sentence only, max 200 chars
    summary = parsed.get("summary", "")
    if summary:
        first_sentence = re.split(r'(?<=[.!?])\s', summary.strip(), maxsplit=1)[0]
        parsed["summary"] = first_sentence[:200]

    # Strip internal error flag if it somehow leaked through
    parsed.pop("_ai_error", None)

    return parsed


# ── Prompt templates ───────────────────────────────────────────────────────────

_PARSE_PROMPT_TEMPLATE = """\
You are a professional resume parser.
Parse the resume below and return ONLY a valid JSON object with exactly these keys:

{{
  "name":           "<full name>",
  "email":          "<email>",
  "phone":          "<phone>",
  "skills":         ["<skill1>"],
  "education":      [{{"degree":"","institution":"","year":""}}],
  "experience":     [{{"title":"","company":"","duration":"","description":""}}],
  "projects":       [{{"name":"","description":"","technologies":[]}}],
  "certifications": ["<cert>"],
  "languages":      ["<lang>"]
}}

Rules:
- Output ONLY the JSON. No markdown. No code fences. No explanation.
- Use empty strings/arrays for missing fields.
- Do not invent data.

RESUME:
{resume_text}
"""

_ATS_PROMPT_TEMPLATE = """\
You are an expert ATS (Applicant Tracking System) resume evaluator.
{job_section}
Evaluate the resume below and return ONLY a valid JSON object with exactly these keys.

CRITICAL OUTPUT RULES — you MUST follow all of them:
- Return ONLY the JSON object. No markdown. No code fences. No explanation.
- Do not stop before the final closing brace.
- The response MUST start with {{ and end with }}.
- Every array MUST be closed with ].
- Every string MUST be closed with ".
- The JSON MUST be complete and parseable by json.loads().
- Keep each array to a maximum of 6 items to avoid truncation.
- ats_score MUST be a plain integer between 1 and 100.

Required JSON structure:
{{
  "ats_score":         <integer 1-100>,
  "summary":           "<2-3 sentence professional summary>",
  "technical_skills":  ["<skill1>", "<skill2>", "<skill3>"],
  "soft_skills":       ["<skill1>", "<skill2>"],
  "missing_skills":    ["<expected but absent skill1>", "<skill2>"],
  "strengths":         ["<strength1>", "<strength2>"],
  "weaknesses":        ["<weakness1>", "<weakness2>"],
  "suggestions":       ["<actionable improvement1>", "<improvement2>"]
}}

ATS score guide:
  90-100  Outstanding — keyword-rich, quantified achievements, well-structured
  75-89   Strong — good content, minor gaps
  60-74   Average — meets basics, needs work
  40-59   Weak — missing key sections/keywords
  1-39    Poor — severely lacking

Scoring weights:
  Keyword match                30%
  Technical skill coverage     25%
  Experience relevance         20%
  Formatting / readability     15%
  Education / certifications   10%

RESUME:
{resume_text}
"""

_MATCH_PROMPT_TEMPLATE = """\
You are an expert technical recruiter.
Compare the resume and job description below, then return ONLY a valid JSON object:

{{
  "match_percentage":    <integer 0-100>,
  "matched_skills":      ["<skill in both>"],
  "missing_skills":      ["<skill required but absent>"],
  "candidate_strengths": ["<relevant strength>"],
  "candidate_weaknesses":["<relevant gap>"],
  "recommendation":      "<1-2 sentence hiring recommendation>"
}}

Rules:
- Output ONLY the JSON. No markdown. No code fences.
- match_percentage must be a plain integer.

{resume_and_job}
"""


# ── Public functions ───────────────────────────────────────────────────────────

def parse_resume_with_ai(extracted_text: str) -> dict | None:
    """
    Parse resume text with Gemini and return structured candidate data.
    Returns dict on success, None on failure (non-critical).
    """
    if not extracted_text or not extracted_text.strip():
        print("[AIService] parse_resume_with_ai: no text — skipping.", flush=True)
        return None

    client, err = _get_model()
    if client is None:
        print(f"[AIService] parse_resume_with_ai: skipping — {err}", flush=True)
        return None

    prompt      = _PARSE_PROMPT_TEMPLATE.format(resume_text=extracted_text)
    raw_content = ""
    try:
        print("[AIService] Using Gemini API — parse_resume", flush=True)
        print(f"[AIService] Resume Length : {len(extracted_text)} chars", flush=True)
        print(f"[AIService] Prompt Length : {len(prompt)} chars", flush=True)

        raw_content = _call_gemini(client, prompt)

        print(f"[AIService] Raw Gemini Response ({len(raw_content)} chars):", flush=True)
        print(raw_content[:1000] + ("..." if len(raw_content) > 1000 else ""), flush=True)

        # Normalise curly/smart quotes that break JSON parsing
        clean = raw_content
        for bad, good in [('“', '"'), ('”', '"'), ('‘', "'"), ('’', "'")]:
            clean = clean.replace(bad, good)
        clean = _extract_json_from_response(clean)
        try:
            parsed = json.loads(clean)
        except json.JSONDecodeError:
            repaired = _repair_truncated_json(clean)
            if repaired:
                print('[AIService] parse_resume: JSON repaired', flush=True)
                parsed = json.loads(repaired)
            else:
                raise

        print(f"[AIService] Parsed JSON: {json.dumps(parsed, indent=2)[:500]}", flush=True)

        result = _validate_keys(parsed, {
            "name", "email", "phone", "skills", "education",
            "experience", "projects", "certifications", "languages",
        }, "parse_resume")

        print(f"[AIService] ✓ parse_resume success — "
              f"name={result.get('name')!r}, "
              f"skills={result.get('skills', [])[:3]}")
        return result

    except json.JSONDecodeError as e:
        print(f"[AIService] ✗ parse_resume JSON error — {e}", flush=True)
        print(f"[AIService]   Raw: {raw_content!r}", flush=True)
        traceback.print_exc()
        return None
    except Exception as e:
        print(f"[AIService] ✗ parse_resume failed — {type(e).__name__}: {e}", flush=True)
        traceback.print_exc()
        return None


def analyze_ats_with_ai(extracted_text: str, job_description: str = "") -> dict:
    """
    Analyse resume with Gemini and return ATS score + detailed feedback.

    NEVER returns None — always returns a structurally valid dict.

    Resilience policy:
      1. Up to 3 Gemini calls.
      2. On each attempt: check completeness → try direct parse → try repair → retry.
      3. After all attempts: return _ats_fallback() with the last error.
    """
    MAX_RETRIES   = 3
    RETRY_DELAY_S = 1

    _REQUIRED_ATS_KEYS = {
        "ats_score", "summary", "technical_skills", "soft_skills",
        "missing_skills", "strengths", "weaknesses", "suggestions",
    }

    print("\n[AIService] === ATS analysis started ===", flush=True)
    print(f"[AIService] Resume text length : {len(extracted_text)} chars", flush=True)
    print(f"[AIService] Job description    : {'provided' if job_description else 'not provided'}", flush=True)

    # ── Guard: empty text ──────────────────────────────────────────────────────
    if not extracted_text or not extracted_text.strip():
        reason = "Resume text is empty — text extraction may have failed"
        print(f"[AIService] ✗ {reason}", flush=True)
        return _ats_fallback(reason)

    # ── Guard: API client ──────────────────────────────────────────────────────
    client, err = _get_model()
    if client is None:
        print(f"[AIService] ✗ analyze_ats cannot proceed — {err}", flush=True)
        return _ats_fallback(err)

    # ── Build job-aware prompt ─────────────────────────────────────────────────
    if job_description and job_description.strip():
        job_section = (
            "Evaluate this resume against the following job description:\n"
            f"---\n{job_description.strip()}\n---\n"
            "Score ATS compatibility specifically for this role.\n"
        )
    else:
        job_section = (
            "Evaluate this resume for general software engineering / "
            "technology roles.\n"
        )

    prompt = _ATS_PROMPT_TEMPLATE.format(
        job_section=job_section,
        resume_text=extracted_text,
    )

    last_error = "Unknown error"

    # ── Retry loop ─────────────────────────────────────────────────────────────
    for attempt in range(1, MAX_RETRIES + 1):
        print(f"\n[AIService] Attempt {attempt}/{MAX_RETRIES}", flush=True)
        raw_content = ""

        try:
            # ── Gemini call with generous token budget ─────────────────────────
            print(f"[AIService] ========== ATS REQUEST ==========", flush=True)
            print(f"[AIService] Resume Length : {len(extracted_text)} chars", flush=True)
            print(f"[AIService] Prompt Length : {len(prompt)} chars", flush=True)
            print(f"[AIService] Using Model   : {_GEMINI_MODEL_NAME}", flush=True)
            print(f"[AIService] ================================", flush=True)

            response = client.models.generate_content(
                model=_GEMINI_MODEL_NAME,
                contents=prompt,
                config=genai_types.GenerateContentConfig(
                    temperature=0.1,
                    max_output_tokens=8192,
                ),
            )
            raw_content = (response.text or "").strip()

            print(f"[AIService] ========== ATS RESPONSE ==========", flush=True)
            print(f"[AIService] Response Length : {len(raw_content)} chars", flush=True)
            print(f"[AIService] Raw Response    :", flush=True)
            print(raw_content[:800] + ("..." if len(raw_content) > 800 else ""), flush=True)
            print(f"[AIService] ================================", flush=True)

            # ── Step 1: extract JSON block ─────────────────────────────────────
            clean = _extract_json_from_response(raw_content)

            if not clean:
                last_error = "Gemini returned empty content after cleaning"
                print(f"[AIService] ✗ Attempt {attempt}: {last_error}", flush=True)
                if attempt < MAX_RETRIES:
                    print("[AIService] Retrying...", flush=True)
                    time.sleep(RETRY_DELAY_S)
                continue

            # ── Step 2: completeness check ─────────────────────────────────────
            is_complete = clean.startswith("{") and clean.endswith("}")
            if not is_complete:
                print(f"[AIService] ✗ Attempt {attempt}: Incomplete JSON "
                      f"(ends with: ...{clean[-40:]!r})")
                print("[AIService] Attempting JSON repair...", flush=True)
                repaired = _repair_truncated_json(clean)
                if repaired:
                    print(f"[AIService] ✓ Repair succeeded ({len(repaired)} chars)", flush=True)
                    clean = repaired
                else:
                    last_error = (
                        f"Incomplete JSON and repair failed "
                        f"(ends with: ...{clean[-40:]!r})"
                    )
                    print(f"[AIService] ✗ Repair failed — "
                          f"{'Retrying...' if attempt < MAX_RETRIES else 'No more retries.'}", flush=True)
                    if attempt < MAX_RETRIES:
                        time.sleep(RETRY_DELAY_S)
                    continue

            # ── Step 3: parse ──────────────────────────────────────────────────
            try:
                parsed = json.loads(clean)
            except json.JSONDecodeError as e:
                last_error = f"JSONDecodeError: {e}"
                print(f"[AIService] ✗ Attempt {attempt}: JSON parse failed — {e}", flush=True)
                print(f"[AIService]   Snippet: {clean[:300]!r}", flush=True)
                # One last repair attempt before giving up on this round
                repaired = _repair_truncated_json(clean)
                if repaired:
                    try:
                        parsed = json.loads(repaired)
                        print("[AIService] ✓ Parsed after second repair attempt", flush=True)
                    except json.JSONDecodeError:
                        if attempt < MAX_RETRIES:
                            print("[AIService] Retrying...", flush=True)
                            time.sleep(RETRY_DELAY_S)
                        continue
                else:
                    if attempt < MAX_RETRIES:
                        print("[AIService] Retrying...", flush=True)
                        time.sleep(RETRY_DELAY_S)
                    continue

            # ── Step 4: validate + sanitise ────────────────────────────────────
            parsed = _validate_keys(parsed, _REQUIRED_ATS_KEYS, "analyze_ats")
            parsed = _sanitise_ats_result(parsed)

            print(f"[AIService] ✓ ATS analysis completed on attempt {attempt} — "
                  f"ats_score={parsed['ats_score']}, "
                  f"technical_skills={parsed.get('technical_skills', [])}")
            print(f"[AIService] Final ATS JSON:\n{json.dumps(parsed, indent=2)}", flush=True)
            return parsed

        except Exception as e:
            last_error = f"{type(e).__name__}: {e}"
            print(f"[AIService] ✗ Attempt {attempt}: unexpected exception — {last_error}", flush=True)
            traceback.print_exc()
            if attempt < MAX_RETRIES:
                print("[AIService] Retrying...", flush=True)
                time.sleep(RETRY_DELAY_S)

    # ── All attempts exhausted ─────────────────────────────────────────────────
    print(f"[AIService] ✗ All {MAX_RETRIES} attempts failed. Last error: {last_error}", flush=True)
    return _ats_fallback(f"Failed after {MAX_RETRIES} attempts — {last_error}")


def match_resume_with_job(extracted_text: str, job_data: dict) -> dict | None:
    """
    Compare a resume against a job posting using Gemini.
    Returns dict on success, None on failure.
    """
    if not extracted_text or not extracted_text.strip():
        print("[AIService] match_resume_with_job: no resume text — skipping.", flush=True)
        return None

    client, err = _get_model()
    if client is None:
        print(f"[AIService] match_resume_with_job: skipping — {err}", flush=True)
        return None

    job_block = (
        f"JOB TITLE: {job_data.get('title', '')}\n"
        f"COMPANY: {job_data.get('company', '')}\n"
        f"LOCATION: {job_data.get('location', '')}\n"
        f"EMPLOYMENT TYPE: {job_data.get('employment_type', '')}\n"
        f"EXPERIENCE REQUIRED: {job_data.get('experience_required', '')}\n"
        f"REQUIRED SKILLS: {job_data.get('required_skills', '')}\n"
        f"DESCRIPTION:\n{job_data.get('description', '')}"
    )
    resume_and_job = (
        f"=== RESUME ===\n{extracted_text}\n\n"
        f"=== JOB DESCRIPTION ===\n{job_block}"
    )
    prompt      = _MATCH_PROMPT_TEMPLATE.format(resume_and_job=resume_and_job)
    raw_content = ""
    try:
        print("[AIService] Using Gemini API — match_resume_with_job", flush=True)
        raw_content = _call_gemini(client, prompt)
        clean       = _extract_json_from_response(raw_content)
        parsed      = json.loads(clean)

        parsed = _validate_keys(parsed, {
            "match_percentage", "matched_skills", "missing_skills",
            "candidate_strengths", "candidate_weaknesses", "recommendation",
        }, "match_resume_with_job")

        try:
            parsed["match_percentage"] = int(parsed["match_percentage"])
        except (ValueError, TypeError):
            parsed["match_percentage"] = 0

        print(f"[AIService] ✓ match_resume_with_job — "
              f"match_percentage={parsed['match_percentage']}%", flush=True)
        return parsed

    except json.JSONDecodeError as e:
        print(f"[AIService] ✗ match JSON error — {e}", flush=True)
        print(f"[AIService]   Raw: {raw_content!r}", flush=True)
        return None
    except Exception as e:
        print(f"[AIService] ✗ match failed — {type(e).__name__}: {e}", flush=True)
        traceback.print_exc()
        return None

# -- Python ATS matching engine (zero Gemini calls) ---------------------------

def _normalise_skill(skill: str) -> str:
    """Lowercase, strip whitespace, collapse internal spaces."""
    return re.sub(r'\s+', ' ', skill.strip().lower())


def _skill_set_from_text(raw) -> set:
    """
    Split a comma-separated skills string (or a list) into a normalised set.
    Works on both Job.required_skills and parsed resume skill lists.
    """
    if not raw:
        return set()
    tokens = raw if isinstance(raw, list) else str(raw).split(',')
    return {_normalise_skill(t) for t in tokens if t.strip()}


_KNOWN_SKILLS = [
    'python', 'django', 'flask', 'fastapi', 'javascript', 'typescript',
    'react', 'vue', 'angular', 'node.js', 'nodejs', 'express',
    'html', 'css', 'tailwind', 'bootstrap',
    'sql', 'mysql', 'postgresql', 'sqlite', 'mongodb', 'redis',
    'java', 'spring', 'spring boot', 'hibernate',
    'c', 'c++', 'c#', '.net', 'asp.net',
    'php', 'laravel', 'ruby', 'rails',
    'go', 'golang', 'rust', 'scala', 'kotlin', 'swift',
    'git', 'github', 'gitlab', 'bitbucket',
    'docker', 'kubernetes', 'terraform', 'ansible',
    'aws', 'azure', 'gcp', 'linux', 'bash',
    'rest', 'rest api', 'graphql', 'grpc',
    'machine learning', 'deep learning', 'tensorflow', 'pytorch',
    'pandas', 'numpy', 'scikit-learn', 'opencv',
    'selenium', 'pytest', 'jest', 'junit',
    'jira', 'agile', 'scrum', 'ci/cd',
    'excel', 'powerbi', 'tableau',
    'business analysis', 'stakeholder management',
    'postman', 'jmeter', 'drf',
]


def _scan_skills_from_text(text: str) -> set:
    """Return the subset of _KNOWN_SKILLS found in text (whole-token match)."""
    if not text:
        return set()
    lower = text.lower()
    found = set()
    for kw in _KNOWN_SKILLS:
        pattern = r'(?<![a-z0-9])' + re.escape(kw) + r'(?![a-z0-9])'
        if re.search(pattern, lower):
            found.add(kw)
    return found


def _build_candidate_skills(extracted_text: str, parsed_data) -> set:
    """
    Two-layer candidate skill set:
      Layer 1 - parsed_data['skills'] (Gemini parse, most precise)
      Layer 2 - keyword scan of extracted_text (fallback when parse is None)
    Both layers are always merged.
    """
    skills = set()
    if parsed_data and parsed_data.get('skills'):
        skills |= _skill_set_from_text(parsed_data['skills'])
    if extracted_text:
        skills |= _scan_skills_from_text(extracted_text)
    return skills


def _build_recommendation(match_pct: int, missing: list) -> str:
    """Generate a short human-readable recommendation string."""
    if match_pct == 100:
        return "Excellent match. All required skills present."
    top_missing = ", ".join(missing[:3])
    if match_pct >= 75:
        return f"Strong match. Consider learning: {top_missing}." if missing else "Strong match."
    if match_pct >= 50:
        return f"Good match. Learn {top_missing} to improve your chances." if missing else "Good match."
    if match_pct >= 25:
        return f"Partial match. Key missing skills: {top_missing}." if missing else "Partial match."
    return "Low match. Significant skill gap for this role."


def match_resume_with_job_python(
    extracted_text: str,
    job_data: dict,
    parsed_data=None,
) -> dict:
    """
    Pure-Python ATS engine -- zero Gemini calls.

    Algorithm
    ---------
    1. Build candidate skill set from parsed_data['skills'] + keyword scan of
       extracted_text (two-layer: works with or without Gemini parsing).
    2. Build required skill set from job_data['required_skills'].
       Falls back to scanning job_data['description'] when field is blank.
    3. matched  = candidate intersection required
    4. missing  = required minus candidate
    5. match_percentage = round(len(matched) / len(required) * 100)
    6. Short recommendation generated from score and missing list.

    Return shape is identical to match_resume_with_job() so the API contract
    and frontend are unchanged.
    """
    title   = job_data.get('title', 'this role')
    company = job_data.get('company', '')

    print(f"[PythonATS] Matching: {title} @ {company}", flush=True)

    # Candidate skills
    candidate_skills = _build_candidate_skills(extracted_text, parsed_data)
    print(f"[PythonATS] Candidate skills ({len(candidate_skills)}): "
          f"{sorted(candidate_skills)[:10]}", flush=True)

    # Required skills
    required_skills = _skill_set_from_text(job_data.get('required_skills', ''))
    if not required_skills:
        required_skills = _scan_skills_from_text(job_data.get('description', ''))
        print(f"[PythonATS] required_skills blank -- "
              f"scanned description, found {len(required_skills)}", flush=True)
    print(f"[PythonATS] Required skills ({len(required_skills)}): "
          f"{sorted(required_skills)[:10]}", flush=True)

    # Compute match
    if required_skills:
        matched = sorted(candidate_skills & required_skills)
        missing = sorted(required_skills - candidate_skills)
        pct     = round(len(matched) / len(required_skills) * 100)
    else:
        matched = []
        missing = []
        pct     = 0

    recommendation = _build_recommendation(pct, missing)

    print(f"[PythonATS] match_percentage={pct}%  "
          f"matched={matched[:5]}  missing={missing[:5]}", flush=True)

    return {
        "match_percentage":     pct,
        "matched_skills":       matched,
        "missing_skills":       missing,
        "candidate_strengths":  matched[:5],
        "candidate_weaknesses": missing[:5],
        "recommendation":       recommendation,
    }
