import threading
import os
import time
import json
import requests
import re
import numpy as np
import tensorflow as tf
from datetime import datetime
from flask import Flask, request, jsonify
from flask_cors import CORS
from werkzeug.utils import secure_filename
from tensorflow.keras.preprocessing import image as keras_image
from tensorflow.keras.applications.densenet import preprocess_input
from agent import alert_doctor, alert_patient  # ← Updated import
from gradcam import generate_gradcam
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

# --- SUPABASE CLOUD DATABASE ---
SUPABASE_URL = os.getenv("SUPABASE_URL", "")
SUPABASE_KEY = os.getenv("SUPABASE_KEY", "") # service_role key
supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY) if SUPABASE_URL else None

app = Flask(__name__)
CORS(app)

# --- CONFIGURATION ---
OPENROUTER_KEY = os.getenv("OPENROUTER_API_KEY")
GROQ_KEY       = os.getenv("GROQ_API_KEY")
MODEL_PATH     = "pulmosight_model.h5"
CLASSES        = ['Lung_Cancer', 'Normal', 'Pneumonia', 'Tuberculosis']
ALLOWED_EXTENSIONS = {'png', 'jpg', 'jpeg'}

# --- MOCK EMR (Electronic Medical Record) ---
# Maps case IDs to patient contact info for the split alert architecture
MOCK_EMR = {
    "default": {
        "name": "Demo Patient",
        "email": os.getenv("PATIENT_EMAIL", ""),
        "phone": os.getenv("PATIENT_PHONE", "")
    }
}

# --- ISO 13485 AUDIT LOGGER ---
def log_audit(action, details):
    entry = {"timestamp": datetime.now().isoformat(), "action": action, **details}
    try:
        if supabase:
            supabase.table("audit_logs").insert({
                "action": action,
                "case_id": details.get("case_id"),
                "details": entry
            }).execute()
        else:
            with open("audit_trail.json", "a") as f:
                f.write(json.dumps(entry) + "\n")
    except Exception as e:
        print(f"⚠️ Audit log failed: {e}")

print("────────────────────────────────────────────────")
print(f"🧠 STARTING PULMOSIGHT ENGINE (PRO VERSION)...")
print(f"   ⏱️  Boot Time : {datetime.now().strftime('%H:%M:%S')}")
model = None
try:
    model = tf.keras.models.load_model(MODEL_PATH, compile=False)
    print(f"   ✅ Model loaded: {MODEL_PATH}")
    if OPENROUTER_KEY:
        print(f"   🔑 OpenRouter  : configured (Tier 1)")
    if GROQ_KEY:
        print(f"   🔑 Groq API    : configured (Tier 2)")
    print("   🛡️  Safety net  : Lung_Cancer escalation @ >35%")
    print("   🔬 TTA views   : 5 augmented predictions per scan")
    print("   🔥 Grad-CAM    : Explainable AI enabled")
    print("   📧 Split Alerts: Doctor on scan → Patient on verify")
    print("   📋 ISO 13485   : Audit logging enabled")
    print("✅ SYSTEM READY. Listening on Port 5000.")
except Exception as e:
    print(f"❌ FATAL: Could not load model — {e}")
print("────────────────────────────────────────────────")


def predict_with_tta(img_path):
    """Test-Time Augmentation: 5 views averaged for stability."""
    img = keras_image.load_img(img_path, target_size=(224, 224))
    x = keras_image.img_to_array(img)
    views = np.array([
        x, np.fliplr(x), np.clip(x * 1.10, 0, 255),
        np.clip(x * 0.90, 0, 255), np.fliplr(np.clip(x * 1.05, 0, 255)),
    ])
    views = preprocess_input(views.copy())
    preds = model.predict(views, verbose=0)
    return np.mean(preds, axis=0)

