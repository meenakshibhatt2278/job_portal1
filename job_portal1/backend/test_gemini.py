"""
Run this once to verify your Gemini API key works and discover available models.

Usage (from backend/ directory):
    python test_gemini.py
"""
import os
import sys
from pathlib import Path
from dotenv import load_dotenv

ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(ENV_PATH, override=True)

api_key = os.environ.get("GEMINI_API_KEY", "").strip()

print("=" * 55)
print(f"ENV path      : {ENV_PATH}")
print(f"ENV exists    : {ENV_PATH.exists()}")
print(f"API key length: {len(api_key)}")
print(f"Key prefix    : {api_key[:12] if api_key else '(empty)'}")
print("=" * 55)

if not api_key:
    print("❌  GEMINI_API_KEY is empty. Set it in backend/.env")
    sys.exit(1)

if not api_key.startswith("AIza"):
    print("❌  Key does not start with 'AIza'.")
    print("    This does NOT look like a Gemini API key.")
    print("    Get a real key from: https://aistudio.google.com/app/apikey")
    sys.exit(1)

import google.generativeai as genai
genai.configure(api_key=api_key)

print("\nListing available Gemini models...")
try:
    models = list(genai.list_models())
    generative = [m.name for m in models if "generateContent" in m.supported_generation_methods]
    print("Models that support generateContent:")
    for m in generative:
        print(f"  {m}")
except Exception as e:
    print(f"❌  Could not list models: {type(e).__name__}: {e}")
    sys.exit(1)

# Pick the best available flash model
preferred = [
    "models/gemini-2.0-flash",
    "models/gemini-1.5-flash",
    "models/gemini-1.5-flash-latest",
    "models/gemini-pro",
]
chosen = next((m for m in preferred if m in generative), generative[0] if generative else None)
if not chosen:
    print("❌  No usable model found.")
    sys.exit(1)

print(f"\n✓  Best available model: {chosen}")
print("\nSending test prompt...")
try:
    model    = genai.GenerativeModel(model_name=chosen)
    response = model.generate_content('Reply with exactly: {"status": "ok"}')
    print(f"✓  Response: {response.text.strip()}")
    print("\n✅  Gemini API is working correctly.")
    print(f"    Use model name: {chosen}")
except Exception as e:
    print(f"❌  Test call failed: {type(e).__name__}: {e}")
    sys.exit(1)
