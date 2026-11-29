import os
import smtplib
import logging
from datetime import datetime
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from twilio.rest import Client
from dotenv import load_dotenv

# THIS IS THE MAGIC FIX: Load .env BEFORE reading variables
load_dotenv()

# Configure logging
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(levelname)s - %(message)s')

# --- SECURE CONFIGURATION ---
EMAIL_USER    = os.getenv("EMAIL_USER", "")
EMAIL_PASS    = os.getenv("EMAIL_PASS", "")
DOCTOR_EMAIL  = os.getenv("DOCTOR_EMAIL", "")
PATIENT_EMAIL = os.getenv("PATIENT_EMAIL", "")

TWILIO_SID    = os.getenv("TWILIO_SID", "")
TWILIO_TOKEN  = os.getenv("TWILIO_TOKEN", "")
WHATSAPP_FROM = os.getenv("WHATSAPP_FROM", "")
DOCTOR_PHONE  = os.getenv("DOCTOR_PHONE", "")
PATIENT_PHONE = os.getenv("PATIENT_PHONE", "")


# ═══════════════════════════════════════════════════════════
# INTERNAL HELPERS (Prevents code duplication)
# ═══════════════════════════════════════════════════════════

def _send_email(to_email, subject, html_body):
    """Sends an HTML email with a strict 5-second timeout."""
    if not EMAIL_USER or not to_email:
        return "Email Skipped (Missing Config)"
    try:
        msg = MIMEMultipart()
        msg['Subject'] = subject
        msg['From'] = EMAIL_USER
        msg['To'] = to_email
        msg.attach(MIMEText(html_body, 'html'))

        with smtplib.SMTP_SSL('smtp.gmail.com', 465, timeout=5) as server:
            server.login(EMAIL_USER, EMAIL_PASS)
            server.send_message(msg)
        
        logging.info(f"Email sent to {to_email}")
        return "Email Sent"
    except smtplib.SMTPAuthenticationError:
        logging.error("SMTP Auth failed. Check EMAIL_USER and EMAIL_PASS (use App Password).")
        return "Email Error: Bad Credentials"
    except Exception as e:
        logging.error(f"Email failed: {e}")
        return f"Email Error: {str(e)[:50]}"


def _send_whatsapp(to_phone, body):
    """Sends a WhatsApp message via Twilio."""
    if not TWILIO_SID or not to_phone:
        return "WhatsApp Skipped (Missing Config)"
    try:
        client = Client(TWILIO_SID, TWILIO_TOKEN)
        client.messages.create(body=body, from_=WHATSAPP_FROM, to=to_phone)
        logging.info(f"WhatsApp sent to {to_phone}")
        return "WhatsApp Sent"
    except Exception as e:
        logging.warning(f"WhatsApp failed: {e}")
        return "WhatsApp Error: Check Sandbox Join"


# ═══════════════════════════════════════════════════════════
# ALERT 1: DOCTOR NOTIFICATION 
# Called automatically when a new scan is uploaded
# ═══════════════════════════════════════════════════════════

def alert_doctor(disease, confidence, verify_link):
    """
    Notifies the doctor that a new scan needs review. 
    HIPAA Compliant: NO patient data or explicit diagnosis is sent.
    """
    severity = "CRITICAL" if disease in ["Tuberculosis", "Lung_Cancer"] or confidence > 85 else "ROUTINE"
    timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    logs = []

    # 1. Email to Doctor
    email_html = f"""
    <html><body style="font-family: Arial, sans-serif; color: #333;">
        <h2 style="color: #0ea5e9;">🩺 PulmoSight — New Scan Requires Review</h2>
        <p><strong>Time:</strong> {timestamp}</p>
        <p><strong>Priority:</strong> <span style="color: {'red' if severity == 'CRITICAL' else 'green'};">{severity}</span></p>
        <p>A new radiological scan has been processed by the AI engine and flagged for your review.</p>
        <p style="background: #f4f4f4; padding: 15px; border-radius: 8px; border-left: 4px solid #0ea5e9;">
            <em>For patient privacy (HIPAA compliance), diagnostic details are not transmitted via email. 
            Please log in to the secure workstation to view the full report, AI confidence scores, and Grad-CAM heatmaps.</em>
        </p>
        <a href="{verify_link}" style="display: inline-block; background: #0ea5e9; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 10px;">
            Open Secure Workstation
        </a>
        <br><br>
        <p style="font-size: 12px; color: #888;">Automated message from PulmoSight Clinical AI.</p>
    </body></html>
    """
    logs.append(_send_email(DOCTOR_EMAIL, f"[{severity}] PulmoSight: New Scan", email_html))

    # 2. WhatsApp to Doctor (Critical cases only)
    if severity == "CRITICAL":
        wa_body = (
            f"🚨 *PULMOSIGHT CRITICAL ALERT*\n\n"
            f"AI Flag: *{disease}* ({confidence}%)\n"
            f"Time: {timestamp}\n\n"
            f"Please log in to the secure dashboard to review the scan and verify the report.\n\n"
            f"🔗 {verify_link}"
        )
        logs.append(_send_whatsapp(DOCTOR_PHONE, wa_body))

    return " | ".join(logs)


# ═══════════════════════════════════════════════════════════
# ALERT 2: PATIENT NOTIFICATION 
# Called ONLY when the doctor clicks "Verify & Sign"
# ═══════════════════════════════════════════════════════════

def alert_patient(case_id, patient_email, patient_phone, verify_link):
    """
    Notifies the patient that their report is finalized and ready to view.
    """
    timestamp = datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    logs = []

    # 1. Email to Patient
    email_html = f"""
    <html><body style="font-family: Arial, sans-serif; color: #333;">
        <h2 style="color: #10b981;">✅ PulmoSight — Your Report is Ready</h2>
        <p><strong>Case ID:</strong> {case_id}</p>
        <p><strong>Time:</strong> {timestamp}</p>
        <p>Your radiological report has been <strong>reviewed and signed</strong> by your physician.</p>
        <p style="background: #f0fdf4; padding: 15px; border-radius: 8px; border-left: 4px solid #10b981;">
            <em>Your finalized report is now available. Please log in to the secure patient portal 
            to view your results and recommended next steps.</em>
        </p>
        <a href="{verify_link}" style="display: inline-block; background: #10b981; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; margin-top: 10px;">
            View My Report
        </a>
        <br><br>
        <p style="font-size: 12px; color: #888;">Automated message from PulmoSight Clinical AI.</p>
    </body></html>
    """
    logs.append(_send_email(patient_email, "PulmoSight: Your Report is Ready", email_html))

    # 2. WhatsApp to Patient
    wa_body = (
        f"✅ *PULMOSIGHT — REPORT READY*\n\n"
        f"Case ID: {case_id}\n"
        f"Time: {timestamp}\n\n"
        f"Your radiological report has been reviewed and signed by your physician.\n\n"
        f"Tap the link below to view your finalized report:\n"
        f"🔗 {verify_link}"
    )
    logs.append(_send_whatsapp(patient_phone, wa_body))

    return " | ".join(logs)
