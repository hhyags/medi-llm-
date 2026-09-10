# MedFlow AI CRM — Enterprise Healthcare Operating System

MedFlow AI CRM is a local-first, multi-hospital CRM and clinical operations platform featuring:
* **Synthea Healthcare Dataset Integration**: 16 clinical domains (~300,000 observations, 53,000 encounters, 1,171 patients).
* **Role-Based Hospital Dashboards**: Distinct workflows for **Admin**, **Doctor**, **Nurse**, and **Patient**.
* **Real-Time Healthcare Simulation**: Chronological event playback engine with configurable clock speed, pause, resume, and reset.
* **Dual AI Decision Support**:
  * **Doctor AI Clinical Summary**: 14 structured clinical sections with explicit separation of verified EHR facts vs clinical considerations.
  * **Patient AI Health Summary**: 9 plain-language educational sections strictly isolated from clinical notes.
* **Telephony & Calling**: Sarvam conversational voice agent integration, 26-variable appointment confirmation payloads, E.164 phone normalization, durable webhook idempotency, and IDOR protection.
* **Zero Frontend Information Leakage**: Strict server-side data projections stripping SSNs, passport numbers, internal database paths, and secrets.

---

## Quick Start (Local Execution)

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.local.example .env.local

# 3. Import & index Synthea dataset and seed demo users
npm run data:seed

# 4. Start local development server
npm run dev
```

Open `http://localhost:3000` in your web browser.

For production mode:
```bash
npm run build
npm run start
```

---

## Standard Local Demo Accounts

* **Admin**: `admin@medflow.local`
* **Doctor**: `doctor@medflow.local`
* **Nurse**: `nurse@medflow.local`
* **Patient**: `patient@medflow.local`

---

## Verification Test Commands

```bash
# Master Security & RBAC Test Suite (TEST 1 to TEST 12):
node test_security_master.mjs

# 203 Automated QA Regression Tests:
node qa_test.mjs

# 30 Medical Safety Tests:
node test_med_assistant_30_cases.mjs

# 25 Chatbot Assistant Tests:
node test_chat_25_cases.mjs

# 9 Phone Normalization Tests:
node test_phone_utils.mjs

# Live System E2E Suite:
node test_live_system_e2e.mjs

# Static Analysis:
npm run typecheck
npm run lint
npm run build
```

---

## Detailed Documentation

* [Local Development Guide](docs/LOCAL_DEVELOPMENT.md)
* [Synthea Dataset Import Architecture](docs/DATASET_IMPORT.md)
* [Security & Data Protection](docs/SECURITY.md)
