# Servify — Multi-Vendor Service Marketplace

A full-stack multi-vendor service marketplace platform inspired by Sheba.xyz. Built with **Next.js 16**, **Prisma 7**, **SQLite**, and **Docker**.

---

## 🚀 Quick Start

### Option 1: Docker (Recommended)

```bash
# Build and start the containers
docker compose build
docker compose up

# The app is now running at http://localhost:3000
# Database is auto-created and seeded on first launch
```

### Option 2: Local Development

```bash
# 1. Install dependencies
npm install

# 2. Generate Prisma client
npx prisma generate

# 3. Create and migrate the database
npx prisma migrate dev --name init

# 4. Seed the database with sample data
npx tsx prisma/seed.ts

# 5. Start the development server
npm run dev

# The app is now running at http://localhost:3000
```

---

## 🔑 Test Credentials

After seeding, you can log in with any of the following accounts:

| Role   | Email                  | Password     |
|--------|------------------------|--------------|
| Admin  | admin@servify.com      | password123  |
| Vendor | alice@servify.com      | password123  |
| Vendor | bob@servify.com        | password123  |
| Vendor | carol@servify.com      | password123  |
| User   | john@example.com       | password123  |
| User   | jane@example.com       | password123  |

---

## 🏗️ Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                    Client (Browser)                          │
│  ┌─────────┐ ┌──────────┐ ┌───────────┐ ┌───────────────┐  │
│  │ Landing │ │ Services │ │ Auth       │ │ Dashboards     │  │
│  │ Page    │ │ Catalog  │ │ Pages      │ │ (User/Vendor/  │  │
│  │         │ │          │ │            │ │  Admin)        │  │
│  └────┬────┘ └────┬─────┘ └─────┬──────┘ └───────┬───────┘  │
│       │           │             │                │          │
│       └───────────┴─────────────┴────────────────┘          │
│                          │                                   │
│                   fetch() / Authorization: Bearer <JWT>      │
└──────────────────────────┼──────────────────────────────────┘
                           │
┌──────────────────────────▼──────────────────────────────────┐
│               Next.js 16 API Routes (App Router)             │
│                                                              │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌─────────────┐  │
│  │ /api/auth │  │ /api/    │  │ /api/    │  │ /api/payment │  │
│  │ (register │  │ services │  │ orders   │  │ /process     │  │
│  │  /login   │  │ (CRUD +  │  │ (create  │  │ (simulated   │  │
│  │  /me)     │  │  search) │  │  /list/  │  │  sandbox)    │  │
│  └─────┬─────┘  │          │  │  update) │  └──────┬───────┘  │
│        │        └────┬─────┘  └────┬─────┘         │         │
│        │             │             │               │         │
│        └─────────────┴─────────────┴───────────────┘         │
│                          │                                   │
│                  JWT Auth Middleware                          │
│          ┌──────────────┼──────────────┐                     │
│          │              │              │                     │
│       ADMIN          VENDOR         USER                     │
│          │              │              │                     │
└──────────┼──────────────┼──────────────┼─────────────────────┘
           │              │              │
┌──────────▼──────────────▼──────────────▼─────────────────────┐
│              Prisma 7 ORM + libSQL Adapter                    │
│                                                              │
│                    ┌──────────────┐                           │
│                    │   SQLite DB  │                           │
│                    │  (dev.db)    │                           │
│                    └──────┬───────┘                           │
│                           │                                   │
│  ┌───────┐ ┌──────────┐ ┌───────┐ ┌───────┐ ┌───────────┐  │
│  │ User  │ │ Category │ │Service│ │ Order │ │ Payment   │  │
│  └───────┘ └──────────┘ └───────┘ └───────┘ └───────────┘  │
└──────────────────────────────────────────────────────────────┘
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | Next.js 16 (App Router), React 19, TypeScript |
| **Styling** | TailwindCSS 4 |
| **Backend** | Next.js API Routes (serverless functions) |
| **Database** | SQLite via Prisma 7 + libSQL adapter |
| **Auth** | JWT (jsonwebtoken) + bcryptjs |
| **Containerization** | Docker multi-stage build |
| **Runtime** | Node.js 20 (Alpine) |

### Project Structure

