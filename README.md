<<<<<<< HEAD
# MediSlot – Clinic Appointment Booking System

ITUE301 Open-Book Practical Examination (Set B). Student: **[Krisha Vegad] · Roll No: [D25DCE162] · Batch: [c1-c]**

## 1. Project overview
MediSlot lets patients book clinic appointments (in-person or video) with doctors, track and cancel them, while doctors manage appointment progress. MERN stack: React (Vite) + Express + MongoDB (Mongoose).

## 2. Features
- Login with JWT (1 hour), role-based routes (patient / doctor / admin), dark mode, responsive UI.
- Booking with live payable fee (video = 20% off), server-side fee calculation, double-booking prevention (409).
- My Appointments: statistics, status + visit-type filters (client-side), cancel without refetch.
- Doctor Panel lazy-loaded (separate JS chunk).
- `GET /doctors` cached 60 s (`X-Cache` HIT/MISS), invalidated on doctor update.
- Event-driven reminder (EventEmitter) that never blocks the booking response.

## 3. Technology stack
React 18, Vite, React Router DOM, Context API, hooks, Lucide icons, plain CSS · Node.js, Express, MongoDB, Mongoose, bcryptjs, jsonwebtoken, dotenv, cors, node-cache, EventEmitter.

## 4. Folder structure
```
itue301-exam-[ROLL_NUMBER]-[BATCH]/
├── frontend/  (src/components, context, pages, services, App.jsx, main.jsx, index.css)
├── backend/   (config, controllers, middleware, models, routes, events, listeners, scripts, utils, server.js)
├── screenshots/
├── README.md  HOW_TO_RUN.md  COMMIT_STEPS.md  TASKS.md
└── .gitignore
```

## 5. Prerequisites
Node.js 18+ (20/22 fine), npm, MongoDB Community Server 6/7 (or a MongoDB Atlas URI), Git, Postman (for screenshots).

## 6. MongoDB setup
Install MongoDB Community and start it (Windows: it runs as a service; macOS: `brew services start mongodb-community`; Linux: `sudo systemctl start mongod`). Default URI: `mongodb://127.0.0.1:27017/medislot`. Collections (`users`, `doctors`, `appointments`) are created automatically.

## 7. Environment variables
`backend/.env` (copy from `.env.example`): `PORT=5000`, `MONGO_URI=mongodb://127.0.0.1:27017/medislot`, `JWT_SECRET=<long random string>`.
`frontend/.env` (copy from `.env.example`): `VITE_API_URL=http://localhost:5000`. Never commit `.env`.

## 8. Backend run
```bash
cd backend && cp .env.example .env     # then edit JWT_SECRET
npm install
npm start                               # http://localhost:5000
```
## 9. Frontend run
```bash
cd frontend && cp .env.example .env
npm install
npm run dev                             # http://localhost:5173
```
## 10. Seed doctors
`cd backend && npm run seed` → inserts 4 doctors (Dr. Vikram Desai has `isAvailable:false`). Re-running replaces all doctors.

## 11. Create a doctor account
Register normally in the app/API (role is always `patient`), then promote in MongoDB:
```js
// mongosh
use medislot
db.users.updateOne({ email: "doctor@example.com" }, { $set: { role: "doctor" } })
```
(or edit the `role` field in MongoDB Compass). Log in again to get a token containing the new role.

## 12. API endpoints
| Method | Path | Auth | Description |
|---|---|---|---|
| POST | /api/v1/auth/register | – | Register (role forced to `patient`) → 201 |
| POST | /api/v1/auth/login | – | Returns JWT (1 h) + user → 200 |
| GET | /api/v1/doctors | – | List doctors (cached, `X-Cache`) |
| PATCH | /api/v1/doctors/:id | doctor, admin | Update doctor, clears cache |
| POST | /api/v1/appointments | patient | Book appointment → 201 / 400 / 409 |
| GET | /api/v1/appointments/my | any logged-in | My appointments, newest first, doctor populated |
| PATCH | /api/v1/appointments/:id/cancel | owner | Cancel `booked` appointment (403 / 400) |
| PATCH | /api/v1/appointments/:id/status | doctor, admin | Move forward one step only |

Status codes used: 200, 201, 400, 401, 403, 404, 409, 500. Errors: `{ "success": false, "message": "..." }` (no stack traces).

