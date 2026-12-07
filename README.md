# DriveSync — Vehicle Dealership Platform

DriveSync is a MERN (MongoDB, Express, React, Node.js) web app for a car dealership. It has three roles:

| Role | What they can do |
|------|------------------|
| **Customer** (`user`) | Browse the showroom, view vehicle details, book test drives and reservations, send inquiries, place orders and make (simulated) payments, write reviews, save cars, send feedback, manage their profile, chat with the AI assistant |
| **Sales** (`sales`) | Sales dashboard: customers and interactions, quotations, inquiries, orders, discounts, feedback |
| **Admin** (`admin`) | Everything sales can do, plus users and roles, vehicle inventory, orders and transactions, content (videos), analytics with CSV/PDF export |

The original project scope is in `ScopeDocument_*.docx`.

## Tech stack

- **Client:** React 18 (Create React App), React Router 7, Tailwind CSS + MUI, Framer Motion, Chart.js, Axios
- **Server:** Node.js 18+, Express 4, Mongoose 8, JWT auth, bcrypt, Nodemailer, Multer, Google Gemini, Helmet, express-rate-limit
- **Tests:** Jest + Supertest (server), Jest + Testing Library (client)

## Quick start

Prerequisites: Node.js 18+ and a MongoDB database (local, or a free MongoDB Atlas cluster).

```bash
git clone https://github.com/shuja609/DriveSync
cd DriveSync

# 1. API server
cd server
npm install
cp .env.example .env        # then set JWT_SECRET and MONGODB_URI at minimum
npm run seed                # optional: demo data (wipes the demo collections)
npm run dev                 # http://localhost:5000/api

# 2. Web client (new terminal)
cd client
npm install
cp .env.example .env
npm start                   # http://localhost:3000
```

Only `JWT_SECRET` and `MONGODB_URI` are required. Every other setting is optional. When one is missing, the server logs a warning at startup and only the matching feature is affected:

| Missing | Effect |
|---------|--------|
| `EMAIL_USER` / `EMAIL_PASSWORD` | Emails are not sent. In development the email-verification and password-reset links are printed to the server console. |
| `GEMINI_API_KEY` | The AI chat assistant replies "not configured" (HTTP 503) |
| `GOOGLE_CLIENT_ID` | "Sign in with Google" is disabled |

See [`server/.env.example`](server/.env.example) and [`client/.env.example`](client/.env.example) for every variable.

### Demo accounts (after `npm run seed`)

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@drivesync.com` | `Test@123` |
| Customer | `user@drivesync.com` | `Test@123` |
| Sales | `sales@drivesync.com` | `Sales@123` |

These accounts are for local development only. `npm run seed` refuses to run when `NODE_ENV=production`.

## Scripts

| Where | Command | Purpose |
|-------|---------|---------|
| server | `npm run dev` / `npm start` | Start the API (nodemon / node) |
| server | `npm test` | Run the API test suite (no database needed) |
| server | `npm run seed` | Load all demo data in dependency order |
| server | `npm run add-test-*`, `npm run seed:discounts` | Load one kind of demo data |
| client | `npm start` / `npm run build` | Dev server / production build |
| client | `npm test` | Client unit tests |

## Project structure

```
client/                     React app
  src/components/           admin/, sales/, seller/, auth/, profile/, order/, pages/, ...
  src/context/              AuthContext, ProfileSetupContext
  src/services/             one Axios service per API area
server/
  app.js                    Express app (middleware, routes, JSON error handling)
  bin/www                   Entry point: validates config, connects MongoDB, listens
  src/config/               keys (env config), db, auth (JWT/bcrypt)
  src/middleware/           authMiddleware (protect / adminOnly / salesOnly), sanitize
  src/controllers/          request handlers
  src/models/               Mongoose schemas
  src/routes/               route modules, mounted under /api in routes/index.js
  src/services/             mail + notification services
  src/utils/                mailer, query helpers, pick, validators
  src/scripts/              seed scripts
  tests/                    Jest + Supertest API tests
