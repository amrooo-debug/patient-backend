# Patient Backend - Cloudflare Workers + Hono + D1

Backend for the **Patient Android application**, built with Cloudflare Workers, Hono, TypeScript, and Cloudflare D1.

It provides the same API structure expected by the Patient Android app, including patient listing, patient details, adding patients, and deleting patients.

## Live API

```text
https://patient-api.amro-patient.workers.dev
```

## Stack

* **Cloudflare Workers** - serverless backend runtime
* **Hono** - lightweight TypeScript web framework
* **Cloudflare D1** - serverless SQLite database
* **TypeScript** - backend programming language
* **Wrangler** - Cloudflare development and deployment CLI

---

# API Reference

## Base URL

```text
https://patient-api.amro-patient.workers.dev
```

All requests and responses use:

```text
application/json
```

CORS is enabled for all routes.

Authentication is not currently required.

---

# Response Convention

Most endpoints return a wrapper in this format:

```json
{
  "status": 200,
  "message": "success",
  "data": {}
}
```

Two endpoints use different response formats to stay compatible with the Android app:

* `POST /patients` returns the created patient directly.
* `DELETE /patients/:id` returns a string `status` value such as `"success"` or `"error"`.

---

# Data Models

## Patient

| Field       | Type        | Description        |
| ----------- | ----------- | ------------------ |
| `id`        | String      | Patient ID         |
| `condition` | String      | Patient condition  |
| `name`      | String      | Patient name       |
| `address`   | String      | Address            |
| `mobile`    | String      | Mobile number      |
| `email`     | String      | Email              |
| `birthdate` | String      | Birthdate          |
| `gender`    | String      | Gender             |
| `photo`     | String      | Patient avatar URL |
| `tests`     | TestModel[] | Patient tests      |

## TestModel

| Field     | Type   | Description |
| --------- | ------ | ----------- |
| `id`      | String | Test ID     |
| `type`    | String | Test type   |
| `reading` | String | Test result |
| `date`    | String | Test date   |

---

# Endpoints

## GET `/`

Health check for the API.

### Response

```json
{
  "status": 200,
  "message": "Patient API is running",
  "data": null
}
```

### Example

```bash
curl https://patient-api.amro-patient.workers.dev/
```

---

## GET `/patients`

Returns all patients ordered by newest first.

Each patient also contains their tests.

### Example Response

```json
{
  "status": 200,
  "message": "success",
  "data": [
    {
      "condition": "Stable",
      "id": "p_0001",
      "name": "Sarah Johnson",
      "address": "221B Baker Street, London",
      "mobile": "+15551234567",
      "email": "sarah.johnson@example.com",
      "birthdate": "1990-04-12",
      "gender": "Female",
      "photo": "https://ui-avatars.com/api/?name=Sarah+Johnson&background=0092FC&color=fff&format=png",
      "tests": [
        {
          "id": "t_0001",
          "type": "Blood Pressure",
          "reading": "120/80 mmHg",
          "date": "2024-01-10"
        }
      ]
    }
  ]
}
```

### Example

```bash
curl https://patient-api.amro-patient.workers.dev/patients
```

---

## GET `/patients/:id`

Returns one patient by ID.

### Example

```bash
curl https://patient-api.amro-patient.workers.dev/patients/p_0001
```

### Patient Not Found

```json
{
  "status": 404,
  "message": "Patient not found",
  "data": null
}
```

---

## POST `/patients`

Creates a new patient.

### Request Body

```json
{
  "name": "John Doe",
  "address": "1 Test St",
  "email": "john@test.com",
  "birthdate": "1991-01-01",
  "gender": "Male",
  "mobile": "+15550000000"
}
```

`name` is required.

The backend automatically creates:

* Patient ID
* Default condition `"Stable"`
* Avatar image
* Created timestamp
* Updated timestamp
* Version value

### Example Response

```json
{
  "condition": "Stable",
  "id": "p_generated-id",
  "name": "John Doe",
  "address": "1 Test St",
  "mobile": "+15550000000",
  "email": "john@test.com",
  "birthdate": "1991-01-01",
  "gender": "Male",
  "photo": "https://ui-avatars.com/api/?name=John%20Doe&background=0092FC&color=fff&format=png",
  "cratedAt": "2026-08-08T10:00:00.000Z",
  "updatedAt": "2026-08-08T10:00:00.000Z",
  "__v": 0
}
```