@app.route('/analyze', methods=['POST'])
def analyze():
    timestamp = datetime.now().strftime('%H:%M:%S')
    print(f"\n[{timestamp}] 📥 New scan request received.")

    if model is None:
        return jsonify({"error": "Model not loaded"}), 500
    if 'image' not in request.files:
        return jsonify({"error": "No image file provided"}), 400

    f = request.files['image']
    if f.filename == '':
        return jsonify({"error": "No selected file"}), 400
        
    ext = f.filename.rsplit('.', 1)[1].lower() if '.' in f.filename else ''
    if ext not in ALLOWED_EXTENSIONS:
        return jsonify({"error": f"Invalid file type '.{ext}'. Please upload PNG or JPEG."}), 400

    filename = secure_filename(f.filename)
    path = os.path.join("temp", filename)
    f.save(path)

    # 1. DETECT DISEASE (TTA + Clinical Safety Net)
    try:
        avg_pred = predict_with_tta(path)
        print(f"📊 Raw Predictions: { {CLASSES[i]: f'{avg_pred[i]*100:.1f}%' for i in range(len(CLASSES))} }")

        top_idx     = np.argmax(avg_pred)
        top_conf    = float(np.max(avg_pred))
        disease     = CLASSES[top_idx]
        sorted_idx  = np.argsort(avg_pred)[::-1]
        second_idx  = sorted_idx[1]
        second_conf = float(avg_pred[second_idx])
        margin      = top_conf - second_conf
        cancer_prob = float(avg_pred[CLASSES.index('Lung_Cancer')])
        normal_prob = float(avg_pred[CLASSES.index('Normal')])

        # ── SMART OOD REJECTION GATEKEEPER ──
        # If the model is confused (top confidence < 60%) AND it sees almost no normal lung tissue (<5%),
        # it is highly likely an Out-Of-Distribution image (e.g., leg, skull, abdomen).
        if top_conf < 0.60 and normal_prob < 0.05:
            print(f"🚫 INVALID SCAN: Out-of-Distribution detected. Top: {top_conf*100:.1f}%, Normal: {normal_prob*100:.1f}%. Rejecting image.")
            if os.path.exists(path): os.remove(path)
            return jsonify({"error": "Invalid Scan: Image does not appear to be a valid Chest X-ray. Please upload a standard PA/AP chest radiograph."}), 400

        # ── CLINICAL SAFETY NET ──
        if cancer_prob > 0.35 and disease != 'Lung_Cancer':
            disease = 'Lung_Cancer'
            conf = round(cancer_prob * 100, 2)
            print(f"🚨 SAFETY OVERRIDE: Lung_Cancer detected at {conf}%")
        elif top_conf < 0.55 or margin < 0.15:
            conf = round(top_conf * 100, 2)
            print(f"⚠️  LOW CONFIDENCE: {disease} @ {conf}%")
        else:
            conf = round(top_conf * 100, 2)
            print(f"🎯 Result: {disease} @ {conf}%")
            
    except Exception as e:
        print(f"❌ Prediction error: {e}")
        if os.path.exists(path): os.remove(path)
        return jsonify({"error": f"Model Error: {str(e)}"}), 500

    # 2. GENERATE REPORT (Multi-Tier Architecture)
    report_en, report_hi = "", ""

    prompt = f"""
    Act as a highly experienced Senior Radiologist. Analyze this diagnosis: {disease}.
    Return ONLY a valid JSON object. Do NOT add markdown formatting.
    {{
        "trachea_en": "(Describe trachea/mediastinum findings)",
        "lungs_en": "(Describe lung/pleura opacities or clear fields)",
        "heart_en": "(Describe cardiac silhouette)",
        "impression_en": "(Clear definitive conclusion)",
        "recommendation_en": "(Actionable next steps)",
        "trachea_hi": "(Hindi translation of trachea)",
        "lungs_hi": "(Hindi translation of lungs)",
        "heart_hi": "(Hindi translation of heart)",
        "impression_hi": "(Hindi translation of impression)",
        "recommendation_hi": "(Hindi translation of recommendation)"
    }}
    """

    def format_reports(data):
        en = (f"RADIOLOGICAL FINDINGS:\n• TRACHEA & MEDIASTINUM: {data.get('trachea_en', 'Normal')}\n• LUNGS & PLEURA: {data.get('lungs_en', 'Normal')}\n• HEART: {data.get('heart_en', 'Normal')}\n\nIMPRESSION:\n• {data.get('impression_en', 'Review required.')}\n• {data.get('recommendation_en', 'Consult physician.')}")
        hi = (f"रेडियोलॉजिकल निष्कर्ष:\n• श्वासनली और मीडियास्टिनम: {data.get('trachea_hi', 'सामान्य')}\n• फेफड़े और फुस्फुस का आवरण: {data.get('lungs_hi', 'सामान्य')}\n• हृदय: {data.get('heart_hi', 'सामान्य')}\n\nप्रभाव:\n• {data.get('impression_hi', 'समीक्षा आवश्यक है।')}\n• {data.get('recommendation_hi', 'चिकित्सक से परामर्श लें।')}")
        return en, hi

    # TIER 1: OPENROUTER (Google Gemma -4 31B)
    try:
        print("🌐 Attempting Tier 1: OpenRouter (Google Gemma -4)...")
        if not OPENROUTER_KEY: raise ValueError("Missing OpenRouter key")
        
        headers = {
            "Authorization": f"Bearer {OPENROUTER_KEY}",
            "Content-Type": "application/json",
            "HTTP-Referer": os.getenv("FRONTEND_URL", "http://localhost:5173"),
            "X-Title": "PulmoSight Clinical AI"
        }
        payload = {
            "model": "google/gemma-4-31b-it:free",
            "messages": [
                {"role": "system", "content": "You are a Senior Radiologist. You MUST output ONLY valid JSON. No markdown."},
                {"role": "user", "content": prompt}
            ],
            "response_format": {"type": "json_object"}
        }
        
        res = requests.post("https://openrouter.ai/api/v1/chat/completions", headers=headers, json=payload, timeout=30)
        if res.status_code == 200:
            ai_text = res.json()['choices'][0]['message']['content']
            match = re.search(r'\{.*\}', ai_text, re.DOTALL)
            if match:
                data = json.loads(match.group())
                report_en, report_hi = format_reports(data)
                print("✅ Success: OpenRouter generated report.")
            else:
                raise ValueError("No JSON found")
        else:
            raise Exception(f"HTTP {res.status_code}")
            
    except Exception as e:
        print(f"⚠️ OpenRouter Failed: {str(e)[:60]}")
        
        # TIER 2: GROQ
        try:
            print("🔄 Switching to Tier 2: Groq API...")
            if not GROQ_KEY: raise ValueError("Missing Groq key")
            headers = {"Authorization": f"Bearer {GROQ_KEY}", "Content-Type": "application/json"}
            payload = {"model": "qwen/qwen3.8-27b", "messages": [{"role": "user", "content": prompt}], "response_format": {"type": "json_object"}}
            res = requests.post("https://api.groq.com/openai/v1/chat/completions", headers=headers, json=payload, timeout=30)
            if res.status_code == 200:
                result = res.json()
                if 'error' not in result:
                    match = re.search(r'\{.*\}', result['choices'][0]['message']['content'], re.DOTALL)
                    if match:
                        data = json.loads(match.group())
                        report_en, report_hi = format_reports(data)
                        print("✅ Success: Groq generated report.")
        except Exception as e_groq:
            print(f"⚠️ Groq Failed: {str(e_groq)[:60]}")
        
        # TIER 3: FALLBACK
        if not report_en:
            print("🔌 Switching to Tier 3: Offline Hardcoded Mode...")
            report_hi = "⚠️ Offline Mode: Hindi translation unavailable."
            fallback = {
                'Tuberculosis': "RADIOLOGICAL FINDINGS:\n• TRACHEA & MEDIASTINUM: Central.\n• LUNGS & PLEURA: Heterogeneous opacities in upper lobes. Cavitary changes.\n• HEART: Normal.\n\nIMPRESSION:\n• Suggestive of Pulmonary Tuberculosis.\n• Recommend Sputum AFB.",
                'Pneumonia': "RADIOLOGICAL FINDINGS:\n• TRACHEA & MEDIASTINUM: Central.\n• LUNGS & PLEURA: Focal consolidation with air bronchograms.\n• HEART: Normal.\n\nIMPRESSION:\n• Lobar Pneumonia.\n• Recommend antibiotics.",
                'Lung_Cancer': "RADIOLOGICAL FINDINGS:\n• TRACHEA & MEDIASTINUM: Deviated.\n• LUNGS & PLEURA: Spiculated nodular opacity. Hilar lymphadenopathy.\n• HEART: Normal.\n\nIMPRESSION:\n• Suspicious mass. CT & Biopsy required.",
                'Normal': "RADIOLOGICAL FINDINGS:\n• TRACHEA & MEDIASTINUM: Central.\n• LUNGS & PLEURA: Clear.\n• HEART: Normal.\n\nIMPRESSION:\n• Normal Chest X-Ray."
            }
            report_en = fallback.get(disease, fallback['Normal'])

    # 3. GENERATE GRAD-CAM HEATMAP
    heatmap_b64 = None
    try:
        print("🔥 Generating Grad-CAM heatmap...")
        heatmap_b64, cam_class = generate_gradcam(path, model)
        print(f"   ✅ Heatmap generated for class: {CLASSES[cam_class]}")
    except Exception as e:
        print(f"   ⚠️ Grad-CAM generation failed: {e}")

    # 4. ALERT DOCTOR (Patient gets nothing yet)
    case_id = f"ANON-{int(time.time())}"
    # SAVE SCAN TO SUPABASE
    if supabase:
        try:
            supabase.table("scans").insert({
                "case_id": case_id,
                "disease": disease,
                "confidence": conf,
                "user_email": "demo@pulmosight.ai" # Hardcoded for now, real auth comes later
            }).execute()
        except Exception as e:
            print(f"⚠️ Supabase scan insert failed: {e}")
    print("📧 Alerting doctor...")
    doctor_logs = alert_doctor(disease, conf, os.getenv("FRONTEND_URL", "http://localhost:5173"))
    print(f"   Doctor alerts: {doctor_logs}")
    
    # 5. ISO 13485 AUDIT LOG
    log_audit("SCAN_ANALYZED", {"case_id": case_id, "disease": disease, "confidence": conf, "doctor_alerts": doctor_logs})

    # 6. CLEANUP
    if os.path.exists(path):
        os.remove(path)

    # 7. RETURN RESPONSE (Includes case_id for the verify route)
    return jsonify({
        "case_id": case_id,
        "disease": disease,
        "confidence": conf,
        "report": report_en,
        "report_hindi": report_hi,
        "agent_logs": doctor_logs,
        "heatmap": heatmap_b64
    })