## 13. Example requests / responses
```http
POST /api/v1/auth/register
{ "name":"Pat","email":"pat@x.com","password":"secret1","phone":"9876543210","role":"doctor" }
→ 201 { "success":true,"data":{ "id":"…","name":"Pat","email":"pat@x.com","phone":"9876543210","role":"patient" } }

POST /api/v1/auth/login   { "email":"pat@x.com","password":"secret1" }
→ 200 { "success":true,"token":"<jwt>","user":{ "id":"…","name":"Pat","email":"pat@x.com","role":"patient" } }

POST /api/v1/appointments   (Authorization: Bearer <jwt>)
{ "doctorId":"<id>","date":"2026-12-11","timeSlot":"09:00","visitType":"video","fee":9999 }
→ 201 { "success":true,"data":{ "appointmentNo":"MS17967201350156319","timeSlot":"09:00","visitType":"video","fee":960,"status":"booked", … } }
   (fee 9999 from the client is ignored; server computed 1200 × 0.8)
Same slot again → 409 { "success":false,"message":"This time slot is already booked for the selected doctor" }
Past date        → 400 { "success":false,"message":"Appointment date cannot be in the past" }
Skip a status    → 400 { "success":false,"message":"Invalid status change from booked to completed. Next allowed: checked-in" }
```

## 14. Richardson Maturity Model
**Level 2** (HTTP verbs + resources).
The API uses resource URLs (`/doctors`, `/appointments`) with proper verbs (GET/POST/PATCH) and status codes (201, 400, 401, 403, 404, 409), but responses carry no hypermedia links (HATEOAS), so Level 3 is not reached.

## 15. Bundle size comparison (fill with YOUR build output)
| Build | Main JS bundle size |
|---|---|
| Before lazy loading | ______ kB (from `npm run build`) |
| After lazy loading | ______ kB (from `npm run build`) |

How: see HOW_TO_RUN.md §6 (before = static import of DoctorPanel, after = `React.lazy`). DoctorPanel appears as its own `DoctorPanel-*.js` chunk.

## 16. Cache performance (fill with YOUR measurements)
| Request | Cache status | Response time |
|---|---|---|
| 1 | MISS | ____ ms |
| 2 | MISS | ____ ms |
| 3 | MISS | ____ ms |
| 4 | HIT | ____ ms |
| 5 | HIT | ____ ms |
| 6 | HIT | ____ ms |
| Average MISS | | (r1+r2+r3)/3 |
| Average HIT | | (r4+r5+r6)/3 |

Note: with a single `GET /doctors` the first request is a MISS and the next ones are HITs. To get three MISS rows, call `PATCH /doctors/:id` (clears the cache) before each of the first three timed requests. See HOW_TO_RUN.md §7.

## 17. Cache interpretation (write after measuring)
A HIT is served from process memory and skips the MongoDB round trip, so it should be faster than a MISS. Write 2–3 lines using YOUR averages (e.g. "HIT was X× faster"). Local MongoDB is fast, so the gap may be small; on a remote database it grows.

## 18. Event-driven processing
`POST /appointments` saves the appointment, then calls `appointmentEvents.emit('appointment-booked', {...})` and immediately returns **201**. `reminderListener` (registered once in `server.js`) logs `[REMINDER] start`, waits 2 s (simulated SMS), logs `[REMINDER] done`; errors are caught inside the listener. The request logger prints the POST line before `[REMINDER] done`, proving the response did not wait.

## 19. Scaling analysis
With three instances, each `node-cache` is separate, so one instance may serve stale doctor data after a PATCH on another; use Redis as a shared cache with TTL and invalidation. An in-process EventEmitter only reaches listeners in the same process and loses events on a crash, so use a durable queue/broker (RabbitMQ, SQS, BullMQ on Redis). Two simultaneous bookings can both pass the "slot free?" check (race condition); protect with a unique partial index on `{doctorId, date, timeSlot}` where `status != 'cancelled'` (or a transaction) so MongoDB rejects the second insert atomically (→ 409). Keep the backend stateless (JWT, no sessions in memory) so any instance can serve any request behind a load balancer.

## 20. Screenshots checklist (save in `screenshots/`)
- [ ] 1. MyAppointmentsPage with cards, status badges and both filters
- [ ] 2. Postman POST appointment → 201
- [ ] 3. Postman 409 double booking
- [ ] 4. Build output showing separate DoctorPanel chunk
- [ ] 5. DevTools Network (Slow 3G) showing DoctorPanel chunk loading on /doctor
- [ ] 6. Postman headers X-Cache MISS and HIT
- [ ] 7. Console: POST response logged before `[REMINDER] done`
- [ ] 8. MongoDB Compass showing a saved Appointment document

## 21. GitHub submission
See COMMIT_STEPS.md. Repository must be public and named exactly `itue301-exam-[ROLL_NUMBER]-[BATCH]` (e.g. `itue301-exam-24it045-A`).
=======
# itue301-exam-D25DCE162-C1
>>>>>>> 966415f100d6e418a1ed9f1db767ee4cf49d80ba
