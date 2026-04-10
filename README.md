# Smart Context Assistant

A small Chrome extension + Flask API that summarizes page text, translates selected text to any language (via Google Translate), and extracts emails from a page.

## Features
- Summarize page text (uses transformers if available; falls back to a simple extractive summarizer).
- Translate selected text to any ISO language code (dropdown + custom code).
- Extract emails from the current page.
- Stores recent translations in popup history and persists last-chosen language.

## Project structure
- `app.py` — Flask backend (endpoints: `/`, `/summarize`, `/translate`, `/extract`)
- `extension/`
  - `popup.html` — extension popup UI
  - `popup.js` — popup logic (calls backend)
  - `style.css` — popup styles
  - `manifest.json` — Chrome extension manifest
  - `content.js` — (empty placeholder)

## Requirements
- Python 3.8+
- Pip packages:
  - `flask`
  - `deep-translator`
  - `transformers` (optional; required for model-based summarization)
  - `torch` (if using transformer models locally)

Install deps:

```powershell
pip install flask deep-translator transformers torch
```

## Run backend

```powershell
cd "c:\Users\Pratyush\OneDrive\Documents\eag_v3\First_Assignment"
python app.py
```

Server runs at: `http://127.0.0.1:5000`

## Load extension in Chrome
1. Open `chrome://extensions/` in Chrome.
2. Enable **Developer mode** (top-right).
3. Click **Load unpacked** and select the `extension` folder:
   `c:\Users\Pratyush\OneDrive\Documents\eag_v3\First_Assignment\extension`
4. Pin the extension icon (optional), click it to open the popup.

## Usage
- Open any webpage with selectable text.
- Select text on the page.
- Open the extension popup, choose a language (or “Custom code...” and enter a language code like `hi`, `kn`, `es`), then click **Translate Selection**.
- Click **Summarize Page** to summarize page content.
- Click **Extract Emails** to list emails.

## Test endpoints (PowerShell)
Translate:

```powershell
Invoke-RestMethod -Uri http://127.0.0.1:5000/translate -Method Post -Body (@{text='Hello'; target='hi'} | ConvertTo-Json) -ContentType 'application/json'
```
Summarize:

```powershell
Invoke-RestMethod -Uri http://127.0.0.1:5000/summarize -Method Post -Body (@{text='Long text here'} | ConvertTo-Json) -ContentType 'application/json'
```

## Troubleshooting
- If translation/summarization fails: ensure `python app.py` is running and not blocked by firewall.
- If summarization raises transformer errors, the app falls back to a simple summarizer; to enable model-based summarization, install a compatible `transformers` version and model or set `HF_TOKEN` to speed downloads.
- If popup shows old behavior after edits: reload the extension on `chrome://extensions/`.

## Notes
- `GoogleTranslator` supports any language available on Google Translate; use valid ISO language codes for custom entries.
- I can pin a specific summarization model (e.g., `facebook/bart-large-cnn`) if you want higher-quality summaries.

## Demo
Please add your demo video link here (YouTube unlisted / Google Drive / Streamable). Example:

- Video: https://youtu.be/your-demo-link
- Timestamps:
  - 0:00 Start
  - 0:18 Translate → Hindi
  - 0:50 Summarize
  - 1:20 History

Add the link and I can commit it for you.
