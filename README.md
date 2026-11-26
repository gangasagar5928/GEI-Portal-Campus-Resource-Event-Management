<div align="center">
  <img src="public/logo.png" alt="GEI Campus Management Logo" width="140" style="border-radius: 20px; box-shadow: 0 4px 12px rgba(0,0,0,0.15);" />
  <h1>GEI Campus Resource & Event Management System</h1>
  <p><strong>Galgotias Educational Institutions (GEI)</strong></p>

[![CI/CD Pipeline](https://github.com/gangasagar5928/GEI-Portal-Campus-Resource-Event-Management/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/gangasagar5928/GEI-Portal-Campus-Resource-Event-Management/actions/workflows/ci-cd.yml)
</div>

**Target:** Student Council GCET Campus Management Platform  
**Architecture:** Cloud-ready SPA & PWA with Spark free-tier compliance

---

## 🏛️ Institutional Governance
- **Administrative Head:** Central Resource Management, Executive Sign-off, Conflict Prevention & Account Provisioning
- **Club Heads (21 Clubs):** Event Requisition Submission, Equipment Selection & Clarification Responses
- **Preloaded Club Registry:** 21 Student Council GCET Clubs with dual club-head seats.

---

## ⚡ Key Capabilities

### 1. Preloaded Club Registry (2026–27)
- Preloaded all 21 Student Council GCET clubs:
  1. Apex
  2. Athlon
  3. Campus Connectus
  4. Chromatrix
  5. Creatrix
  6. Enthiran
  7. Eventus
  8. Iris
  9. Lingua Franca
  10. Loop
  11. Mercatus
  12. Mudra
  13. NrityaX
  14. Online Promotions
  15. Raag
  16. Rangmanch
  17. Scintillations
  18. Scriptus
  19. Sorotic Pegasus
  20. StageX
  21. Udyam
- Administrator account-mapping tool provisions student leaders with PBKDF2-hashed credentials and role-based access control (`ADMIN` / `CLUB_HEAD`).
- Supports instant account deactivation, cryptographically generated password resets, and annual academic rollover (e.g., 2026-27 to 2027-28).

### 2. Request & Approval Workflow
- Status lifecycle: `Submitted` ➔ `Under Review` ➔ `Need Clarification` ➔ `Approved` / `Rejected`
- **Administrative Head Actions:**
  - **Approve:** Direct approval, reserves equipment, and publishes confirmed booking to the schedule.
  - **Reject:** Declines with mandatory reason.
  - **Need Clarification:** Returns request to club head with a question prompt.
- **Clarification Roundtrip:** Club head responds directly to the prompt, returning status to `Under Review`.
- **Immutable Audit Trail:** Chronological log of every actor, action, timestamp, and comment.

### 3. Auditorium Schedule & Conflict Prevention
- Real-time overlap detector: Checks `(startTime < existingEnd && endTime > existingStart)` for same venue and date.
- Blocks double bookings on all campus venues (Main Auditorium, Mini Auditorium, Seminar Hall, Open Air Amphitheatre).
- Confirmed events are published to the mobile-friendly public portal.
- Shields internal approval comments, contact info, and requisition details from public view.

### 4. Campus AV & Stage Equipment Inventory
- Tracks total vs. available quantities (Microphones, Projectors, Digital Podiums, Stage Lighting, Audio Consoles).
- Deducts inventory upon request approval, restores upon cancellation.
- Prevents over-allocation.

### 5. Security Hardening & Cost Protection
- **PBKDF2-HMAC-SHA256 Authentication:** 100,000-iteration per-user salted password hashing via Web Crypto API with constant-time verification.
- **Brute-Force & XSS Defense:** Session-scoped login rate limiting (5 attempts / 60s lockout) and recursive input sanitization (`sanitizeInput` / `sanitizeObject`).
- **`firestore.rules` & `firebase.json`:** Strict RBAC rules denying public access by default, immutable history trails, and CSP/HSTS security headers.
- **Zero-Cost:** Firestore architecture compliant with Firebase Spark free tier and local fallback sync.

---

## 🚀 Running Locally

```bash
# Install dependencies
npm install

# Start local development server
npm run dev

# Production build
npm run build
```
