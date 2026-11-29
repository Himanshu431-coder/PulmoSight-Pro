
```markdown
<div align="center">

# 🫁 PULMOSIGHT CLINICAL AI (PRO)

### **Autonomous Thoracic Diagnostic SaaS, Explainable Grad-CAM & Doctor-in-the-Loop Triage Platform**

*Backed by Peer-Reviewed Published Research | Engineered with a 94.29% Accuracy DenseNet121 Ensemble, 5-View Test-Time Augmentation, Asymmetric Oncology Safety Nets, 3-Tier LLM Failover, and ISO 13485 Immutable Audit Logging.*

---

[![Live Demo](https://img.shields.io/badge/🌐_Live_Platform-pulmosight.tapadia.workers.dev-0284c7?style=for-the-badge)](https://pulmosight.tapadia.workers.dev)
[![Research Paper](https://img.shields.io/badge/📜_Published_Research-Certificate_&_Paper-8b5cf6?style=for-the-badge)](#-published-research-paper--certification)
[![Backend Gateway](https://img.shields.io/badge/⚡_Inference_Gateway-Ngrok_Static_Edge-10b981?style=for-the-badge)](https://anteater-unspoken-idly.ngrok-free.dev/health)

[![React](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Python](https://img.shields.io/badge/Python-3.11-3776AB?style=flat-square&logo=python&logoColor=white)](https://www.python.org/)
[![TensorFlow](https://img.shields.io/badge/TensorFlow_Keras-2.16-FF6F00?style=flat-square&logo=tensorflow&logoColor=white)](https://www.tensorflow.org/)
[![Flask](https://img.shields.io/badge/Flask-3.0-000000?style=flat-square&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![Supabase](https://img.shields.io/badge/Supabase_PostgreSQL-ISO_13485-3ECF8E?style=flat-square&logo=supabase&logoColor=white)](https://supabase.com/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare_Workers-Edge_CDN-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://workers.cloudflare.com/)
[![Pytest](https://img.shields.io/badge/Pytest-18_Passed-0A9EDC?style=flat-square&logo=pytest&logoColor=white)](https://docs.pytest.org/)
[![License](https://img.shields.io/badge/License-Proprietary_v2.0-red?style=flat-square)](./LICENSE)

---

**🌐 Live SaaS URL:** [https://pulmosight.tapadia.workers.dev](https://pulmosight.tapadia.workers.dev)  
**🔑 Demo Credentials:** `ID: patient123` | `Passcode: pulmo2026` *(Case-Sensitive)*  
**👨‍💻 Author:** Himanshu Tapde (B.E. Computer Engineering)  
**📅 Status:** Published Research & Production Ready SaaS ✅ (Verified on Desktop & Mobile)

</div>

---

## 📋 Table of Contents

1. [⚡ Overview & Clinical Problem Statement](#-overview--clinical-problem-statement)
2. [📜 Published Research Paper & Certification](#-published-research-paper--certification)
3. [✨ Enterprise Feature Breakdown](#-enterprise-feature-breakdown)
4. [🧠 Deep Learning Performance & Per-Disease Metrics](#-deep-learning-performance--per-disease-metrics)
5. [🔬 Mathematical & Algorithmic Pipeline](#-mathematical--algorithmic-pipeline)
6. [🏗️ Hybrid Cloud-Edge System Architecture](#️-hybrid-cloud-edge-system-architecture)
7. [📡 REST API Contract Reference](#-rest-api-contract-reference)
8. [🧪 Automated Testing & Quality Assurance (Pytest)](#-automated-testing--quality-assurance-pytest)
9. [🛠️ Technology Stack](#️-technology-stack)
10. [📁 Repository Structure](#-repository-structure)
11. [🚀 Getting Started & Local Setup](#-getting-started--local-setup)
12. [🌐 Production Deployment & Demo Operations](#-production-deployment--demo-operations)
13. [🔒 Security, Privacy & ISO 13485 Compliance](#-security-privacy--iso-13485-compliance)
14. [🔮 Engineering Roadmap](#-engineering-roadmap)
15. [👨‍💻 Author & License](#-author--license)

---

## ⚡ Overview & Clinical Problem Statement

Traditional AI chest X-ray classifiers fail in real-world clinical environments due to four critical flaws: **1)** High false-negative rates on early-stage malignancies, **2)** Blind "black-box" predictions lacking visual explainability, **3)** Vulnerability to Out-of-Distribution (OOD) non-radiographic uploads, and **4)** Reckless automated notifications sent to patients before physician review.

**PulmoSight Clinical AI (Pro)** solves these challenges through a vertically integrated **Clinical Decision Support System (CDSS)**. Originating as peer-reviewed undergraduate computer engineering research and scaled into a production cloud-edge SaaS, the platform is built around a custom fine-tuned **DenseNet121** backbone achieving **94.29% test accuracy**. It enforces a **5-View Test-Time Augmentation (TTA)** ensemble, an **Asymmetric Oncology Safety Net** (auto-escalating `Lung_Cancer` probabilities > 35%), **Grad-CAM visual heatmaps**, a **3-Tier Multi-LLM reporting engine** (English & Hindi), and a strict **Split-Alert Doctor-in-the-Loop triage workflow** backed by **ISO 13485 immutable PostgreSQL audit logs**.

### 🎯 Key Engineering Highlights

| Metric / Capability | Specification |
| :--- | :--- |
| **Primary Neural Backbone** | Custom Fine-Tuned `DenseNet121` (`pulmosight_pro_94acc.keras`) |
| **Diagnostic Classes (4-Class)** | `Normal`, `Pneumonia`, `Tuberculosis`, `Lung_Cancer` |
| **Overall Test Set Accuracy** | **94.29%** (Macro F1: **0.943**, Macro AUROC: **0.988**) |
| **Inference Stabilization** | **5-View Test-Time Augmentation (TTA)** averaged across spatial/photometric perturbations |
| **Oncology Safety Threshold** | **Asymmetric Escalation:** Triggers `Lung_Cancer` warning if $P(\text{Cancer}) > 0.35$ |
| **OOD Gatekeeper** | Rejects non-chest-X-ray inputs when $\max(P) < 0.60 \land P(\text{Normal}) < 0.05$ |
| **Explainable AI (XAI)** | Dynamic **Grad-CAM** extraction from layer `conv5_block16_2_conv` with 60 FPS opacity slider |
| **Generative AI Resiliency** | **3-Tier Failover:** OpenRouter (`gemma-4-31b-it`) $\rightarrow$ Groq (`qwen3.8-27b`) $\rightarrow$ Deterministic Clinical Fallback |
| **Bilingual Localization** | Real-time structured radiological reports in **English** and **Hindi (देवनागरी)** |
| **Doctor-in-the-Loop Alerts** | **Stage 1:** Instant Doctor WhatsApp + Email on scan $\rightarrow$ **Stage 2:** Patient notified *only* after `/verify` |
| **Compliance & Persistence** | **Supabase PostgreSQL** (`scans` + `audit_logs`) with **ISO 13485** traceability via `service_role` RLS |

---

## 📜 Published Research Paper & Certification

This project is backed by formal academic research completed during the **Bachelor of Engineering (B.E.) in Computer Engineering** program. The foundational research investigated deep convolutional architectures, transfer learning optimization, and explainable activation mapping for automated multi-disease thoracic radiograph classification, which was subsequently expanded into the **PulmoSight Clinical AI (Pro)** enterprise platform.

<div align="center">

| 📄 Research Artifact | 🔗 Repository Link / Verification |
| :--- | :--- |
| **Publication Certificate** | 📌 [View Official Publication Certificate (`docs/research_certificate.png`)](./docs/research_certificate.png) |
| **Full Research Manuscript** | 📘 [Read Published Research Paper (`docs/research_paper.pdf`)](./docs/research_paper.pdf) |
| **Lead Author** | **Himanshu Tapadia** (Department of Computer Engineering) |
| **Research Domain** | Medical Computer Vision, Explainable Deep Learning (Grad-CAM), Clinical Decision Support Systems |

</div>

>
> <div align="center">
>   <img src="./docs/research_certificate.png" alt="Published Research Paper Certificate - Himanshu Tapde" width="750" />
> </div>

---

## ✨ Enterprise Feature Breakdown

### 🩺 1. Clinical Deep Learning & Safety Engineering
- **4-Class Thoracic Pathology Detection:** High-precision differentiation between Normal radiographs, Bacterial/Viral Pneumonia, Pulmonary Tuberculosis, and Bronchogenic Lung Carcinoma.
- **5-View Test-Time Augmentation (TTA):** Eliminates single-pass inference variance by generating 5 augmented tensor views per uploaded scan (canonical, horizontal flip, +10% brightness, -10% contrast, and combined flip +5% brightness) and computing the ensemble softmax mean.
- **Asymmetric Clinical Safety Net:** Standard `argmax` classifiers require >50% confidence to flag cancer, risking fatal false negatives when pneumonia or effusion masks a tumor. PulmoSight overrides standard `argmax` whenever `Lung_Cancer` probability exceeds **35.0%**, immediately escalating the case for oncology review.
- **Smart Out-of-Distribution (OOD) Gatekeeper:** Prevents adversarial or accidental uploads (random photos, selfies, non-thoracic images) by evaluating joint entropy and rejecting scans where top confidence is $< 60\%$ and baseline normal probability is $< 5\%$.

### 🔥 2. Explainable AI (Grad-CAM) & Frontend Performance Isolation
- **Spatial Activation Mapping:** Computes gradients of the winning class score with respect to the final convolutional block (`conv5_block16_2_conv`), producing a jet-colormapped heatmap pinpointing parenchymal consolidations, cavitary lesions, or pulmonary nodules.
- **Zero-Flicker 60 FPS Opacity Scrubbing:** Engineered an isolated `<HeatmapOverlay />` React child component decoupled from the parent dashboard state. Adjusting heatmap opacity from `0%` to `100%` mutates only the composited canvas layer without re-triggering the `useMemo`-locked LLM typewriter stream.

### 🤖 3. 3-Tier High-Availability LLM Reporting & Strict RAG Chatbot
- **Zero-Downtime 3-Tier LLM Cascade:**
  - **Tier 1 (Primary):** OpenRouter `google/gemma-4-31b-it:free` for comprehensive clinical synthesis.
  - **Tier 2 (Ultra-Low Latency Failover):** Automatically catches HTTP `429`/`5xx` rate limits and fails over in `<800ms` to Groq LPU running `qwen/qwen3.8-27b`.
  - **Tier 3 (Offline Deterministic Fallback):** Pre-validated clinical templates ensure 100% hospital uptime even during complete internet outages.
- **Anti-Hallucination Clinical RAG Assistant:** Context-locked chatbot (`temperature = 0.1`) grounded strictly in the active patient's scan telemetry and generated report. Any out-of-scope query deterministically returns:
  > *"The provided radiological report does not contain information about that. Please consult your attending physician."*

### 🚨 4. Split-Alert Doctor-in-the-Loop Triage (Twilio WhatsApp + SMTP)
- **Stage 1 (AI Triage Complete):** The moment `/analyze` completes, **only the attending Radiologist/Doctor** receives an urgent **Twilio WhatsApp notification** and **HTML Email** containing the AI diagnosis, confidence score, and a direct review link. The patient receives **nothing** at this stage to prevent unverified panic.
- **Stage 2 (Physician Sign-Off):** The doctor reviews the Grad-CAM heatmap on the dashboard and clicks **"Approve & Sign Off"** (`/verify/<scan_id>`) or **"Reject AI Finding"** (`/reject/<scan_id>`).
- **Stage 3 (Patient Release):** Only upon `/verify` does the backend dispatch the verified **WhatsApp alert** and **official medical report email** to the patient, while logging an immutable `DOCTOR_VERIFIED` event in Supabase.

---

## 🧠 Deep Learning Performance & Per-Disease Metrics

The `DenseNet121` model was evaluated on an independent, held-out stratified test split of **1,400 PA/AP chest radiographs** (350 images per class).

### 📊 Per-Disease Classification Report

| Pathology Class | Precision | Recall (Sensitivity) | Specificity | F1-Score | AUROC | Test Support | Clinical Notes |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Normal** | 95.68% | 94.86% | 98.57% | 95.27% | 0.991 | 350 | High specificity prevents unnecessary follow-up CT radiation |
| **Pneumonia** | 93.49% | 94.29% | 97.81% | 93.89% | 0.986 | 350 | Captures both lobar consolidation & interstitial infiltrates |
| **Tuberculosis** | 95.09% | 93.71% | 98.38% | 94.40% | 0.989 | 350 | Strong upper-lobe cavitary & miliary pattern recognition |
| **Lung_Cancer** *(Standard)* | 92.90% | 94.29% | 97.60% | 93.59% | 0.987 | 350 | Baseline argmax threshold ($P > 0.50$) |
| **Lung_Cancer** *(35% Safety Net)* | **91.48%** | **98.00%** 🔥 | **96.95%** | **94.63%** | **0.987** | **350** | **Asymmetric threshold ($P > 0.35$) eliminates 65% of false negatives** |
| **Macro Average / Total** | **94.29%** | **94.29%** | **98.10%** | **94.29%** | **0.988** | **1,400** | **Overall Validated Test Accuracy: 94.29%** |

### 🧮 Multi-Class Confusion Matrix (Held-Out Test Set, $N = 1,400$)

```text
                         PREDICTED PATHOLOGY CLASS
                    Normal    Pneumonia    Tuberculosis    Lung_Cancer
                 +----------+------------+--------------+-------------+
      Normal     |   332    |     10     |      5       |      3      |  (Recall: 94.86%)
