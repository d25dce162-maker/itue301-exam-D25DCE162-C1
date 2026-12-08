# How to run MediSlot

## 1. Prerequisites
Node.js 18+, MongoDB running locally (`mongodb://127.0.0.1:27017`), Git.

## 2. Start backend (Terminal 1)
```bash
cd backend
cp .env.example .env        # Windows: copy .env.example .env
# edit .env -> set JWT_SECRET to any long random text
npm install
npm run seed                # inserts 4 doctors (1 unavailable)
npm start                   # expect: "MongoDB connected" and "running on port 5000"
```
## 3. Start frontend (Terminal 2)
```bash
cd frontend
cp .env.example .env
npm install
npm run dev                 # open http://localhost:5173
```
## 4. First use
1. Create a patient: Postman `POST http://localhost:5000/api/v1/auth/register` body `{"name":"Test","email":"test@x.com","password":"secret1","phone":"9876543210"}`.
2. Log in at http://localhost:5173 with that email/password → book an appointment → see it in My Appointments.
3. Doctor account: register another user, then in mongosh: `use medislot` → `db.users.updateOne({email:"doc@x.com"},{$set:{role:"doctor"}})`. Log in again; "Doctor Panel" appears in the navbar.

## 5. Quick API test order (Postman)
register → login (copy token → Authorization: Bearer) → GET doctors (copy a doctor `_id`) → POST appointments (201) → same POST again (409) → GET appointments/my → PATCH appointments/:id/cancel → (as doctor) PATCH appointments/:id/status `{"status":"checked-in"}`.

## 6. Bundle size measurement (Task 2)
```bash
cd frontend
# A) BEFORE: in src/App.jsx use a normal import:
#    import DoctorPanel from './pages/DoctorPanel.jsx';   (and remove the lazy() line + Suspense)
npm run build           # screenshot/copy the line  dist/assets/index-XXXX.js  NNN kB
# B) AFTER: restore React.lazy + Suspense (git checkout src/App.jsx)
npm run build           # now you see dist/assets/DoctorPanel-XXXX.js as a separate chunk, main is smaller
```
Windows tip: `npm run build > build.txt` then open build.txt. Screenshot #4 = this output.

## 7. DevTools Slow 3G evidence (Screenshot #5)
1. `npm run build && npm run preview` → http://localhost:4173 (add this origin is already allowed by CORS).
2. Log in as the **doctor** user. Open DevTools → Network tab → throttling dropdown → **Slow 3G**; tick "Disable cache"; clear the log.
3. Click **Doctor Panel** in the navbar (or go to /doctor after login). The `DoctorPanel-*.js` request appears in the list and "Loading doctor tools…" shows briefly. Screenshot the Network tab.

## 8. Cache timing (Task 5, Screenshot #6)
Postman shows time at top right of the response and `X-Cache` under Headers. Or curl:
```bash
curl -s -o /dev/null -D - -w "time: %{time_total}s\n" http://localhost:5000/api/v1/doctors | grep -iE "x-cache|time"
```
(Windows PowerShell: use `curl.exe`.) Wait >60 s or call PATCH /doctors/:id (as doctor) to force a MISS. Invalidation proof: GET (HIT) → PATCH doctor `{"isAvailable":false}` → GET (MISS, new value).

## 9. Async reminder (Screenshot #7)
Keep the backend terminal visible, POST an appointment in Postman. Expected order:
`[REMINDER] start …` → `[POST] [/api/v1/appointments] [201] [..ms]` → (2 s later) `[REMINDER] done …`.

## 10. MongoDB Compass (Screenshot #8)
Connect to `mongodb://127.0.0.1:27017` → db `medislot` → `appointments` → screenshot a document.
