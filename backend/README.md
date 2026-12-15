# Sanskruti Banquet — Spring Boot 3 Backend

RESTful backend for **Sanskruti Banquet** (Malad East, Mumbai) built with **Java 21**, **Spring Boot 3.4**, **Spring Data JPA / Hibernate**, **Spring Security + JWT**, and **PostgreSQL 18**.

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

## Database Setup (PostgreSQL)

1. Create the database in PostgreSQL:
   ```sql
   CREATE DATABASE sanskruti_banquet;
   ```
2. Copy `.env.example` to `.env` (or export environment variables):
   - `DB_URL=jdbc:postgresql://localhost:5432/sanskruti_banquet`
   - `DB_USERNAME=postgres`
   - `DB_PASSWORD=<your-password>`
   - `JWT_SECRET=<at-least-32-char-secret>`
   - `ADMIN_PASSWORD=<initial-admin-password>`

Hibernate creates/updates the schema automatically (`spring.jpa.hibernate.ddl-auto=update`), and `DataSeeder` populates the initial gallery, packages, menu categories/items, and bootstrap admin user if the tables are empty.

## Running Locally

```powershell
$env:DB_URL="jdbc:postgresql://localhost:5432/sanskruti_banquet"
$env:DB_USERNAME="postgres"
$env:DB_PASSWORD="your_postgres_password"
$env:JWT_SECRET="your-super-secret-jwt-key-at-least-32-chars"
$env:ADMIN_PASSWORD="ChangeMe@123"
mvn spring-boot:run
```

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