```
.
├── Dockerfile              # Multi-stage Docker build
├── docker-compose.yml      # Docker orchestration
├── next.config.ts          # Next.js config (standalone output)
├── package.json             # Dependencies & scripts
├── prisma.config.ts         # Prisma 7 configuration
├── .env                     # Environment variables
│
├── prisma/
│   ├── schema.prisma        # Database schema (5 models)
│   ├── migrations/          # SQL migration files
│   ├── seed.ts              # Sample data seeder
│   └── dev.db               # SQLite database file
│
└── src/
    ├── app/
    │   ├── layout.tsx       # Root layout (Navbar + Footer)
    │   ├── page.tsx         # Landing page (hero, search, categories)
    │   │
    │   ├── api/
    │   │   ├── auth/
    │   │   │   ├── register/route.ts   # POST - Create account
    │   │   │   ├── login/route.ts      # POST - Sign in
    │   │   │   └── me/route.ts         # GET - Current user
    │   │   ├── services/
    │   │   │   ├── route.ts            # GET (list+search) / POST (create)
    │   │   │   └── [id]/route.ts       # GET / PUT / DELETE
    │   │   ├── categories/route.ts     # GET (list) / POST (admin create)
    │   │   ├── orders/
    │   │   │   ├── route.ts            # GET (list) / POST (create)
    │   │   │   └── [id]/route.ts       # GET / PUT (status update)
    │   │   ├── payment/process/route.ts # POST (simulated sandbox)
    │   │   └── users/route.ts          # GET (admin only)
    │   │
    │   ├── auth/
    │   │   ├── login/page.tsx          # Sign in form
    │   │   └── register/page.tsx       # Sign up with role selector
    │   │
    │   ├── services/
    │   │   ├── page.tsx                # Browse + search + filter
    │   │   └── [id]/page.tsx           # Service detail + booking
    │   │
    │   ├── categories/
    │   │   ├── page.tsx                # All categories
    │   │   └── [slug]/page.tsx         # Category detail
    │   │
    │   ├── checkout/[id]/page.tsx      # Payment flow + mock card
    │   ├── payment/success/page.tsx    # Order confirmation
    │   │
    │   └── dashboard/
    │       ├── user/page.tsx           # Order history
    │       ├── vendor/
    │       │   ├── page.tsx            # Services + orders management
    │       │   └── services/
    │       │       ├── new/page.tsx    # Create service
    │       │       └── [id]/edit/page.tsx  # Edit service
    │       └── admin/page.tsx          # Platform overview
    │
    ├── components/
    │   ├── Navbar.tsx                  # Navigation (role-aware)
    │   └── Footer.tsx                  # Site footer
    │
    └── lib/
        ├── prisma.ts                   # Prisma client singleton
        ├── auth.ts                     # JWT + bcrypt utilities
        ├── api-response.ts             # Standardized API responses
        └── fetcher.ts                  # Client-side API fetch helper
```

---

## 📊 Database Models

### Entity Relationship Diagram

```
User (ADMIN | VENDOR | USER)
  ├── id, name, email, password, phone, role
  ├── services[]  → Service (as vendor)
  └── orders[]    → Order (as customer)

Category
  ├── id, name, slug, description
  └── services[]  → Service

Service
  ├── id, name, description, price, duration, isActive
  ├── vendor    → User (VENDOR)
  ├── category  → Category
  └── orders[]  → Order

Order
  ├── id, status (PENDING → CONFIRMED → IN_PROGRESS → COMPLETED | CANCELLED)
  ├── totalAmount, notes
  ├── user      → User (customer)
  ├── service   → Service
  └── payment   → Payment (optional, 1:1)

Payment
  ├── id, amount, method, status, transactionId
  └── order     → Order (1:1)
```

---

## 🔐 Authentication & RBAC

### JWT Flow

1. **Register/Login** → Server returns a JWT token
2. **Client** stores the token in `localStorage`
3. **API calls** include `Authorization: Bearer <token>` header
4. **API middleware** verifies the token and extracts user (id, email, role)

### Role-Based Access

| Endpoint | ADMIN | VENDOR | USER | Public |
|----------|-------|--------|------|--------|
| GET /api/categories | ✅ | ✅ | ✅ | ✅ |
| GET /api/services | ✅ | ✅ | ✅ | ✅ |
| POST /api/auth/register | ✅ | ✅ | ✅ | ✅ |
| POST /api/auth/login | ✅ | ✅ | ✅ | ✅ |
| GET /api/auth/me | ✅ | ✅ | ✅ | ❌ |
| POST /api/services | ❌ | ✅ | ❌ | ❌ |
| PUT/DELETE /api/services/:id | ✅ | Own only | ❌ | ❌ |
| POST /api/orders | ✅ | ✅ | ✅ | ❌ |
| GET /api/orders | All | Assigned | Own | ❌ |
| PUT /api/orders/:id/status | ✅ | Own | ❌ | ❌ |
| POST /api/payment/process | ✅ | ❌ | Own | ❌ |
| GET /api/users | ✅ | ❌ | ❌ | ❌ |

