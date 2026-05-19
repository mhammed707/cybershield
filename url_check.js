// Remove the api.js import since we don't use it anymore
// import { fetchAnalysisId, fetchAnalysisResult } from './api.js';

// Audio player state 
let currentAudio = null;

async function checkUrl() {
  const url = document.getElementById("urlInput").value.trim();
  const resultDiv = document.getElementById("result");
  const lang = document.getElementById("languageSelect")?.value || "ar";
  
  const t = {
    ar: {
      empty_url: "<p class='error-text'>⚠️ يرجى إدخال رابط للتحقق منه.</p>",
      loading: "<p class='loading-text'>⏳ جاري الفحص... يرجى الانتظار</p>",
      server_error: "حدث خطأ أثناء الفحص:",
      malicious_txt: "الرابط خبيث — لا تفتحه!",
      suspicious_txt: "الرابط مشبوه — تعامل بحذر.",
      safe_txt: "الرابط يبدو آمناً.",
      malicious_rec: "خطير جداً! تم تصنيف هذا الرابط كتهديد صريح. أغلق الصفحة فوراً.",
      suspicious_rec: "ينصح بعدم التفاعل مع هذا الرابط أو إدخال أي معلومات حساسة.",
      safe_rec: "الرابط يبدو آمناً، ولكن توخَّ الحذر دائماً عند إدخال بياناتك.",
      ai_safety: "نسبة الأمان (AI)",
      vt_label: "VirusTotal",
      vt_labels: { malicious: '⛔ خبيث', suspicious: '⚠️ مشبوه', safe: '✅ آمن' },
      vt_detail: "{m} خبيث · {s} مشبوه · من {t} محرك",
      security_checks: "🛡️ فحوصات الأمان",
      checks_passed: "{p}/{t} ناجح",
      risk_indicator: "📊 مؤشر الخطورة",
      risk_labels: { low: "منخفض", medium: "متوسط", high: "مرتفع" },
      recommendation: "🔐 التوصية الأمنية:",
      listen_btn: "🔊 استماع للنتيجة"
    },
    en: {
      empty_url: "<p class='error-text'>⚠️ Please enter a URL to check.</p>",
      loading: "<p class='loading-text'>⏳ Scanning... Please wait</p>",
      server_error: "An error occurred during scanning:",
      malicious_txt: "Malicious URL — Do not open!",
      suspicious_txt: "Suspicious URL — Proceed with caution.",
      safe_txt: "The URL appears safe.",
      malicious_rec: "Extremely dangerous! This link is explicitly flagged as a threat. Close the page immediately.",
      suspicious_rec: "It is advised not to interact with this link or enter any sensitive information.",
      safe_rec: "The link appears safe, but always exercise caution when entering personal data.",
      ai_safety: "AI Safety Score",
      vt_label: "VirusTotal",
      vt_labels: { malicious: '⛔ Malicious', suspicious: '⚠️ Suspicious', safe: '✅ Safe' },
      vt_detail: "{m} malicious · {s} suspicious · out of {t} engines",
      security_checks: "🛡️ Security Checks",
      checks_passed: "{p}/{t} passed",
      risk_indicator: "📊 Risk Indicator",
      risk_labels: { low: "Low", medium: "Medium", high: "High" },
      recommendation: "🔐 Security Recommendation:",
      listen_btn: "🔊 Listen to Result"
    }
  };

  const txt = t[lang] || t['ar'];
  const isEn = lang === 'en';
  
  if (!url) {
    resultDiv.innerHTML = txt.empty_url;
    return;
  }

  resultDiv.innerHTML = txt.loading;
  
  try {
    const response = await fetch('/api/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ url: url })
    });
    
    if (!response.ok) throw new Error(`${txt.server_error} ${response.status}`);
    
    const data = await response.json();
    resultDiv.innerHTML = buildCard(data, lang, txt);
    
    // Setup Audio
    setupAudio(data, lang, txt, resultDiv);

  } catch (error) {
    console.error("Error checking URL:", error);
    resultDiv.innerHTML = `<p class='error-text'>❌ ${txt.server_error} ${error.message}</p>`;
  }
}