```

## API overview

Every route is under `/api`. "Auth" means a `Authorization: Bearer <token>` header is required.

| Prefix | Access | Purpose |
|--------|--------|---------|
| `/health` | public | Liveness check |
| `/auth` | public (rate-limited) | register, login, Google login, verify email, forgot/reset password |
| `/vehicles` | public read; admin write | Inventory (search, filters, sort, pagination) |
| `/reviews` | public read; auth write; admin moderation | Vehicle reviews |
| `/content/videos` | public read; admin write | Showroom videos |
| `/profile`, `/account`, `/users/saved-cars` | auth | Profile setup, account settings, saved cars |
| `/bookings`, `/inquiries`, `/feedback` | auth (own records); admin for lists | Customer requests |
| `/orders`, `/payments`, `/transactions` | auth (own records); admin for lists/status | Purchases (payments are simulated) |
| `/gemini` | auth (rate-limited) | AI assistant |
| `/customers`, `/interactions`, `/quotations`, `/dashboard` | sales or admin | Sales CRM |
| `/sellerInquiries`, `/sellerOrders`, `/sellerDiscounts`, `/sellerFeedback` | sales or admin | Sales management |
| `/admin/users`, `/analytics` | admin | User and role management, analytics |

## Security model

- **Authentication:** the JWT (HS256) carries only the user id. On every request, `protect` loads the user from MongoDB, so role changes and deactivations take effect immediately and a token for a deleted or deactivated account is rejected.
- **Authorization:** `adminOnly` and `salesOnly` (admins also pass `salesOnly`) check the role from the database. Customer-owned records (orders, payments, bookings, feedback, transactions) are additionally checked for ownership.
- **Input handling:** keys starting with `$` and keys containing `.` are stripped from body, query and params. Search strings are regex-escaped. Pagination is clamped. Handlers copy only allow-listed fields, so clients cannot set roles, counters or authorship.
- **Abuse limits:** auth and AI endpoints are rate-limited, request bodies are capped at 1 MB, and uploads are limited to PDF/images up to 10 MB.
- **Errors:** responses are always JSON, and internal error details are logged server-side, never returned to the client.

The client hides admin and sales pages from other roles, but that is for the UI only. The server enforces every rule.

## Testing

```bash
cd server && npm test     # 45 API tests: auth, roles, ownership, payments, input hardening
cd client && npm test
```

The server tests stub the Mongoose models, so they need no database. GitHub Actions (`.github/workflows/ci.yml`) runs the server tests, a production-dependency audit, the client tests and a client build in `CI=true` mode on every push and pull request.

## Deployment

**API (Railway / Render / Fly.io):** set the root directory to `server`, the start command to `npm start`, and set `NODE_ENV=production`, `JWT_SECRET` (32+ characters, enforced in production), `MONGODB_URI` and `FRONTEND_URL` (your client URL; comma-separate several). The app trusts one proxy hop for correct client IPs.

**Client (Vercel / Netlify):** set the root directory to `client`, the build command to `npm run build`, and the output directory to `build`. Set `REACT_APP_API_URL` to `https://<your-api>/api`. The build passes with `CI=true`, which these hosts set and which turns lint warnings into errors. Configure the host to rewrite all paths to `index.html` so client-side routes load.

## Known limitations and roadmap

- **Payments are simulated.** No payment gateway is integrated. `PAYMENT_SIMULATED_FAILURE_RATE` controls random failures.
- **Create React App is deprecated.** All remaining `npm audit` findings in `client/` come from `react-scripts`. Migrating the client to Vite is the recommended next step.
- **No end-to-end tests yet.** Integration tests against a real MongoDB (for example, a `mongo` service container in CI) and browser tests would be the next layer.
- The Gemini integration uses `@google/generative-ai`. Google now recommends the newer `@google/genai` SDK.
- Uploaded order documents are stored on local disk (`server/uploads`). Use object storage for multi-instance deployments.