---

## 🛒 Checkout & Payment Flow

```
Service Detail → Book → Create Order (status: PENDING)
                              ↓
                    Checkout Page (order summary)
                              ↓
                    Select Payment Method
                    (Credit Card / Debit Card / Mobile Banking)
                              ↓
                    Mock Card Form (sandbox mode)
                    Card: 4242 4242 4242 4242
                    Expiry: 12/28  CVV: 123
                              ↓
                    POST /api/payment/process
                              ↓
              ┌─────────────────┴─────────────────┐
              │                                   │
       Payment: COMPLETED                    Payment: FAILED
       Order: CONFIRMED                      Order: PENDING
              │                                   │
              ▼                                   ▼
     Payment Success Page                   Error Message
```

The payment gateway operates entirely in **sandbox mode** — no real transactions occur. Every payment is automatically approved with a generated `transactionId`.

---

## 📦 Docker Deployment

### Building the Image

```bash
docker compose build
```

This performs a multi-stage build:
1. **Deps stage** — Installs all npm dependencies
2. **Build stage** — Generates Prisma client and builds Next.js
3. **Runner stage** — Minimal production image with standalone Next.js output

### Running the Container

```bash
docker compose up
```

The container starts up with this sequence:
1. `prisma db push` — Syncs the database schema (creates tables)
2. `prisma db seed` — Seeds sample data
3. `node server.js` — Starts the Next.js production server

### Persistent Data

The SQLite database file is stored in a named Docker volume (`sqldata`) mounted at `/app/prisma` inside the container. This ensures your data persists across container restarts.

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `DATABASE_URL` | SQLite database file path | `file:./prisma/dev.db` |
| `JWT_SECRET` | Secret key for JWT signing | `super-secret-jwt-key-change-in-production-...` |
| `NODE_ENV` | Environment | `production` |
| `PORT` | Server port | `3000` |

---

## 🧪 Local Development

```bash
# Start dev server with hot reload
npm run dev

# Database management
npm run db:migrate    # Create new migration
npm run db:seed       # Re-seed database
npm run db:studio     # Open Prisma Studio GUI
npm run db:reset      # Reset database completely

# Build for production
npm run build

# Lint
npm run lint
```

---

## 📁 Key API Routes

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account (role: USER or VENDOR) |
| POST | `/api/auth/login` | Sign in, returns JWT |
| GET | `/api/auth/me` | Get current user profile |
| GET | `/api/services?search=&categoryId=&page=&limit=` | List/search services |
| GET | `/api/services/:id` | Get service details |
| POST | `/api/services` | Create service (VENDOR only) |
| PUT | `/api/services/:id` | Update service (owner VENDOR or ADMIN) |
| DELETE | `/api/services/:id` | Deactivate service (owner VENDOR or ADMIN) |
| GET | `/api/categories` | List categories with service counts |
| POST | `/api/categories` | Create category (ADMIN only) |
| GET | `/api/orders` | List orders (role-based filtering) |
| POST | `/api/orders` | Create order (book a service) |
| PUT | `/api/orders/:id` | Update order status (VENDOR) |
| POST | `/api/payment/process` | Process simulated payment |
| GET | `/api/users` | List users (ADMIN only) |

---

## 🔄 Order Status Lifecycle

```
PENDING ────→ CONFIRMED ────→ IN_PROGRESS ────→ COMPLETED
    │                                              ↑
    └──────────── CANCELLED ←──────────────────────┘
```

- **PENDING**: Order placed, awaiting vendor confirmation
- **CONFIRMED**: Vendor accepted the order
- **IN_PROGRESS**: Vendor started working
- **COMPLETED**: Work is finished
- **CANCELLED**: Order was cancelled (by vendor before completion)

---

## 🛠️ NPM Scripts Reference

```json
{
  "dev":          "Start Next.js dev server (hot reload)",
  "build":        "Production build",
  "start":        "Start production server",
  "lint":         "Run ESLint",
  "db:migrate":   "Create new Prisma migration",
  "db:seed":      "Run seed script with tsx",
  "db:studio":    "Open Prisma Studio GUI",
  "db:reset":     "Drop and recreate database"
}
```
