# CareBridge Health — Online Doctor Appointment Booking System

A full-stack healthcare appointment platform built with **Java 21 + Spring Boot + JPA/Hibernate + MySQL** and **React.js (Vite)**. Features a calming modern healthcare UI, real-time slot availability with double-booking prevention, live multi-filter search, animated booking drawer, patient dashboard, and admin management portal.

---

## Project Structure

```text
doctor-appointment-system/
├── backend/                   # Spring Boot Maven REST API (Java 21)
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/carebridge/appointment/
│       │   ├── config/        # CORS, BCrypt, DataSeeder (8 doctors + users + sample bookings)
│       │   ├── controller/    # Doctor, Appointment, Auth, Dashboard controllers
│       │   ├── dto/           # Validated request/response records
│       │   ├── exception/     # GlobalExceptionHandler & custom exceptions
│       │   ├── model/         # JPA entities: User, Doctor, Appointment, Enums
│       │   ├── repository/    # Spring Data JPA repositories
│       │   └── service/       # Business logic + unique active-slot enforcement
│       └── resources/
│           ├── application.properties        # MySQL 8 configuration
│           ├── application-dev.properties    # Optional H2 in-memory profile
│           └── schema-mysql-reference.sql    # Optional explicit MySQL DDL + unique key
├── frontend/                  # React.js (Vite) Application
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js         # Proxies /api -> http://localhost:8080
│   └── src/
│       ├── components/        # Navbar, Footer, DoctorCard, DateSlotPicker, BookingDrawer, AuthModal, SmartImage
│       ├── constants/         # Verified Unsplash healthcare photography & SVG fallbacks
│       ├── context/           # AuthContext & ToastContext
│       ├── pages/             # Home, Directory, Doctor Profile, Patient Dashboard, Admin Portal
│       ├── services/api.js    # REST API client
│       └── index.css          # Modern healthcare design system
├── API_ENDPOINTS.md           # Full REST API documentation
├── postman_collection.json    # Importable Postman v2.1 collection
└── .gitignore
```

---

## Key Features

- **Home / Landing Page**: Hero search bar, 6 specialty departments with imagery, Featured Doctors showcase, How It Works, Clinic Facilities gallery, and Patient Testimonials.
- **Doctors Directory**: Live debounced search, specialization filter chips, **Available Today** toggle, consultation fee slider, sort controls, and shimmer loading skeletons.
- **Doctor Profile & Real-Time Booking**: Full bio, weekly schedule pills, custom interactive calendar date picker, live backend time-slot grid (**Available / Selected / Booked**), and symptoms/notes input.
- **Animated Booking Drawer**: Rapid slide-over booking modal accessible directly from Home & Directory doctor cards.
- **Patient Dashboard (`/appointments`)**: Tabbed view (`Upcoming`, `Completed`, `Cancelled`, `All`), status badges, **Reschedule** modal with live slots, and one-click **Cancel** confirmation modal.
- **Admin Portal (`/admin`)**: KPI stats cards, filterable daily bookings table with instant status dropdown (`PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`), and full Doctor CRUD with live photo URL preview.
- **Unique Booking Rule**: Transactional enforcement guarantees no two non-cancelled appointments share `(doctor_id, appointment_date, time_slot)`.
- **Graceful Image Fallbacks**: Every photo uses `<SmartImage />` with an `onError` SVG fallback so broken image icons never appear.

---

## Demo Accounts (Auto-Seeded on Startup)

| Role | Email | Password |
|------|-------|----------|
| **Patient** | `alex.morgan@carebridge.com` | `patient123` |
| **Admin** | `admin@carebridge.com` | `admin123` |
| **Doctor** | `sarah.mitchell@carebridge.com` | `doctor123` |

---

## How to Run Locally

### Prerequisites
- **Java 21+**
- **Maven 3.9+**
- **Node.js 18+ & npm**
- **MySQL 8.x** *(optional — you can use the `dev` H2 profile below if MySQL isn't installed)*

### 1. Database Setup (MySQL)

```sql
CREATE DATABASE IF NOT EXISTS doctor_appointment_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Update `backend/src/main/resources/application.properties` with your MySQL username/password (or set `DB_URL`, `DB_USER`, `DB_PASS` environment variables).

> Optional: Run `backend/src/main/resources/schema-mysql-reference.sql` if you want the MySQL generated-column partial unique index (`uq_active_doctor_slot`) at the database level in addition to the Spring service-layer lock check.

### 2. Run the Spring Boot Backend

```bash
cd backend

# With MySQL (default):
mvn spring-boot:run

# OR without MySQL (in-memory H2 dev profile):
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```

Backend runs at **http://localhost:8080**. On startup, `DataSeeder` automatically populates **8 doctors**, **3 users**, and **5 sample appointments**.

### 3. Run the React Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at **http://localhost:5173** and proxies `/api` requests to `http://localhost:8080`.

---

## Testing APIs

Import [postman_collection.json](./postman_collection.json) into Postman, or browse [API_ENDPOINTS.md](./API_ENDPOINTS.md) for endpoint details.

Run backend tests:
```bash
cd backend
mvn test
```

Build frontend for production:
```bash
cd frontend
npm run build
```
