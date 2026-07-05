# 🏥 ApexCare EHR Consent & Emergency Break-Glass System

An interactive, high-security mockup of a patient-consented Electronic Health Record (EHR) Information Exchange featuring time-bound cryptographic consent token generation, real-time revocation, compliance audit logging, and an Emergency "Break-Glass" Clinician Override backdoor.

---

## 🚀 Key Features

*   **🔒 View 1: Patient Wallet & Consent App (Mobile)**
    *   Secure Patient authentication with a Demo PIN (`1234`).
    *   On-demand 15-minute time-bound cryptographic access token generation for hospitals.
    *   Animated QR code representation of active consent tokens with a one-click copy button.
    *   Patient medical report synchronization form with mock file upload.
    *   Live authorization ledger with instant revocation controls.

*   **🥼 View 2: Doctor Clinical EHR Portal (Clinical Desktop)**
    *   Secure Doctor login with a Clinician PIN (`5678`).
    *   Patient ID and active token intake validation.
    *   One-click **Auto-fill Token** helper syncing live with generated patient tokens.
    *   **Emergency Break-Glass Override**: Bypasses consent requirement in life-critical events, requiring a mandatory logged justification.
    *   Interactive record view showing diagnostics, meds, and highlight alerts for severe allergies.

*   **⚡ Secure Compliance Audit Ledger**
    *   Automatic background compliance logging tracking all record lookups, document uploads, token generation/revocations, and emergency overrides.
    *   Clean backend SQLite-equivalent database logging simulation.

---

## 🛠️ Tech Stack & Directory Structure

```text
├── backend/            # Express, Node.js REST API Server
│   ├── server.js       # Main server and endpoints
│   ├── seed.js         # Initial mock database seed script
│   └── verify.js       # 12/12 automated integration tests script
├── frontend/           # React, Vite, Material UI (MUI)
│   ├── src/
│   │   ├── App.jsx     # Master frontend application code
│   │   └── index.css   # Global resets
│   └── vite.config.js  # Vite server proxy setting for relative routing
└── package.json        # Main configuration
```

---

## ⚙️ Installation & Setup

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18+ recommended).

### 1. Backend Setup
1. Open a terminal and navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Seed the sandbox database:
   ```bash
   node seed.js
   ```
4. Start the server (runs on `http://localhost:5000`):
   ```bash
   node server.js
   ```

### 2. Frontend Setup
1. Open a new terminal window/tab and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Launch the Vite development server (runs on `http://localhost:5173`):
   ```bash
   npm run dev
   ```

---

## 🧪 Running Integration Tests

To run the automated suite testing all security controls, token expiration, database seeds, and emergency break-glass procedures:

1. Navigate to the `backend` directory.
2. Execute the verification script:
   ```bash
   node verify.js
   ```

---

## 🔑 Demo Credentials

To quickly test the workflow on local host:

| Portal | Demo PIN | Demo Patient ID |
| :--- | :--- | :--- |
| **Patient Wallet (Left Card)** | `1234` | `PATIENT123` |
| **Clinician Portal (Right Card)** | `5678` | — |
