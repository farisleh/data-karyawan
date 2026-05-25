# Employee CRUD Web Application

A full-stack Employee Management system built for the Wilmar Technical Test.

## Tech Stack

- **Backend**: Node.js + Express.js (TypeScript) + Drizzle ORM
- **Frontend**: React + Vite + TanStack Router + Tailwind CSS + shadcn/ui
- **Database**: PostgreSQL (via Docker)

---

## Prerequisites

- Node.js ≥ 20
- Docker & Docker Compose

---

## Setup Instructions

### Option A — Run Everything at Once (recommended)

```bash
# 1. Install all dependencies
npm install                  # root (concurrently)
npm run install:all          # backend + frontend

# 2. Copy and configure backend env
cp backend/.env.example backend/.env

# 3. Start DB container
npm run dev:db

# 4. Run DB migration (first time only)
npm run db:migrate

# 5. (Optional) Seed test data
npm run db:seed

# 6. Start backend + frontend together
npm run dev
```

| URL | Service |
|---|---|
| http://localhost:5173 | Frontend |
| http://localhost:3000 | Backend API |

### Available Root Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start backend + frontend in parallel |
| `npm run dev:db` | Start only the PostgreSQL container |
| `npm run dev:all` | Start DB, then backend + frontend |
| `npm run install:all` | Install deps for backend and frontend |
| `npm run db:migrate` | Apply pending DB migrations |
| `npm run db:generate` | Generate migration file from schema changes |
| `npm run db:push` | Push schema directly to DB (dev shortcut) |
| `npm run db:seed` | Insert 20 fake employees for testing |
| `npm run db:studio` | Open Drizzle Studio (visual DB browser) |

---

### Option B — Manual Setup

#### 1. Start PostgreSQL with Docker

```bash
docker compose up -d
```

This starts PostgreSQL on port **5432** with:
- User: `postgres`
- Password: `postgres`
- Database: `employee_db`

#### 2. Backend Setup

```bash
cd backend
cp .env.example .env
npm install
npm run migrate      # applies DB migrations
npm run db:seed      # (optional) seed test data
npm run dev          # starts on http://localhost:3000
```

#### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev       # starts on http://localhost:5173
```

Open http://localhost:5173 in your browser.

---

## Environment Variables

### Backend (`backend/.env`)

| Variable | Description | Default |
|---|---|---|
| `DATABASE_URL` | PostgreSQL connection string | `postgres://postgres:postgres@localhost:5432/employee_db` |
| `PORT` | Server port | `3000` |
| `GROQ_API_KEY` | Groq API key for OCR (optional) | — |

---

## API Endpoints

### Employees

| Method | Path | Description |
|---|---|---|
| GET | `/api/employees` | List with pagination, search, sort |
| GET | `/api/employees/:id` | Get single employee |
| POST | `/api/employees` | Create employee |
| PUT | `/api/employees/:id` | Update employee |
| DELETE | `/api/employees/:id` | Delete employee |

**Query params for GET /api/employees:**
- `search` — filter by Name or NIK
- `sortBy` — `Name` | `Birthdate` | `Sex` | `Salary`
- `sortDir` — `asc` | `desc`
- `page` — page number (default: 1)
- `limit` — page size (default: 10)

### OCR (Level 2 — requires GROQ_API_KEY)

| Method | Path | Description |
|---|---|---|
| POST | `/api/ocr/plate` | Upload car plate image for OCR |

**Request:** `multipart/form-data` with field `file` (jpg/png, max 5 MB)  
**Response:**
```json
{
  "plate_text": "B 1234 CD",
  "confidence": 0.92,
  "provider": "groq-vision",
  "processing_ms": 135
}
```

Rate limit: **5 requests/min per IP**

---

## Auto-generated Employee ID

Format: `YYYYMMnnnnn`  
Example: `20250500001`
- `YYYY` = year of creation
- `MM` = month of creation
- `nnnnn` = 5-digit running number, **reset monthly**

---

## Level 2 — OCR Provider Choice

**Provider chosen: Groq (meta-llama/llama-4-scout-17b-16e-instruct)**

**Why:** Groq provides a free tier with fast inference, is OpenAI API-compatible (no extra SDK needed), and Llama 4 Scout supports vision for reading license plates accurately.

### Normalization Rules
1. Uppercase all letters
2. Keep only `[A-Z0-9]` and single spaces
3. Compress multiple spaces to one

### Flow Process
```
User uploads image (jpg/png, ≤ 5MB)
       ↓
POST /api/ocr/plate (rate-limited: 5 req/min/IP)
       ↓
Validate: file type + size
       ↓
Encode image as base64
       ↓
Send to Groq Llama 4 Scout with vision prompt
       ↓
Parse response text
       ↓
Normalize: uppercase, strip non-alphanumeric, compress spaces
       ↓
Validate Indonesian plate regex (optional)
       ↓
Return JSON: { plate_text, confidence, provider, processing_ms }
```

---

## DB Backup

To create a backup:
```bash
docker exec -t employee-crud-postgres-1 pg_dump -U postgres employee_db > db_backup.sql
```

To restore:
```bash
cat db_backup.sql | docker exec -i employee-crud-postgres-1 psql -U postgres employee_db
```

---

## Performance Notes

- Server-side pagination and filtering — only fetches the rows you need
- Indexes on `Name`, `Birthdate`, `Sex`, `Salary` for fast sorting on 100k+ rows
- `ILIKE` search with index-friendly patterns
