# LawMittr — Current Progress

**Last updated:** Phase 3 complete (Razorpay + demo payments, meeting credentials, email)  
**Next recommended phase:** Phase 4 — WebRTC video + Socket.IO (when requested)

---

## Phase 1 — Authentication & RBAC ✅

### Backend

| Item | Path / notes |
|------|----------------|
| User model | `backend/src/models/User.ts` — roles: user, lawyer, admin; bcrypt pre-save |
| Auth routes | `POST /api/auth/register`, `login`, `GET /me` |
| Middleware | `auth.middleware.ts`, `role.middleware.ts`, `validate.middleware.ts`, `error.middleware.ts` |
| JWT + env | `config/env.ts`, `config/database.ts` |

### Frontend

| Item | Path / notes |
|------|----------------|
| Pages | `LandingPage`, `LoginPage`, `SignupPage`, `RoleSelectionPage` |
| Dashboards (shell) | `UserDashboard`, `LawyerDashboard`, `AdminDashboard` |
| Auth state | `store/authStore.ts` (Zustand persist) |
| Auth hook | `hooks/useAuth.ts` |
| Protected routes | `components/layout/ProtectedRoute.tsx` |
| Navbar | `components/layout/Navbar.tsx` |

### Phase 1 gaps (intentional / minor)

- Admin dashboard is UI placeholder only — no admin APIs
- No email verification or password reset
- No refresh tokens (JWT expires per `JWT_EXPIRES_IN`)

---

## Phase 2 — Lawyers & Appointments ✅

### Backend models

| Model | File | Purpose |
|-------|------|---------|
| LawyerProfile | `models/LawyerProfile.ts` | specialization, experience, city, languages, consultationFee, rating, ratingCount, bio |
| AvailabilitySlot | `models/AvailabilitySlot.ts` | date, startTime, endTime, status (available/booked); unique per lawyer+date+time |
| Appointment | `models/Appointment.ts` | clientId, lawyerId, slotId (unique), status, notes, amount (set at book from lawyer fee) |

### Backend APIs (live)

See **API_CONTRACTS.md** for full request/response shapes.

- Lawyers: list/filter/paginate, get by id (+ slots), profile CRUD (lawyer), availability CRUD (lawyer)
- Appointments: book (user), get one (user), list/cancel (user), list/update status (lawyer)
- Double booking: atomic `findOneAndUpdate` on slot + unique `slotId` on appointment

### Backend services & fixes

- `services/lawyer.service.ts` — `formatLawyerProfile`, `resolveUserId` (fixes populated `userId` → `[object Object]` in list), `createDefaultLawyerProfile`, `getLawyerUser`
- `utils/pagination.ts` — shared pagination parser/meta

### Frontend — pages & routes

| Route | Component | Access |
|-------|-----------|--------|
| `/lawyers` | `LawyersPage.tsx` | Public |
| `/lawyers/:id` | `LawyerDetailPage.tsx` | Public (`:id` = lawyer **User** id) |
| `/dashboard/user` | `UserDashboard.tsx` | user |
| `/dashboard/lawyer` | `LawyerDashboard.tsx` | lawyer |

### Frontend — API modules

- `api/lawyers.api.ts`
- `api/appointments.api.ts`

### Frontend — reusable components

- `components/lawyers/` — LawyerCard, LawyerFiltersBar, ProfileEditor, AvailabilityManager
- `components/appointments/` — AppointmentCard
- `components/common/` — Pagination, LoadingState, EmptyState
- `components/ui/` — Button, Input, Card, Label, Badge, Spinner

---

## Phase 3 — Payments (Razorpay + Demo) ✅

### Backend — models & fields

| Field | On `Appointment` | Notes |
|-------|------------------|-------|
| `amount` | number | Set from `LawyerProfile.consultationFee` at book |
| `paymentStatus` | pending \| paid \| failed | |
| `paymentMode` | real \| demo | Demo txn id: `DEMO_PAYMENT_<uuid>` |
| `razorpayOrderId` | string | Set on order create |
| `razorpayPaymentId` | string | Razorpay pay id or demo id |
| `meetingId` | string | e.g. `LM-A1B2C3D4` — on confirm |
| `meetingPassword` | string | 8-char hex — on confirm |

### Backend — routes & services