The `cratedAt` spelling is intentionally preserved because the Android application expects this field name.

### Example

```bash
curl -X POST https://patient-api.amro-patient.workers.dev/patients \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","address":"1 Test St","email":"john@test.com","birthdate":"1991-01-01","gender":"Male","mobile":"+15550000000"}'
```

---

## DELETE `/patients/:id`

Deletes a patient.

The patient's related tests are also removed.

### Success Response

```json
{
  "status": "success",
  "message": "Patient deleted successfully"
}
```

### Patient Not Found

```json
{
  "status": "error",
  "message": "Patient not found"
}
```

### Example

```bash
curl -X DELETE https://patient-api.amro-patient.workers.dev/patients/p_0001
```

---

# Status Codes

| Endpoint               | Success | Error |
| ---------------------- | ------: | ----: |
| `GET /`                |     200 |     - |
| `GET /patients`        |     200 |     - |
| `GET /patients/:id`    |     200 |   404 |
| `POST /patients`       |     201 |   400 |
| `DELETE /patients/:id` |     200 |   404 |

---

# Local Development

Install dependencies:

```bash
npm install
```

Create the local D1 database:

```bash
npm run db:local
```

Seed the local database:

```bash
npm run db:local:seed
```

Start the local API:

```bash
npm run dev
```

The API will run at:

```text
http://127.0.0.1:8787
```

## Local Tests

```bash
curl http://127.0.0.1:8787/
```

```bash
curl http://127.0.0.1:8787/patients
```

```bash
curl http://127.0.0.1:8787/patients/p_0001
```

---

# Deploying to Cloudflare

## 1. Login to Cloudflare

```bash
npx wrangler login
```

## 2. Create the D1 Database

```bash
npx wrangler d1 create patient-db
```

Copy the generated `database_id` into:

```text
wrangler.toml
```

Example:

```toml
[[d1_databases]]

binding = "DB"

database_name = "patient-db"

database_id = "YOUR_DATABASE_ID"
```

## 3. Create the Remote Database Schema

```bash
npm run db:remote
```

## 4. Seed the Remote Database

```bash
npm run db:remote:seed
```

## 5. Deploy the Worker

```bash
npm run deploy
```

Production API:

```text
https://patient-api.amro-patient.workers.dev
```

---

# Android Application Connection

In the Patient Android project, update:

```text
data/src/main/java/com/example/patientandroidproject/data/di/NetworkModule.kt
```

Set:

```kotlin
private const val BASE_URL =
    "https://patient-api.amro-patient.workers.dev/"
```

Keep the trailing `/` because Retrofit requires it.

The communication flow is:

```text
Patient Android App
        |
        | Retrofit
        v
Cloudflare Worker API
        |
        v
Cloudflare D1 Database
```

---

# Managing the Database

View patients in the production database:

```bash
npx wrangler d1 execute patient-db --remote --command "SELECT id, name FROM patients"
```

View Worker logs:

```bash
npx wrangler tail
```

---

# Project Structure

```text
patient-backend/
├── src/
│   └── index.ts
├── schema.sql
├── seed.sql
├── package.json
├── package-lock.json
├── tsconfig.json
├── wrangler.toml
├── .gitignore
└── README.md
```

| File            | Purpose                                |
| --------------- | -------------------------------------- |
| `src/index.ts`  | Hono API and all routes                |
| `schema.sql`    | D1 patients and tests database tables  |
| `seed.sql`      | Sample patient and test data           |
| `wrangler.toml` | Cloudflare Worker and D1 configuration |
| `tsconfig.json` | TypeScript configuration               |
| `package.json`  | Dependencies and npm commands          |
| `.gitignore`    | Files excluded from Git                |
| `README.md`     | Project documentation                  |

---

# Current Features

* Load all patients
* Load patient by ID
* Add a patient
* Delete a patient
* Store patient data in Cloudflare D1
* Store patient tests
* Automatically generate patient avatar images
* Android Retrofit integration
* Cloudflare deployment
