# CareBridge REST API Documentation

**Base URL:** `http://localhost:8080/api`  
**CORS Enabled:** `http://localhost:5173`, `http://localhost:3000`, `http://127.0.0.1:5173`, `http://127.0.0.1:3000`

---

## Auth & Users

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/auth/register` | Register a new user (`PATIENT`, `DOCTOR`, or `ADMIN`). Passwords are hashed with BCrypt. |
| `POST` | `/auth/login` | Authenticate user with `email` and `password`. |
| `GET`  | `/auth/users` | List registered users (passwords omitted). |

## Doctors

| Method | Endpoint | Query / Body | Description |
|--------|----------|--------------|-------------|
| `GET` | `/doctors` | `search`, `specialization`, `minFee`, `maxFee`, `availableToday`, `sortBy` (`rating`, `fee_asc`, `fee_desc`, `experience`, `name`) | List and filter doctors. |
| `GET` | `/doctors/specializations` | — | List distinct specializations with counts. |
| `GET` | `/doctors/{id}` | — | Retrieve full doctor details. |
| `GET` | `/doctors/{id}/slots` | `date=YYYY-MM-DD` | Real-time time slot availability (`booked`, `available`, `dayAvailable`). |
| `POST` | `/doctors` | Doctor JSON | Create a new doctor (Admin). |
| `PUT` | `/doctors/{id}` | Doctor JSON | Update doctor details & photo URLs (Admin). |
| `DELETE` | `/doctors/{id}` | — | Remove a doctor from the directory (Admin). |

## Appointments

| Method | Endpoint | Query / Body | Description |
|--------|----------|--------------|-------------|
| `GET` | `/appointments` | `patientId`, `doctorId`, `date`, `status` | List filtered appointments. |
| `GET` | `/appointments/{id}` | — | Get a single appointment. |
| `POST` | `/appointments` | `{ patientId, doctorId, appointmentDate, timeSlot, notes }` | Book an appointment. Returns `409 Conflict` if slot is already booked (where status ≠ `CANCELLED`). |
| `PATCH` | `/appointments/{id}/status` | `{ status }` | Update status (`PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`). |
| `PUT` | `/appointments/{id}/reschedule` | `{ appointmentDate, timeSlot, notes }` | Reschedule appointment with conflict check. |
| `DELETE` | `/appointments/{id}` | `hard=false` (default) | Marks appointment as `CANCELLED` (or deletes permanently if `hard=true`). |

## Dashboard

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/dashboard/stats` | Returns total doctors, patients, today's bookings, status breakdown, and confirmed revenue. |

## Standard Error Response

```json
{
  "timestamp": "2026-12-27T12:30:00",
  "status": 409,
  "error": "Conflict",
  "message": "The selected slot (10:30 AM on 2026-12-28) is already booked for Dr. Sarah Mitchell. Please pick another slot."
}
```