| Item | Path / notes |
|------|----------------|
| Payment routes | `routes/payment.routes.ts` → mounted at `/api/payments` |
| Payment controller | `controllers/payment.controller.ts` |
| Payment service | `services/payment.service.ts` — order, verify, demo, webhook confirm, `confirmAppointmentPayment` |
| Email service | `services/email.service.ts` — nodemailer; skips gracefully if SMTP unset; logs on failure |
| Validators | `validators/payment.validator.ts` |
| Utils | `utils/razorpaySignature.ts`, `utils/meetingCredentials.ts` |
| Webhook | `POST /api/payments/webhook` in `app.ts` (raw body, before JSON parser) |
| Env | Razorpay keys required; `ENABLE_DEMO_PAYMENTS`; optional SMTP |

### Backend — appointment rule changes

- Book → `status: pending`, `paymentStatus: pending` (not confirmed until paid)
- Lawyer `PATCH .../status` — only `completed` \| `cancelled` (not `confirmed`)
- `GET /appointments/me/:id` — for payment page

### Frontend — payment UI

| Route | Component |
|-------|-----------|
| `/appointments/:appointmentId/payment` | `PaymentPage.tsx` |
| `/appointments/:appointmentId/payment/success` | `PaymentSuccessPage.tsx` |
| `/appointments/:appointmentId/payment/failure` | `PaymentFailurePage.tsx` |

| Item | Path |
|------|------|
| API client | `api/payments.api.ts` |
| Types | `types/payment.ts`, `types/razorpay.d.ts` |
| Updated types | `types/appointment.ts` (payment + meeting fields) |

### User flow (implemented)

1. Book on `LawyerDetailPage` → redirect to payment page
2. **Pay with Razorpay** → create order → checkout → verify signature on backend
3. **Continue with Demo Payment** → `POST /payments/demo` (if `ENABLE_DEMO_PAYMENTS`)
4. Success page shows meeting ID/password; email sent if SMTP configured

### Dev utilities

| Script | Command |
|--------|---------|
| Seed demo lawyer | `npm run seed:demo-lawyer` — `demo.lawyer@lawmittr.com` / `DemoLawyer1` |
| Remove demo lawyer | `npm run seed:demo-lawyer:remove` |

Scripts: `src/scripts/seed-demo-lawyer.ts`, `remove-demo-lawyer.ts`

### Phase 3 gaps / ops notes

| Topic | Notes |
|-------|-------|
| Video calling | Meeting credentials exist; WebRTC not built (Phase 4) |
| Email | Use real SMTP host (e.g. `smtp.gmail.com`), not `smtp.example.com` placeholder |
| `.env` must be saved | Server reads file on disk, not unsaved editor buffer |
| Webhook in dev | Use ngrok to expose `POST /api/payments/webhook` for Razorpay dashboard |
| Rating updates | Still not implemented |

---

## Phase 4+ — Not started 🔲

### Phase 4 — Video (WebRTC + Socket.IO)

- [ ] Signaling server (Socket.IO on backend)
- [ ] Room/session per appointment (use existing `meetingId` / `meetingPassword`)
- [ ] Frontend WebRTC UI in consultation flow
- [ ] TURN/STUN config via env

### Phase 5 — AI document analyzer

- [ ] Python FastAPI microservice
- [ ] LangChain + OpenAI/Gemini
- [ ] ChromaDB or Pinecone vector store
- [ ] Upload + RAG query UI for users

### Phase 6 — Community forum / blog

- [ ] Post, comment, category models
- [ ] Moderation flags
- [ ] Public + authenticated views

### Phase 7 — Admin platform

- [ ] Admin APIs: users, lawyers, appointments, content
- [ ] Lawyer verification workflow
- [ ] Wire `AdminDashboard.tsx` to real data

---

## Build & run verification

```bash
cd backend && npm run build   # tsc → dist/
cd frontend && npm run build  # tsc + vite build
```

## Environment files

| File | Purpose |
|------|---------|
| `backend/.env.example` | PORT, MongoDB, JWT, CLIENT_URL, Razorpay, ENABLE_DEMO_PAYMENTS, optional SMTP |
| `frontend/.env.example` | VITE_API_URL |

**Required for Phase 3 backend startup:** `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`

## Git / deployment

- Not yet configured for Vercel/Render
- `.env` is gitignored; never commit secrets
