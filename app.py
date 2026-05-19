import os
import time
import base64
import requests
import math
import hashlib
import uuid
from datetime import datetime, timezone
from urllib.parse import urlparse
from flask import Flask, render_template, request, jsonify, send_from_directory, url_for
import joblib
import re
from flask_cors import CORS
from gtts import gTTS

# ─── Base directory (always resolves relative to app.py location) ────────────
BASE_DIR = os.path.dirname(os.path.abspath(__file__))

app = Flask(__name__)
CORS(app)

# ─── Text-to-Speech Config ────────────────────────────────────────────────────
AUDIO_FOLDER = os.path.join(app.static_folder, "audio_files")
os.makedirs(AUDIO_FOLDER, exist_ok=True)
speech_cache = {}

# ─── VirusTotal Config ────────────────────────────────────────────────────────
VIRUSTOTAL_API_KEY = "98b00bd1b06d76a358b26bfb9e793ccce3b7689aa4312333924d5a1e9a7ad1e2"
VT_SCAN_URL   = "https://www.virustotal.com/api/v3/urls"
VT_REPORT_URL = "https://www.virustotal.com/api/v3/urls/{id}"

# ─── Google Drive vectorizer ──────────────────────────────────────────────────
VECTOR_FILE_ID   = "1vYmOBtA0U6xMr-h0VG4jWhENgolex8wL"
VECTOR_FILE_PATH = os.path.join(BASE_DIR, "tfidf_vectorizer_lr.pkl")

def download_vectorizer():
    if not os.path.exists(VECTOR_FILE_PATH):
        print("📥 Downloading vectorizer...")
        url = f"https://drive.google.com/uc?export=download&id={VECTOR_FILE_ID}"
        response = requests.get(url)
        with open(VECTOR_FILE_PATH, "wb") as f:
            f.write(response.content)
        print("✅ Download complete.")

download_vectorizer()

model      = joblib.load(os.path.join(BASE_DIR, "logistic_regression_phishing_model.pkl"))
vectorizer = joblib.load(VECTOR_FILE_PATH)

# ─── URL cleaning ─────────────────────────────────────────────────────────────
def clean_url(url):
    url = url.lower()
    url = re.sub(r'https?:\/\/', '', url)
    url = re.sub(r'www\d*\.', '', url)
    url = re.sub(r':\d+', '', url)
    url = re.sub(r'[\?#].*', '', url)
    url = re.sub(r'[^a-z0-9\-\.\/]', ' ', url)
    url = re.sub(r'\s+', ' ', url)
    return url.strip()

# ─── Advanced URL Analysis Engine ─────────────────────────────────────────────
def _calc_entropy(text):
    """Shannon entropy — higher = more random = more suspicious."""
    if not text:
        return 0.0
    freq = {}
    for c in text:
        freq[c] = freq.get(c, 0) + 1
    length = len(text)
    return -sum((cnt / length) * math.log2(cnt / length) for cnt in freq.values())