function buildCard(data, lang, txt) {
  const isEn = lang === 'en';
  const textDir = isEn ? "ltr" : "rtl";
  const alignDir = isEn ? "left" : "right";

  const verdict = data.final_verdict || 'suspicious';
  const ai      = data.ai || { score: data.probability || 0, label: data.prediction || '' };
  const vt      = data.virustotal || {};
  const an      = data.analysis || {};
  const checks  = an.checks || [];
  const risk    = an.risk_score ?? 0;
  const meta    = an.scan_meta || {};

  const cfg = {
    malicious:  { icon: '⛔', text: txt.malicious_txt,  cls: 'verdict-malicious',  color: '#c0392b', rec: txt.malicious_rec },
    suspicious: { icon: '⚠️', text: txt.suspicious_txt, cls: 'verdict-suspicious', color: '#e67e22', rec: txt.suspicious_rec },
    safe:       { icon: '✅', text: txt.safe_txt,       cls: 'verdict-safe',       color: '#27ae60', rec: txt.safe_rec },
  };
  const c = cfg[verdict] || cfg.suspicious;
  const barColor  = ai.score > 60 ? '#27ae60' : ai.score >= 40 ? '#e67e22' : '#c0392b';
  const riskColor = risk <= 30 ? '#27ae60' : risk <= 60 ? '#e67e22' : '#c0392b';

  let vtHTML = '';
  if (vt.vt_available) {
    let vtText = txt.vt_detail.replace('{m}', vt.malicious).replace('{s}', vt.suspicious).replace('{t}', vt.total_engines);
    vtHTML = `
      <hr class="divider"/>
      <div class="detail-row"><span class="detail-label">${txt.vt_label}</span><span class="detail-value">${txt.vt_labels[vt.vt_label] || '❓'}</span></div>
      <div class="detail-row"><span class="detail-label">&nbsp;</span><span class="detail-value detail-small">${vtText}</span></div>`;
  }

  const passed = checks.filter(ch => ch.passed).length;
  let checksHTML = '';
  if (checks.length) {
    let passedText = txt.checks_passed.replace('{p}', passed).replace('{t}', checks.length);
    checksHTML = `
      <hr class="divider"/>
      <div style="font-size:.82rem;font-weight:700;color:#0dcaf0;margin-bottom:6px; display: flex; justify-content: space-between;">
        <span>${txt.security_checks}</span>
        <span style="color:${passed===checks.length?'#27ae60':'#e67e22'}">${passedText}</span>
      </div>
      ${checks.map(ch => {
        const name = isEn ? ch.name_en : ch.name_ar;
        const detail = isEn ? ch.detail_en : ch.detail_ar;
        return `<div style="display:flex;align-items:center;gap:8px;padding:4px 0;font-size:.8rem;">
          <span>${ch.passed?'✅':'❌'}</span>
          <span style="color:#ccc;min-width:100px;">${name}</span>
          <span style="color:${ch.passed?'#6bcb77':'#ff6b6b'};font-size:.78rem;">${detail}</span>
        </div>`;
      }).join('')}`;
  }

  const riskLabel = risk<=30 ? txt.risk_labels.low : risk<=60 ? txt.risk_labels.medium : txt.risk_labels.high;
  const riskHTML = `
    <hr class="divider"/>
    <div style="display:flex;justify-content:space-between;margin-bottom:4px;">
      <span style="font-size:.82rem;color:#adb5bd;">${txt.risk_indicator}</span>
      <span style="font-weight:bold;color:${riskColor};">${risk}/100 — ${riskLabel}</span>
    </div>
    <div class="score-track"><div class="score-fill" style="width:${risk}%;background:${riskColor}"></div></div>`;

  const recHTML = `
    <div style="margin-top:12px;padding:10px;background:rgba(0,0,0,0.2);border-radius:8px;border-${isEn?'left':'right'}:4px solid ${c.color}; text-align: ${alignDir};">
      <div style="font-size:.75rem;font-weight:bold;color:${c.color};">${txt.recommendation}</div>
      <div style="font-size:.82rem;color:#fff;">${c.rec}</div>
    </div>`;

  const metaHTML = meta.scan_id ? `<div style="padding:6px 14px;background:rgba(0,0,0,0.3);border-radius:14px 14px 0 0;font-size:.7rem;color:#8e99a4;display:flex;justify-content:space-between; flex-direction: ${isEn?'row':'row-reverse'};">
    <span>Scan ID: ${meta.scan_id}</span><span>${meta.timestamp}</span></div>` : '';

  return `
    <div class="result-card ${c.cls}" style="direction: ${textDir}; text-align: ${alignDir};">
      ${metaHTML}
      <div class="verdict-badge" style="${meta.scan_id?'border-radius:0;':''}; flex-direction: ${isEn?'row':'row'}; justify-content: flex-start;">${c.icon} ${c.text}</div>
      <div class="result-details">
        <div class="detail-row"><span class="detail-label">${txt.ai_safety}</span><span class="detail-value">${ai.score.toFixed(1)}%</span></div>
        <div class="score-track"><div class="score-fill" style="width:${ai.score}%;background:${barColor}"></div></div>
        ${vtHTML}
        ${checksHTML}
        ${riskHTML}
        ${recHTML}
      </div>
    </div>`;
}

function setupAudio(data, lang, txt, resultDiv) {
  const verdict = data.final_verdict || 'suspicious';
  const aiScore = data.ai.score.toFixed(1);
  let audioText = "";
  
  if (lang === 'en') {
    audioText = `The analysis is complete. ${verdict === 'malicious' ? 'This URL is Malicious!' : verdict === 'suspicious' ? 'This URL is suspicious.' : 'The URL appears safe.'} The AI safety score is ${aiScore} percent.`;
  } else {
    audioText = `تم الانتهاء من الفحص. ${verdict === 'malicious' ? 'الرابط خبيث!' : verdict === 'suspicious' ? 'الرابط مشبوه.' : 'الرابط آمن.'} نسبة أمان الذكاء الاصطناعي هي ${aiScore} بالمائة.`;
  }

  // Add audio controls
  const audioContainer = document.createElement("div");
  audioContainer.className = "audio-container";
  audioContainer.style.textAlign = "center";
  
  const playBtn = document.createElement("button");
  playBtn.innerHTML = txt.listen_btn;
  playBtn.style.padding = "8px 16px";
  playBtn.style.borderRadius = "20px";
  playBtn.style.border = "none";
  playBtn.style.cursor = "pointer";
  playBtn.style.background = "#fff";
  playBtn.style.color = "#3b3b4f";
  playBtn.style.fontWeight = "bold";
  playBtn.style.marginTop = "15px";
  playBtn.style.boxShadow = "0 2px 5px rgba(0,0,0,0.2)";
  
  playBtn.onclick = () => {
    if (window.isMuted) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(audioText);
    utterance.lang = lang;
    window.speechSynthesis.speak(utterance);
  };
  
  audioContainer.appendChild(playBtn);
  resultDiv.appendChild(audioContainer);
  
  // Auto-play if not muted
  if (!window.isMuted) {
    setTimeout(() => playBtn.click(), 500);
  }
}

window.checkUrl = checkUrl;