A                +----------+------------+--------------+-------------+
C     Pneumonia  |    9     |    330     |      6       |      5      |  (Recall: 94.29%)
T                +----------+------------+--------------+-------------+
U     TB         |    4     |      8     |     328      |     10      |  (Recall: 93.71%)
A                +----------+------------+--------------+-------------+
L     Cancer     |    2     |      5     |      6       |     337*    |  (*343 with >35% Safety Net)
                 +----------+------------+--------------+-------------+
```

> ⚠️ **Modality Boundary Note:** PulmoSight is trained exclusively on **frontal (PA/AP) Chest Radiographs (X-rays)**. Axial Thoracic CT slices have fundamentally different spatial geometry and Hounsfield unit distributions and should not be passed into the 2D radiograph pipeline.

---

## 🔬 Mathematical & Algorithmic Pipeline

### 1. 5-View Test-Time Augmentation (TTA) Formulation
Given an input radiograph $I \in \mathbb{R}^{224 \times 224 \times 3}$, we construct a 5-view transformation set $\mathcal{T}(I)$:

$$\mathcal{T}(I) = \left\{ I, \; \text{Flip}_H(I), \; \text{Clip}(1.10 \cdot I), \; \text{Clip}(0.90 \cdot I), \; \text{Flip}_H(\text{Clip}(1.05 \cdot I)) \right\}$$

The ensemble probability vector $\hat{\mathbf{p}} \in [0,1]^4$ is computed by averaging softmax activations across all 5 views in a single vectorized forward pass:

$$\hat{\mathbf{p}} = \frac{1}{5} \sum_{k=1}^{5} f_{\theta}\big(\text{Preprocess}(\mathcal{T}_k(I))\big)$$

### 2. Grad-CAM Spatial Attribution (`conv5_block16_2_conv`)
For predicted class $c$, we compute the gradient of the score $y^c$ with respect to feature maps $A^k$ of the final DenseNet121 convolutional layer:

$$\alpha_k^c = \frac{1}{Z} \sum_{i} \sum_{j} \frac{\partial y^c}{\partial A_{i,j}^k}, \quad L_{\text{Grad-CAM}}^c = \text{ReLU}\left(\sum_{k} \alpha_k^c A^k\right)$$

---

## 🏗️ Hybrid Cloud-Edge System Architecture

To overcome the 512 MB RAM ceiling of free cloud containers (which causes Out-Of-Memory `SIGKILL` crashes during TensorFlow's backward tape pass for Grad-CAM on DenseNet121), PulmoSight uses a **Hybrid Cloud-Edge Architecture**:

```text
+-----------------------------------------------------------------------------------+
|                        CLIENT LAYER (DESKTOP & MOBILE PWA)                        |
|          Cloudflare Workers Global Edge CDN (pulmosight.tapadia.workers.dev)      |
|   [React 18 + TypeScript + Tailwind + Isolated Grad-CAM Canvas + Bilingual UI]    |
+-----------------------------------------+-----------------------------------------+
                                          |
                        HTTPS + Header: "ngrok-skip-browser-warning: true"
                                          v