def analyze_url_deep(raw_url):
    """
    Professional-grade URL analysis.
    Returns a dict with: url_info, checks, sensitive_words, risk_score, scan_meta
    """
    parsed = urlparse(raw_url if '://' in raw_url else f'http://{raw_url}')
    domain = parsed.hostname or parsed.path.split('/')[0]
    path   = parsed.path or '/'

    # ── 1. URL Info ──────────────────────────────────────────────
    url_info = {
        "domain":       domain,
        "scheme":       parsed.scheme or "http",
        "path":         path,
        "path_depth":   len([p for p in path.split('/') if p]),
        "url_length":   len(raw_url),
        "has_https":    raw_url.lower().startswith("https"),
        "query_params": len(parsed.query.split('&')) if parsed.query else 0,
    }

    # ── 2. Security Checks ───────────────────────────────────────
    entropy = round(_calc_entropy(domain), 2)
    checks = []

    # HTTPS
    checks.append({
        "name_ar": "تشفير SSL/TLS",       "name_en": "SSL/TLS Encryption",
        "passed":  url_info["has_https"],
        "detail_ar": "يستخدم HTTPS ✓" if url_info["has_https"] else "لا يستخدم HTTPS ✗",
        "detail_en": "Uses HTTPS ✓"     if url_info["has_https"] else "No HTTPS ✗",
    })

    # Domain entropy
    ent_ok = entropy < 4.0
    checks.append({
        "name_ar": "عشوائية النطاق",      "name_en": "Domain Entropy",
        "passed":  ent_ok,
        "detail_ar": f"مستوى العشوائية: {entropy} {'(طبيعي)' if ent_ok else '(مرتفع — مريب)'}",
        "detail_en": f"Entropy: {entropy} {'(normal)' if ent_ok else '(high — suspicious)'}",
    })

    # URL length
    len_ok = url_info["url_length"] <= 75
    checks.append({
        "name_ar": "طول الرابط",           "name_en": "URL Length",
        "passed":  len_ok,
        "detail_ar": f"{url_info['url_length']} حرف {'(طبيعي)' if len_ok else '(طويل جداً)'}",
        "detail_en": f"{url_info['url_length']} chars {'(normal)' if len_ok else '(unusually long)'}",
    })

    # IP instead of domain
    uses_ip = bool(re.search(r'(\d{1,3}\.){3}\d{1,3}', domain or ''))
    checks.append({
        "name_ar": "استخدام عنوان IP",     "name_en": "IP Address Usage",
        "passed":  not uses_ip,
        "detail_ar": "يستخدم IP بدلاً من نطاق ✗" if uses_ip else "يستخدم اسم نطاق ✓",
        "detail_en": "Uses IP instead of domain ✗" if uses_ip else "Uses domain name ✓",
    })

    # Path depth
    depth_ok = url_info["path_depth"] <= 4
    checks.append({
        "name_ar": "عمق المسار",           "name_en": "Path Depth",
        "passed":  depth_ok,
        "detail_ar": f"{url_info['path_depth']} مستوى {'(طبيعي)' if depth_ok else '(عميق — مريب)'}",
        "detail_en": f"{url_info['path_depth']} levels {'(normal)' if depth_ok else '(deep — suspicious)'}",
    })

    # @ symbol
    has_at = '@' in raw_url
    checks.append({
        "name_ar": "رمز التضليل @",        "name_en": "Spoofing Symbol @",
        "passed":  not has_at,
        "detail_ar": "يحتوي @ (تضليل) ✗" if has_at else "لا يحتوي @ ✓",
        "detail_en": "Contains @ (spoofing) ✗" if has_at else "No @ symbol ✓",
    })

    # Subdomain count
    sub_count = len(domain.split('.')) - 2 if domain else 0
    sub_ok = sub_count <= 2
    checks.append({
        "name_ar": "النطاقات الفرعية",     "name_en": "Subdomains",
        "passed":  sub_ok,
        "detail_ar": f"{sub_count} نطاق فرعي {'(طبيعي)' if sub_ok else '(كثير — مريب)'}",
        "detail_en": f"{sub_count} subdomain(s) {'(normal)' if sub_ok else '(excessive)'}",
    })

    # Hyphens in domain
    hyph_count = (domain or '').count('-')
    hyph_ok = hyph_count <= 2
    checks.append({
        "name_ar": "واصلات النطاق",        "name_en": "Domain Hyphens",
        "passed":  hyph_ok,
        "detail_ar": f"{hyph_count} واصلة {'(طبيعي)' if hyph_ok else '(كثير — تزييف محتمل)'}",
        "detail_en": f"{hyph_count} hyphen(s) {'(normal)' if hyph_ok else '(potential spoofing)'}",
    })

    # ── 3. Sensitive Words ───────────────────────────────────────
    sensitive = ['login','verify','update','banking','secure','account',
                 'signin','password','confirm','wallet','paypal','suspend']
    found = [w for w in sensitive if w in raw_url.lower()]

    # ── 4. Risk Score (0-100, lower is safer) ────────────────────
    penalties = sum(1 for c in checks if not c["passed"])
    word_penalty = min(len(found) * 8, 25)
    risk_score = min(100, round(penalties * 12 + word_penalty + (entropy * 3 if entropy > 3.5 else 0)))

    # ── 5. Scan Metadata ─────────────────────────────────────────
    scan_id = hashlib.sha256(f"{raw_url}{time.time()}".encode()).hexdigest()[:16].upper()
    scan_meta = {
        "scan_id":    f"PH-{scan_id}",
        "timestamp":  datetime.now(timezone.utc).strftime("%Y-%m-%d %H:%M:%S UTC"),
        "engine_ver": "2.1.0",
    }

    return {
        "url_info":        url_info,
        "checks":          checks,
        "sensitive_words": found,
        "risk_score":      risk_score,
        "scan_meta":       scan_meta,
    }# ─── AI Model prediction ──────────────────────────────────────────────────────
