const API = "http://localhost:5000";

async function getPageText() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => document.body.innerText
    });

    return results[0].result;
}

function getSelectedLang() {
    const sel = document.getElementById("langSelect").value;
    if (sel === "custom") {
        const v = document.getElementById("customLang").value.trim();
        return v || "de";
    }
    return sel || "de";
}

function renderHistory() {
    const raw = localStorage.getItem("translation_history");
    const list = raw ? JSON.parse(raw) : [];
    const el = document.getElementById("history");
    el.innerHTML = "";
    if (list.length === 0) {
        el.innerText = "No history yet";
        return;
    }

    list.slice().reverse().forEach(item => {
        const div = document.createElement("div");
        div.style.borderBottom = "1px solid #e0e0e0";
        div.style.padding = "6px 2px";
        div.innerHTML = `<b>${item.lang}</b>: ${item.translated}<div style=\"color:#444;font-size:12px;word-break:break-word;\">${item.orig}</div>`;
        el.appendChild(div);
    });
}

function pushHistory(orig, translated, lang) {
    const raw = localStorage.getItem("translation_history");
    const list = raw ? JSON.parse(raw) : [];
    list.push({ orig, translated, lang, t: Date.now() });
    if (list.length > 50) list.shift();
    localStorage.setItem("translation_history", JSON.stringify(list));
    renderHistory();
}

document.addEventListener("DOMContentLoaded", () => {
    const sel = document.getElementById("langSelect");
    const custom = document.getElementById("customLang");

    const savedLang = localStorage.getItem("lang");
    const savedCustom = localStorage.getItem("customLang");
    if (savedLang) {
        if ([...sel.options].some(o => o.value === savedLang)) {
            sel.value = savedLang;
        } else {
            sel.value = "custom";
            custom.style.display = "block";
            custom.value = savedCustom || savedLang;
        }
    }

    sel.addEventListener("change", () => {
        const show = sel.value === "custom";
        custom.style.display = show ? "block" : "none";
    });

    renderHistory();
});

// 🔹 Summarize
document.getElementById("summarizeBtn").addEventListener("click", async () => {
    const text = await getPageText();

    const res = await fetch(`${API}/summarize`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ text })
    });

    const data = await res.json();
    document.getElementById("output").innerText = data.summary || data.error;
});

// 🔹 Translate Selected Text
document.getElementById("translateBtn").addEventListener("click", async () => {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });

    const results = await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: () => window.getSelection().toString()
    });

    const selectedText = results[0].result;
    if (!selectedText) {
        document.getElementById("output").innerText = "No text selected";
        return;
    }

    const targetLang = getSelectedLang();

    const res = await fetch(`${API}/translate`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ text: selectedText, target: targetLang })
    });

    const data = await res.json();
    const out = data.translated_text || data.error || "No response";
    document.getElementById("output").innerText = out;

    if (data.translated_text) {
        if (document.getElementById("langSelect").value === "custom") {
            localStorage.setItem("customLang", document.getElementById("customLang").value.trim());
            localStorage.setItem("lang", document.getElementById("customLang").value.trim());
        } else {
            localStorage.setItem("lang", document.getElementById("langSelect").value);
        }

        pushHistory(selectedText, data.translated_text, targetLang);
    }
});

// 🔹 Extract Emails
document.getElementById("extractBtn").addEventListener("click", async () => {
    const text = await getPageText();

    const res = await fetch(`${API}/extract`, {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ text })
    });

    const data = await res.json();
    document.getElementById("output").innerText = (data.emails || []).join("\n") || "No emails found";
});