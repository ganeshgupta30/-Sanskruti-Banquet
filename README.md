# Sanskruti Banquet — Full-Stack Venue Booking & Management Platform

A full-stack luxury hospitality web application for **Sanskruti Banquet** (Kedarmal Road, Malad East, Mumbai), built with a responsive HTML/CSS/JavaScript frontend, a **Java 21 + Spring Boot 3.4** REST API, **Spring Security + JWT** authentication, and **Supabase (PostgreSQL)** cloud persistence.

---

## Key Features

### Public Website (`index.html`)
- **Responsive Showcase:** Hero section, venue overview, events, facilities, Google Maps embed, and direct Call / WhatsApp quick actions.
- **Filterable Venue Gallery & Lightbox:** Category filters (`Interior`, `Stage`, `Seating`, `Decoration`, `Dining`) with keyboard-accessible modal inspection.
- **Dynamic Food Menu & Packages:** Hydrated live from `/api/v1/menu` and `/api/v1/packages` with automatic static fallback (`js/data.js`) when offline.
- **Live Date Availability Check:** Real-time check via `GET /api/v1/bookings/availability?date=YYYY-MM-DD` when visitors pick an event date.
- **Customer Enquiries:** Online booking enquiry (`SB-BK-...`), venue walkthrough scheduling (`SB-VS-...`), and quick contact forms with client + server validation and unique reference codes.

### Admin Management Portal (`admin.html`)
- **JWT Authentication:** Protected login via `POST /api/v1/auth/login` with `BCrypt` password hashing and `ROLE_ADMIN` authorization.
- **Enquiry Workflow:** Filter, review, add admin notes, update statuses (`PENDING`, `CONFIRMED`, `COMPLETED`, `CANCELLED`, `NEW`, `IN_PROGRESS`, `RESOLVED`), and prevent double-booking on confirmed dates.
- **Content Management:** Create, toggle visibility/availability, edit, and delete Food Menu categories & items, Event Packages, and Venue Gallery cards.

---

## Tech Stack

- **Frontend:** HTML5, CSS3, Vanilla JavaScript (`Fetch API`)
- **Backend:** Java 21, Spring Boot 3.4.3, Spring MVC, Spring Data JPA, Hibernate, Spring Security, JJWT `0.12.6`, Jakarta Bean Validation, Maven
- **Database:** Supabase Cloud PostgreSQL (H2 in PostgreSQL mode for automated tests)

---

## Project Structure

```text
Sanskruti-Banquet/
├── index.html                  # Public venue website
├── admin.html                  # Admin management portal
├── start-website.bat           # One-click Windows launcher
├── css/
│   ├── styles.css              # Design system & responsive styles
│   └── admin.css               # Admin portal styles
├── js/
│   ├── api.js                  # Shared REST API client
│   ├── data.js                 # Static catalog fallback data
│   ├── main.js                 # Public site interactivity & forms
│   └── admin.js                # Admin portal controller
├── images/                     # Venue photographs (hero, facade, interior, stage, seating, decor, dining)
└── backend/
    ├── pom.xml
    ├── start-backend.ps1       # PowerShell launcher (loads backend/.env)
    ├── .env.example            # Environment variable template
    ├── README.md               # Backend-specific API & setup notes
    └── src/
        ├── main/java/com/sanskrutibanquet/
        │   ├── config/         # SecurityConfig, WebConfig, JpaAuditingConfig, DataSeeder
        │   ├── controller/     # Auth, Booking, Appointment, Contact, Menu, Package, Gallery, Health
        │   ├── dto/            # Java 21 record DTOs + Bean Validation + ApiResponse/PagedResponse
        │   ├── entity/         # JPA entities & status enums
        │   ├── exception/      # GlobalExceptionHandler & custom exceptions
        │   ├── repository/     # Spring Data JPA repositories
        │   ├── security/       # JwtService, JwtAuthenticationFilter, UserDetailsService
        │   └── service/        # Transactional business logic
        ├── main/resources/
        │   └── application.properties
        └── test/               # Integration tests (MockMvc + H2 PostgreSQL mode)
```

---

## Quick Start (Local Development)

### Prerequisites
- **Java 21** (`JDK 21`)
- **Maven 3.9+** (or IntelliJ IDEA bundled Maven)
- **PostgreSQL** or a **Supabase** PostgreSQL project

### 1. Configure Environment Variables
Copy `backend/.env.example` to `backend/.env` and fill in your credentials (`backend/.env` is excluded by `.gitignore`):

```env
SERVER_PORT=8080
DB_URL=jdbc:postgresql://<your-supabase-session-pooler-host>:5432/postgres?sslmode=require
DB_USERNAME=postgres.<your-project-ref>
DB_PASSWORD=<your-database-password>
JWT_SECRET=<at-least-32-character-random-secret>
ADMIN_USERNAME=admin
ADMIN_PASSWORD=<your-admin-password>
```

### 2. Run the Application
On Windows:
```powershell
.\backend\start-backend.ps1
```
Or double-click `start-website.bat`.

Spring Boot serves both the REST API and the frontend:
- **Public Website:** `http://localhost:8080/`
- **Admin Portal:** `http://localhost:8080/admin.html`

### 3. Run Automated Tests
```powershell
cd backend
mvn test
```

---

## REST API Summary

| Resource | Public Endpoints | Admin Endpoints (`Authorization: Bearer <token>`) |
|---|---|---|
| **Auth** | `POST /api/v1/auth/login` | `GET /api/v1/auth/me` |
| **Bookings** | `GET /api/v1/bookings/availability`, `POST /api/v1/bookings` | `GET`, `GET /{id}`, `PUT /{id}`, `PATCH /{id}/status`, `DELETE /{id}` |
| **Appointments** | `POST /api/v1/appointments` | `GET`, `GET /{id}`, `PUT /{id}`, `PATCH /{id}/status`, `DELETE /{id}` |
| **Contacts** | `POST /api/v1/contacts` | `GET`, `GET /{id}`, `PUT /{id}`, `DELETE /{id}` |
| **Menu** | `GET /api/v1/menu`, `GET /api/v1/menu/items/{id}` | `POST/PUT/DELETE /categories`, `POST/PUT/DELETE /items` |
| **Packages** | `GET /api/v1/packages`, `GET /api/v1/packages/{id}` | `GET /admin`, `POST`, `PUT /{id}`, `DELETE /{id}` |
| **Gallery** | `GET /api/v1/gallery`, `GET /api/v1/gallery/{id}` | `GET /admin`, `POST`, `PUT /{id}`, `DELETE /{id}` |
| **Health** | `GET /api/v1/health` | — |