def get_ai_verdict(raw_url):
    """
    Returns:
        prediction : 'phishing' | 'legit'
        ai_score   : float 0-100  (نسبة أمان المودل — كلما أعلى كلما أأمن)
    """
    cleaned    = clean_url(raw_url)
    X          = vectorizer.transform([cleaned])
    prediction = model.predict(X)[0]
    # predict_proba[0][1] = احتمال كون الرابط legit
    ai_score   = round(float(model.predict_proba(X)[0][1]) * 100, 2)
    label      = "legit" if prediction == 1 else "phishing"
    return label, ai_score

# ─── VirusTotal scan ─────────────────────────────────────────────────────────
def get_virustotal_verdict(raw_url):
    """
    Returns dict:
        vt_available   : bool
        malicious      : int
        suspicious     : int
        harmless       : int
        undetected     : int
        total_engines  : int
        vt_label       : 'malicious' | 'suspicious' | 'safe' | 'unknown'
        permalink      : str
    """
    if not VIRUSTOTAL_API_KEY:
        return {"vt_available": False, "vt_label": "unknown"}

    headers = {"x-apikey": VIRUSTOTAL_API_KEY}

    try:
        # Step 1 — submit URL for scanning
        resp = requests.post(
            VT_SCAN_URL,
            headers=headers,
            data={"url": raw_url},
            timeout=10
        )
        if resp.status_code != 200:
            return {"vt_available": False, "vt_label": "unknown",
                    "error": f"VT submit error {resp.status_code}"}

        analysis_id = resp.json()["data"]["id"]

        # Step 2 — poll for results (max 3 attempts, 3 s apart)
        url_id = base64.urlsafe_b64encode(raw_url.encode()).decode().rstrip("=")
        report_url = VT_REPORT_URL.format(id=url_id)

        stats = None
        for _ in range(3):
            time.sleep(3)
            r = requests.get(report_url, headers=headers, timeout=10)
            if r.status_code == 200:
                attr  = r.json()["data"]["attributes"]
                stats = attr.get("last_analysis_stats", {})
                permalink = f"https://www.virustotal.com/gui/url/{url_id}"
                break

        if not stats:
            return {"vt_available": False, "vt_label": "unknown",
                    "error": "VT analysis not ready"}

        malicious  = stats.get("malicious", 0)
        suspicious = stats.get("suspicious", 0)
        harmless   = stats.get("harmless", 0)
        undetected = stats.get("undetected", 0)
        total      = malicious + suspicious + harmless + undetected

        # تحديد حكم VT
        if malicious >= 3:
            vt_label = "malicious"
        elif malicious >= 1 or suspicious >= 2:
            vt_label = "suspicious"
        else:
            vt_label = "safe"

        return {
            "vt_available":  True,
            "malicious":     malicious,
            "suspicious":    suspicious,
            "harmless":      harmless,
            "undetected":    undetected,
            "total_engines": total,
            "vt_label":      vt_label,
            "permalink":     permalink
        }

    except Exception as e:
        return {"vt_available": False, "vt_label": "unknown", "error": str(e)}