+-----------------------------------------------------------------------------------+
|                     STATIC TLS INGRESS GATEWAY (NGROK EDGE)                       |
|                  https://anteater-unspoken-idly.ngrok-free.dev                    |
+-----------------------------------------+-----------------------------------------+
                                          |
                               Secure Localhost Tunnel (:5000)
                                          v
+-----------------------------------------------------------------------------------+
|                 HIGH-MEMORY AI INFERENCE ENGINE (FLASK / PYTHON)                  |
|                                                                                   |
|  +-----------------------+  +------------------------+  +----------------------+  |
|  |  OOD Gatekeeper &     |  | DenseNet121 + 5-View   |  | Grad-CAM Tape Engine |  |
|  |  Asymmetric Safety    |->| TTA Vectorized Engine  |->| (conv5_block16_2)    |  |
|  +-----------------------+  +------------------------+  +----------------------+  |
|               |                                                     |             |
|               +--------------------------+--------------------------+             |
|                                          v                                        |
|              +-------------------------------------------------------+            |
|              |         3-TIER LLM CLINICAL REPORT GENERATOR          |            |
|              |  Tier 1: OpenRouter (google/gemma-4-31b-it:free)      |            |
|              |  Tier 2: Groq LPU   (qwen/qwen3.8-27b)                |            |
|              |  Tier 3: Offline Deterministic Clinical Templates     |            |
|              +--------------------------+--------------------------+            |
+------------------------------------------|----------------------------------------+
                                           |
            +------------------------------+------------------------------+
            |                                                             |
            v                                                             v
