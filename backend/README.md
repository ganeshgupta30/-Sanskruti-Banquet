# Sanskruti Banquet — Spring Boot 3 Backend

RESTful backend for **Sanskruti Banquet** (Malad East, Mumbai) built with **Java 21**, **Spring Boot 3.4**, **Spring Data JPA / Hibernate**, **Spring Security + JWT**, and **Supabase PostgreSQL**.

## Architecture

```
backend/src/main/java/com/sanskrutibanquet/
├── config/       # SecurityConfig, JpaAuditingConfig, DataSeeder
├── controller/   # REST controllers (/api/v1/*)
├── dto/          # Request/Response Java records + Bean Validation
├── entity/       # JPA entities, relationships, and enums
├── exception/    # GlobalExceptionHandler & domain exceptions
├── repository/   # Spring Data JPA repositories
├── security/     # JwtService, JwtAuthenticationFilter, UserDetailsService
└── service/      # Transactional business logic
```

## Database Setup (Supabase Cloud PostgreSQL)

The Supabase project (`sanskruti-banquet`, ref `tlzsrctyakbmzjpvcshr`, region `ap-south-1`) already has the PostgreSQL schema, foreign keys, indexes, RLS lockdown, and initial catalog data (`gallery_items`, `banquet_packages`, `menu_categories`, `menu_items`) applied.

1. In your Supabase Dashboard (`https://supabase.com/dashboard/project/tlzsrctyakbmzjpvcshr`), click **Connect** and select **Session pooler** (port `5432`, IPv4 compatible).
2. Set your environment variables (see `.env.example`):
   - `DB_URL` (e.g. `jdbc:postgresql://aws-1-ap-south-1.pooler.supabase.com:5432/postgres?sslmode=require`)
   - `DB_USERNAME` (`postgres.tlzsrctyakbmzjpvcshr`)
   - `DB_PASSWORD` (your Supabase database password)
   - `JWT_SECRET` (at least 32 characters)
   - `ADMIN_PASSWORD` (password for initial `admin` account, hashed with BCrypt on first run)

> **Why Session Pooler (`5432`) instead of Transaction Pooler (`6543`)?**
> Hibernate uses server-side prepared statements by default, which require Session mode on port `5432`. If you ever use port `6543`, append `&prepareThreshold=0` to `DB_URL`.

## Running Locally (Full-Stack Website + API)

Spring Boot serves both the REST API (`/api/v1/*`) and the static website (`index.html`, `admin.html`) on `http://localhost:8080`.

1. Copy `.env.example` to `.env` inside `backend/` and fill in your Supabase `DB_PASSWORD`, `JWT_SECRET`, and `ADMIN_PASSWORD`.
2. Start the server with one command:
   ```powershell
   .\start-backend.ps1
   ```
3. Open:
   - Public Website: `http://localhost:8080/`
   - Admin Portal: `http://localhost:8080/admin.html`

## Running Tests

```powershell
mvn test
```

## API Overview

| Module | Public Endpoints | Admin Endpoints (JWT `Bearer`) |
|---|---|---|
| **Auth** | `POST /api/v1/auth/login` | `GET /api/v1/auth/me` |
| **Bookings** | `POST /api/v1/bookings` | `GET`, `GET /{id}`, `PUT /{id}`, `PATCH /{id}/status`, `DELETE /{id}` |
| **Appointments** | `POST /api/v1/appointments` | `GET`, `GET /{id}`, `PUT /{id}`, `PATCH /{id}/status`, `DELETE /{id}` |
| **Contacts** | `POST /api/v1/contacts` | `GET`, `GET /{id}`, `PUT /{id}`, `DELETE /{id}` |
| **Menu** | `GET /api/v1/menu`, `GET /api/v1/menu/items/{id}` | `POST/PUT/DELETE /categories`, `POST/PUT/DELETE /items` |
| **Packages** | `GET /api/v1/packages`, `GET /api/v1/packages/{id}` | `GET /admin`, `POST`, `PUT /{id}`, `DELETE /{id}` |
| **Gallery** | `GET /api/v1/gallery`, `GET /api/v1/gallery/{id}` | `GET /admin`, `POST`, `PUT /{id}`, `DELETE /{id}` |