# ─── Combined verdict ─────────────────────────────────────────────────────────
def combine_verdict(ai_label, ai_score, vt_info):
    """
    دمج حكم الـ AI مع حكم VirusTotal في قرار نهائي:
      - إذا VT قال malicious   → malicious  (بغض النظر عن AI)
      - إذا VT قال suspicious  → suspicious (بغض النظر عن AI)
      - إذا VT قال safe + AI آمن (score > 60) → safe
      - إذا VT غير متاح:
          * AI score > 60  → safe
          * AI score 40-60 → suspicious
          * AI score < 40  → malicious
    """
    vt_label = vt_info.get("vt_label", "unknown")

    if vt_info.get("vt_available"):
        if vt_label == "malicious":
            return "malicious"
        elif vt_label == "suspicious":
            return "suspicious"
        else:
            # VT safe — الآن نراجع AI
            if ai_score > 60:
                return "safe"
            elif ai_score >= 40:
                return "suspicious"
            else:
                return "malicious"
    else:
        # VT غير متاح — نعتمد على AI فقط
        if ai_score > 60:
            return "safe"
        elif ai_score >= 40:
            return "suspicious"
        else:
            return "malicious"

@app.route("/")
@app.route("/index.html")
def home():
    return render_template("index.html")

@app.route("/url_check.html")
def url_check():
    return render_template("url_check.html")

@app.route("/login.html")
def login():
    return render_template("login.html")

@app.route("/signup.html")
def signup():
    return render_template("signup.html")

@app.route("/about.html")
def about():
    return render_template("about.html")

@app.route("/contactus.html")
def contactus():
    return render_template("contactus.html")


@app.route("/email.html")
def email_check():
    return render_template("email.html")


@app.route("/assistant.html")
def assistant():
    return render_template("assistant.html")


# ─── Text-to-Speech Endpoint ─────────────────────────────────────────────────
@app.route("/convert", methods=["POST"])
def convert_text_to_speech():
    try:
        data = request.get_json()
        if not data or 'text' not in data:
            return jsonify({"error": "Text parameter is required"}), 400

        text = data.get("text")
        lang = data.get("language", "ar")

        cache_key = f"{text}_{lang}"
        if cache_key in speech_cache and os.path.exists(speech_cache[cache_key]):
            filename = os.path.basename(speech_cache[cache_key])
            file_url = url_for('serve_audio', filename=filename, _external=True)
            return jsonify({"file_url": file_url, "cached": True})

        filename = f"speech_{uuid.uuid4().hex}.mp3"
        file_path = os.path.join(AUDIO_FOLDER, filename)

        tts = gTTS(text=text, lang=lang, slow=False)
        tts.save(file_path)

        speech_cache[cache_key] = file_path
        file_url = url_for('serve_audio', filename=filename, _external=True)
        return jsonify({"file_url": file_url, "cached": False})
    except Exception as e:
        print(f"Error in text-to-speech conversion: {str(e)}")
        return jsonify({"error": str(e)}), 500


@app.route('/static/audio_files/<filename>')
def serve_audio(filename):
    return send_from_directory(AUDIO_FOLDER, filename)


@app.route("/api/predict", methods=["POST"])
def api_predict():
    data = request.get_json()
    if not data or "url" not in data:
        return jsonify({"error": "يرجى إرسال رابط بصيغة JSON {'url': 'your_url'}"}), 400

    raw_url = data["url"]

    # 1. AI Model
    ai_label, ai_score = get_ai_verdict(raw_url)

    # 2. VirusTotal (إذا كان API Key متاح)
    vt_info = get_virustotal_verdict(raw_url)

    # 3. Deep URL Analysis
    analysis = analyze_url_deep(raw_url)

    # 4. Combined verdict
    final_verdict = combine_verdict(ai_label, ai_score, vt_info)

    return jsonify({
        "url":           raw_url,
        "final_verdict": final_verdict,       # safe | suspicious | malicious
        "ai": {
            "label":     ai_label,            # legit | phishing
            "score":     ai_score             # 0-100 (نسبة الأمان)
        },
        "virustotal":    vt_info,
        "analysis":      analysis,
        # للتوافق مع الكود القديم
        "prediction":    ai_label,
        "probability":   ai_score
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 5000)))