# ═══════════════════════════════════════════════════════════
# VERIFY ROUTE: Doctor signs → Patient gets notified
# ═══════════════════════════════════════════════════════════
@app.route('/verify', methods=['POST'])
def verify_report():
    data = request.json
    if not data: return jsonify({"error": "Invalid request"}), 400
    case_id = data.get('case_id', 'Unknown')
    
    patient = MOCK_EMR.get("default", {})
    p_email = patient.get("email")
    p_phone = patient.get("phone")
    
    # RUN ALERTS IN BACKGROUND (Instant response)
    def send_alerts_async():
        print(f"\n✅ Doctor verified Case: {case_id}")
        patient_logs = alert_patient(case_id, p_email, p_phone, os.getenv("FRONTEND_URL", "http://localhost:5173"))
        print(f"   Patient alerts: {patient_logs}")
        log_audit("REPORT_VERIFIED", {"case_id": case_id, "patient_notified": True, "patient_alerts": patient_logs})

    threading.Thread(target=send_alerts_async).start()

    # Return instantly to frontend
    return jsonify({"status": "verified", "case_id": case_id})

@app.route('/chat', methods=['POST'])
def chat():
    data = request.json
    if not data: return jsonify({"answer": "Invalid request."}), 400
    
    question = data.get('question', '')
    report_context = data.get('report_context', '')
    
    # STRICT MEDICAL PROMPT ENGINEERING
    system_prompt = """You are PulmoSight Clinical AI, a strict radiological assistant. 
    Your ONLY source of truth is the MEDICAL REPORT provided by the user.
    
    RULES:
    1. You MUST answer using ONLY the information in the report.
    2. Do NOT use outside medical knowledge to diagnose, guess, or recommend treatments not explicitly stated in the report.
    3. If the user asks about something not mentioned in the report, you MUST reply EXACTLY with: "The provided radiological report does not contain information about that. Please consult your attending physician."
    4. Keep answers concise, empathetic, and professional."""

    user_prompt = f"""MEDICAL REPORT:
---
{report_context}
---

USER QUESTION: "{question}"
"""

    # TIER 1: OPENROUTER
    try:
        if OPENROUTER_KEY:
            headers = {
                "Authorization": f"Bearer {OPENROUTER_KEY}",
                "Content-Type": "application/json",
                "HTTP-Referer": os.getenv("FRONTEND_URL", "http://localhost:5173"),
                "X-Title": "PulmoSight Clinical AI"
            }
            payload = {
                "model": "google/gemma-4-31b-it:free", 
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                "temperature": 0.1 # Low temperature = less creative, more factual
            }
            res = requests.post("https://openrouter.ai/api/v1/chat/completions", headers=headers, json=payload, timeout=30)
            if res.status_code == 200:
                return jsonify({"answer": res.json()['choices'][0]['message']['content'].strip()})
    except Exception as e:
        print(f"Chat OpenRouter failed: {e}")
    
    # TIER 2: GROQ
    try:
        if GROQ_KEY:
            headers = {"Authorization": f"Bearer {GROQ_KEY}", "Content-Type": "application/json"}
            payload = {
                "model": "qwen/qwen3.8-27b", 
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                "temperature": 0.1
            }
            res = requests.post("https://api.groq.com/openai/v1/chat/completions", headers=headers, json=payload, timeout=30)
            if res.status_code == 200:
                result = res.json()
                if 'error' not in result: 
                    return jsonify({"answer": result['choices'][0]['message']['content'].strip()})
    except Exception as e:
        print(f"Chat Groq failed: {e}")
    
    return jsonify({"answer": "I am currently operating in offline mode. Please consult a specialist."})

@app.route('/health', methods=['GET'])
def health():
    return jsonify({
        "status": "online", 
        "model_loaded": model is not None,
        "model_accuracy": "94.29% (DenseNet121 + TTA)",
        "safety_net": "Lung_Cancer escalation @ >35%",
        "gradcam_enabled": True,
        "split_alerts": True,
        "iso_13485_audit": True,
        "classes": CLASSES
    })


if __name__ == '__main__':
    os.makedirs('temp', exist_ok=True)
    # Dynamic port for HuggingFace Docker deployment
    port = int(os.environ.get("PORT", 5000))
    app.run(port=port, host='0.0.0.0')
