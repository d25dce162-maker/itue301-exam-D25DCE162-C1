# Task → file map (each task is also provided as its own ZIP)

| Task | What | Main files |
|---|---|---|
| 1 | React architecture, routing, state | frontend/src/{App.jsx, main.jsx, context/AuthContext.jsx, components/*, pages/*} |
| 2 | API consumption, lazy loading, performance | frontend/src/services/api.js, pages/MyAppointmentsPage.jsx, pages/BookAppointmentPage.jsx, App.jsx (lazy/Suspense) |
| 3 | Express REST API, middleware, JWT | backend/{server.js, routes/*, controllers/authController.js, middleware/*} |
| 4 | Mongoose models, booking rules, seed | backend/{models/*, controllers/appointmentController.js, scripts/seedDoctors.js, config/db.js} |
| 5 | Caching + event-driven | backend/{controllers/doctorController.js, events/*, listeners/*} |