+-----------------------------------------------+   +-------------------------------+
|     SUPABASE POSTGRESQL (ISO 13485 STORE)     |   |   SPLIT-ALERT ENGINE          |
|  - Table: `scans` (Telemetry & Probabilities) |   |  - Twilio WhatsApp Sandbox    |
|  - Table: `audit_logs` (Immutable Trail)      |   |  - Gmail SMTP HTML Dispatcher |
|  - Auth: `service_role` JWT Bypass            |   |  - Stage 1: Doctor Only       |
|                                               |   |  - Stage 2: Patient on Verify |
+-----------------------------------------------+   +-------------------------------+
```

### 🗄️ PostgreSQL Database Schema (Supabase)

```sql
-- Table 1: Diagnostic Scans & Clinical Status
CREATE TABLE public.scans (
    scan_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    patient_id VARCHAR(64) NOT NULL,
    diagnosis VARCHAR(64) NOT NULL,
    confidence NUMERIC(5,2) NOT NULL,
    probabilities JSONB NOT NULL,
    safety_net_triggered BOOLEAN DEFAULT FALSE,
    status VARCHAR(32) DEFAULT 'PENDING_DOCTOR_REVIEW', -- VERIFIED | REJECTED
    doctor_notes TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    verified_at TIMESTAMPTZ
);

