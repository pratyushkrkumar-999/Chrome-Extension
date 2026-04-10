from flask import Flask, request, jsonify
from transformers import pipeline
from deep_translator import GoogleTranslator
import re

app = Flask(__name__)

# Load summarization model (runs once)
# Some transformer versions may not register the "summarization" task.
# Try the standard summarization pipeline first, fall back to a text2text model.
try:
    summarizer = pipeline("summarization")
    _SUMMARY_KEY = "summary_text"
except Exception:
    try:
        # fallback: try a text2text pipeline if available
        summarizer = pipeline("text2text-generation", model="t5-small")
        _SUMMARY_KEY = "generated_text"
    except Exception:
        # If pipelines are not available in this transformers build,
        # fall back to a lightweight extractive summarizer.
        summarizer = None
        _SUMMARY_KEY = None

def _simple_summarize(text, max_sentences=3):
    # Naive extractive summarizer: return first few sentences.
    s = text.strip()
    if not s:
        return ""
    # split on sentence-ending punctuation
    parts = re.split(r'(?<=[\.\!?])\s+', s)
    if len(parts) <= max_sentences:
        return ' '.join(parts)
    return ' '.join(parts[:max_sentences])

@app.route("/")
def home():
    return "Smart Context Assistant API Running 🚀"

# 🔹 Summarize text
@app.route("/summarize", methods=["POST"])
def summarize():
    data = request.json
    text = data.get("text", "")

    if not text:
        return jsonify({"error": "No text provided"}), 400

    try:
        # If transformer pipelines are unavailable, use the simple fallback.
        if summarizer is None:
            out = _simple_summarize(text, max_sentences=3)
            return jsonify({"summary": out})

        summary = summarizer(
            text[:1000],
            max_length=120,
            min_length=30,
            do_sample=False
        )

        # Normalize output for different pipeline types
        out = None
        if isinstance(summary, list) and len(summary) > 0:
            first = summary[0]
            if isinstance(first, dict):
                out = first.get(_SUMMARY_KEY) or first.get("summary_text") or first.get("generated_text")
            else:
                out = str(first)
        else:
            out = str(summary)

        return jsonify({"summary": out})
    except Exception as e:
        return jsonify({"error": str(e)})

# 🔹 Translate text
@app.route("/translate", methods=["POST"])
def translate():
    data = request.json
    text = data.get("text", "")
    target = data.get("target", "de")  # de = German

    if not text:
        return jsonify({"error": "No text provided"}), 400

    try:
        translated = GoogleTranslator(
            source='auto', 
            target=target
        ).translate(text)

        return jsonify({"translated_text": translated})
    except Exception as e:
        return jsonify({"error": str(e)})

# 🔹 Extract emails
@app.route("/extract", methods=["POST"])
def extract():
    data = request.json
    text = data.get("text", "")

    emails = re.findall(r'\S+@\S+', text)

    return jsonify({"emails": emails})


if __name__ == "__main__":
    app.run(debug=True)