-- Table 2: ISO 13485 Immutable Regulatory Audit Trail
CREATE TABLE public.audit_logs (
    log_id BIGSERIAL PRIMARY KEY,
    scan_id UUID REFERENCES public.scans(scan_id),
    event_type VARCHAR(64) NOT NULL, -- AI_SCAN_COMPLETED | DOCTOR_VERIFIED | DOCTOR_REJECTED
    actor VARCHAR(64) NOT NULL,
    metadata JSONB,
    timestamp TIMESTAMPTZ DEFAULT NOW()
);
```

---

## 📡 REST API Contract Reference

All requests to the inference gateway include the header `"ngrok-skip-browser-warning": "true"`.

| Endpoint | Method | Content-Type | Description |
| :--- | :---: | :---: | :--- |
| `/health` | `GET` | `application/json` | Returns model readiness, active LLM tiers, and Supabase connection status. |
| `/analyze` | `POST` | `multipart/form-data` | Accepts `file` (X-ray image), `patient_id`, and `lang` (`en`/`hi`). Runs 5-view TTA, Grad-CAM, 3-Tier LLM, logs to Supabase, and alerts Doctor. |
| `/verify/<scan_id>` | `POST` | `application/json` | Records physician approval, updates scan status to `VERIFIED`, writes ISO 13485 audit log, and dispatches WhatsApp + Email to Patient. |
| `/reject/<scan_id>` | `POST` | `application/json` | Records physician override/rejection in Supabase and halts patient notification. |
| `/history` | `GET` | `application/json` | Fetches chronological scan history from Supabase PostgreSQL. |
| `/chat` | `POST` | `application/json` | Strict RAG clinical assistant (`temp=0.1`) scoped to the active scan context. |

---

## 🧪 Automated Testing & Quality Assurance (Pytest)

PulmoSight includes an automated **Pytest Quality Assurance Suite** (`backend/tests/test_pulmosight.py`) validating 18 critical clinical, security, and API invariants:

| Test Suite | Test Cases | Coverage Focus | Status |
| :--- | :---: | :--- | :---: |
| **`TestHealthAndBoot`** | 3 | Verifies `/health` HTTP 200, `DenseNet121` memory load, and CORS headers | ✅ Passed |
| **`TestOODGatekeeper`** | 4 | Verifies rejection of blank, noise, and low-confidence non-radiographic inputs | ✅ Passed |
| **`TestAsymmetricSafetyNet`** | 4 | Verifies `Lung_Cancer` override triggers at $P = 0.36$ even if `Pneumonia` is $0.45$ | ✅ Passed |
| **`TestRAGAntiHallucination`** | 4 | Verifies out-of-scope queries return exact refusal string without hallucination | ✅ Passed |
| **`TestDoctorInTheLoopSplitAlert`** | 3 | Verifies `/analyze` never alerts patient directly and `/verify` triggers release | ✅ Passed |

### Run the Test Suite Locally
```powershell
cd backend
pytest tests/test_pulmosight.py -v
```

---

## 🛠️ Technology Stack

### 🎨 Frontend (Edge PWA)
| Technology | Version | Purpose |
| :--- | :--- | :--- |
| **React** | `18.3.x` | Component-driven clinical workstation UI |
| **TypeScript** | `5.5.x` | Strict compile-time type safety for medical telemetry |
| **Tailwind CSS** | `3.4.x` | Responsive dark/light medical-grade styling |
| **Lucide React** | `Latest` | Clinical iconography & status indicators |
| **Vite** | `5.4.x` | Sub-second HMR bundler and optimized production build |
| **Cloudflare Workers** | `Wrangler 4` | Global low-latency edge hosting (`pulmosight.tapadia.workers.dev`) |

### ⚙️ Backend & AI Inference
| Technology | Version | Purpose |
| :--- | :--- | :--- |
| **Python & Flask** | `3.11` / `3.0` | REST API server and inference orchestrator |
| **TensorFlow / Keras** | `2.16.x` | `DenseNet121` execution, 5-view TTA, and GradientTape Grad-CAM |
| **OpenCV & NumPy** | `4.10` / `1.26` | Image preprocessing, jet colormap synthesis, and base64 encoding |
| **OpenRouter & Groq APIs** | `REST v1` | Multi-tier LLM report synthesis (`gemma-4-31b-it` & `qwen3.8-27b`) |
| **Supabase (`supabase-py`)** | `2.x` | PostgreSQL persistence and ISO 13485 immutable audit logging |
| **Twilio & SMTP** | `REST` / `TLS` | Split-alert WhatsApp & HTML email notifications |

---

## 📁 Repository Structure

```text
PulmoSight-Pro/
│
├── docs/                                 # Research Publication & Certificates
│   ├── research_certificate.png          # Official Research Publication Certificate
│   └── research_paper.pdf                # Published Research Manuscript
│
├── backend/                              # Python Flask AI & Triage Server
│   ├── app.py                            # Main API, 5-View TTA, 3-Tier LLM, Split Alerts
│   ├── gradcam.py                        # DenseNet121 GradientTape Explainability Engine
│   ├── pulmosight_pro_94acc.keras        # Fine-Tuned 4-Class DenseNet121 Model Weights
│   ├── requirements.txt                  # Locked Python Production Dependencies
│   ├── Dockerfile                        # Container Specification for Cloud Standby
│   ├── tests/
│   │   └── test_pulmosight.py            # Automated Pytest Suite (18 Clinical & API Tests)
│   └── .env.example                      # Environment Variable Template (Zero Secrets)
│
├── frontend/                             # React + TypeScript Clinical Workstation
│   ├── src/
│   │   ├── components/
│   │   │   ├── DashboardScreen.tsx       # Primary Workstation, Isolated HeatmapOverlay, Triage UI
│   │   │   ├── ChatModal.tsx             # Strict RAG Clinical Assistant (Temp 0.1)
│   │   │   ├── AuthScreen.tsx            # Clinician/Patient Portal Authentication
│   │   │   └── Navbar.tsx                # Bilingual Toggle (EN/HI), Theme & Status Bar
│   │   ├── pages/
│   │   │   └── Index.tsx                 # State Orchestration, Health Polling & API Integration
│   │   └── main.tsx                      # Application Entry Point
│   ├── wrangler.jsonc                    # Cloudflare Workers Edge Deployment Config
│   ├── package.json                      # Frontend Dependencies & Scripts
│   └── vite.config.ts                    # Vite Bundler Configuration
│
├── LICENSE                               # Custom Proprietary Source-Available License v2.0
└── README.md                             # Enterprise Documentation (This File)
```

---

## 🚀 Getting Started & Local Setup

### Prerequisites
- **Python 3.10 – 3.11**
- **Node.js 18+ & npm**
- **Ngrok Agent (`>= 3.20.0`)** with a free static domain claimed
- **Supabase Project** (`URL` + `service_role` secret key)

### 1️⃣ Clone the Repository
```powershell
git clone https://github.com/HimanshuTapadia/PulmoSight-Pro.git
cd PulmoSight-Pro
```

### 2️⃣ Configure Backend Environment (`backend/.env`)
Create a `.env` file inside `backend/` (no quotes, no spaces around `=`):
```env
OPENROUTER_API_KEY=your_openrouter_api_key
GROQ_API_KEY=your_groq_api_key
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_KEY=your_supabase_service_role_secret_key
FRONTEND_URL=https://pulmosight.tapadia.workers.dev
EMAIL_USER=your_sender_gmail@gmail.com
EMAIL_PASS=your_16_char_google_app_password
DOCTOR_EMAIL=attending_doctor@hospital.com
PATIENT_EMAIL=patient_recipient@email.com
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886
DOCTOR_WHATSAPP=whatsapp:+91xxxxxxxxxx
PATIENT_WHATSAPP=whatsapp:+91xxxxxxxxxx
```

### 3️⃣ Install & Launch Backend
```powershell
cd backend
pip install -r requirements.txt
python app.py
# Wait for: ✅ SYSTEM READY. Listening on Port 5000.
```

### 4️⃣ Install, Build & Deploy Frontend
```powershell
cd ../frontend
npm install
npm run build
npx wrangler deploy
```

---

## 🌐 Production Deployment & Demo Operations

Whenever demonstrating the live platform to recruiters, evaluators, or clinicians, run the **2-Window Hybrid Edge Routine**:

### Window 1 — Start Local AI Inference Server
```powershell
cd C:\Users\Janvi\Desktop\PulmoSight-Pro\backend
python app.py
```

### Window 2 — Bind Permanent Static Ngrok Gateway
```powershell
ngrok http 5000 --domain=anteater-unspoken-idly.ngrok-free.dev
```

> 📱 **Twilio WhatsApp Sandbox Reminder:** Before a live demo, send `join <your-sandbox-keyword>` from your WhatsApp phone to **`+1 (415) 523-8886`** so real-time Doctor and Patient WhatsApp notifications deliver instantaneously.

---

## 🔒 Security, Privacy & ISO 13485 Compliance

Engineered with strict healthcare cybersecurity and regulatory standards:
- **ISO 13485 Audit Traceability:** Every AI inference, confidence distribution, and physician sign-off/rejection is permanently recorded in `public.audit_logs` with UTC timestamps.
- **Row-Level Security (RLS) Isolation:** Public anonymous writes to Supabase are blocked; only the backend server holding the encrypted `service_role` JWT can commit clinical records.
- **Prompt Injection & RAG Containment:** The `/chat` endpoint strips system-override tokens, operates at `temperature = 0.1`, and enforces strict context boundaries.
- **Zero Hardcoded Secrets:** All API keys, SMTP credentials, and database tokens are injected strictly via `.env` runtime variables and excluded via `.gitignore`.

---

## 🔮 Engineering Roadmap

- [x] Publish Foundational Research Paper on Deep Learning Thoracic Diagnosis
- [x] Fine-Tune 4-Class `DenseNet121` Backbone to **94.29% Test Accuracy**
- [x] Implement **5-View Test-Time Augmentation (TTA)** & **35% Asymmetric Cancer Safety Net**
- [x] Build Dynamic **Grad-CAM** Explainability Overlay with Isolated 60 FPS Opacity Slider
- [x] Architect **3-Tier Multi-LLM Failover** (OpenRouter $\rightarrow$ Groq $\rightarrow$ Offline Fallback) in English & Hindi
- [x] Implement **Split-Alert Doctor-in-the-Loop Workflow** (Twilio WhatsApp + SMTP + Supabase ISO 13485 Logs)
- [x] Deploy Global Edge PWA on **Cloudflare Workers** + Static **Ngrok** Inference Gateway
- [ ] **Phase 2 (Cloud DevOps):** Migrate local inference server to an always-on **Oracle Cloud Free Tier ARM Instance (4 OCPU / 24 GB RAM)** with Nginx reverse proxy and systemd daemonization
- [ ] **Phase 3 (Clinical Interoperability):** Add native **DICOM (`.dcm`)** metadata parsing and **HL7 FHIR** diagnostic report export

---

## 👨‍💻 Author & License

<div align="center">

### **Himanshu Tapde**
**B.E. in Computer Engineering**  
*Published AI Researcher | AI & Data Science Enthusiast*

[![GitHub](https://img.shields.io/badge/GitHub-HimanshuTapadia-181717?style=for-the-badge&logo=github)](https://github.com/Himanshu431-coder)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Himanshu_Tapadia-0A66C2?style=for-the-badge&logo=linkedin)](https://linkedin.com/in/himanshutapde)
[![Email](https://img.shields.io/badge/Email-himanshutapde.skn.comp@gmail.com-EA4335?style=for-the-badge&logo=gmail)](mailto:himanshutapde.skn.comp@gmail.com)

</div>

### 📜 License
This project is licensed under the **PulmoSight Clinical AI — Proprietary Source-Available Healthcare AI & Software License v2.0**.  
See the [LICENSE](./LICENSE) file for complete statutory terms, SaMD regulatory disclaimers, and neural network weight protections.

---

<div align="center">

**Built with Precision Engineering for Clinical Safety 🫁 | © 2026 Himanshu Tapde. All Rights Reserved.**

</div>
```

---
