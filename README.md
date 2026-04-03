# Finance Dashboard Backend (MERN - Backend)

Production-style backend implementation for a finance dashboard assessment. The project focuses on clean architecture, role-based access control, reliable validation, and dashboard-ready analytics APIs.

## 1. Technology Stack

- Node.js with ES Modules
- Express 5
- MongoDB with Mongoose
- Zod for schema validation
- JWT with access and refresh token flow
- bcryptjs for password hashing
- Swagger UI + OpenAPI JSON for API docs
- Helmet, CORS, Morgan, express-rate-limit for API hardening

## 2. Core Features Implemented

- User management with role and status fields
- Role-based authorization for each protected endpoint
- Financial records CRUD with soft delete
- Pagination for records listing
- Search and advanced filters for records
- Dashboard summary API with aggregates and trends
- Access token authentication + refresh token rotation
- Session invalidation for logout and logout-all use cases
- Centralized validation and error handling
- API documentation hosted at Swagger UI

## 2.1 Core Requirements Coverage

1. User and Role Management

- User creation, listing, update, delete endpoints are implemented.
- Roles supported: viewer, analyst, admin.
- User status supported: active, inactive.
- Role restrictions are enforced through authorization middleware.

2. Financial Records Management

- Record fields: amount, type, category, date, notes, createdBy.
- Record operations: create, read, update, delete (soft delete).
- Filters supported: date range, category, type.

3. Dashboard Summary APIs

- Summary endpoint returns:
  - total income
  - total expenses
  - net balance
  - category-wise totals
  - recent activity
  - monthly or weekly trends

4. Access Control Logic

- Viewer: summary access only.
- Analyst: records + summaries.
- Admin: records + user management + summaries.
- Access checks are done at route level with middleware guards.

5. Validation and Error Handling

- Request body and query validation are enforced via Zod schemas.
- Standardized error responses include useful messages and proper status codes.
- Invalid identifiers, duplicate data, and validation failures are handled explicitly.

6. Data Persistence

- Persistence is implemented using MongoDB (document database) with Mongoose schemas.

## 2.2 Optional Enhancements Status

- Authentication using tokens or sessions: implemented (JWT access + refresh tokens, session revocation).
- Pagination for record listing: implemented.
- Search support: implemented.
- Soft delete functionality: implemented.
- Rate limiting: implemented.
- API documentation: implemented (Swagger UI + OpenAPI JSON).
- Unit tests or integration tests: implemented (Vitest + Supertest integration tests with in-memory MongoDB).

## 3. Role and Permission Matrix

- `viewer`: can access dashboard summary APIs
- `analyst`: can create/read/update/delete own records and access summaries
- `admin`: full user management, full records access, summary access

## 4. Project Structure

### Root Files

- `package.json`: project metadata, scripts, runtime dependencies.
- `package-lock.json`: exact dependency lock file for reproducible install.
- `.env.example`: environment variable template.
- `README.md`: project documentation.
- `vitest.config.js`: centralized test runner configuration.

### Source Entry Files

- `src/server.js`: server bootstrap and app startup.
- `src/app.js`: express app setup, middleware pipeline, docs routes, API mounting.
- `src/seed.js`: local seed data generator for demo users and records.

### Config Files

- `src/config/env.js`: environment configuration parser.
- `src/config/db.js`: MongoDB connection helper.
- `src/config/swagger.js`: OpenAPI/Swagger spec configuration.

### Models

- `src/models/User.js`: user schema, role/status fields, password hashing and compare helpers.
- `src/models/Record.js`: financial record schema and indexes.
- `src/models/SessionToken.js`: refresh-session persistence for token rotation/revocation.

### Controllers

- `src/controllers/authController.js`: register, login, refresh, logout, logout-all, profile.
- `src/controllers/userController.js`: admin user CRUD operations.
- `src/controllers/recordController.js`: record CRUD, filters, pagination, ownership checks.
- `src/controllers/summaryController.js`: totals, category aggregation, trends, recent activity.

### Middleware

- `src/middleware/asyncHandler.js`: async error wrapper for controllers.
- `src/middleware/authenticate.js`: JWT access-token authentication.
- `src/middleware/authorize.js`: role-based access control guard.
- `src/middleware/validate.js`: Zod request validation for body/query.
- `src/middleware/errorHandler.js`: centralized error and not-found handlers.

### Routes

- `src/routes/index.js`: protected route aggregator (`users`, `records`, `summaries`).
- `src/routes/authRoutes.js`: public/protected auth endpoints.
- `src/routes/userRoutes.js`: admin-only user endpoints.
- `src/routes/recordRoutes.js`: analyst/admin financial record endpoints.
- `src/routes/summaryRoutes.js`: viewer/analyst/admin summary endpoint.

### Utility Files

- `src/utils/token.js`: JWT sign/verify helpers for access and refresh tokens.
- `src/utils/crypto.js`: token hashing utility.
- `src/utils/constants.js`: role/type/status constants shared by validators.

### Testing Files

- `tests/integration/api.integration.test.js`: end-to-end API integration scenarios.
- `tests/setup/testSetup.js`: global test setup and teardown for in-memory MongoDB.

## 5. Setup and Run

1. Install dependencies

```bash
npm install
```

2. Configure environment

```bash
copy .env.example .env
```

3. Start MongoDB locally or provide Atlas URI in `.env`

4. Seed sample data

```bash
npm run seed
```

5. Start development server

```bash
npm run dev
```

6. Optional syntax sanity check

```bash
npm run check
```

7. Run integration tests

```bash
npm test
```

Note: Tests use an in-memory MongoDB instance, so they do not require your local/Atlas database and do not modify real data.

8. Run tests in watch mode (during development)

```bash
npm run test:watch
```

## 6. Environment Variables

- `PORT`: API port
- `MONGO_URI`: MongoDB connection URI
- `DB_NAME`: database name
- `NODE_ENV`: runtime mode
- `RATE_LIMIT_WINDOW_MS`: rate-limit window
- `RATE_LIMIT_MAX_REQUESTS`: max requests per window
- `JWT_SECRET`: access token signing secret
- `JWT_EXPIRES_IN`: access token expiry, example `1d`
- `REFRESH_TOKEN_SECRET`: refresh token signing secret
- `REFRESH_TOKEN_EXPIRES_IN`: refresh token expiry, example `7d`

## 7. API Documentation

- Swagger UI: `http://localhost:5000/docs`
- OpenAPI JSON: `http://localhost:5000/docs.json`
- Public health check: `GET /health`

## 8. Authentication and Session Flow

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `GET /api/auth/me`
- `POST /api/auth/logout`
- `POST /api/auth/logout-all`

### Auth behavior details

- Register creates `viewer` role account by design
- Login/register returns `accessToken` and `refreshToken`
- All business endpoints under `/api` require `Authorization: Bearer <accessToken>`
- Refresh endpoint rotates session
- Logout revokes one refresh session
- Logout-all revokes all active refresh sessions for current user

### Seed credentials

- `admin@finance.local / Admin@123`
- `analyst@finance.local / Analyst@123`
- `viewer@finance.local / Viewer@123`

## 9. User APIs (Admin Only)

- `POST /api/users`
- `GET /api/users`
- `GET /api/users/:id`
- `PATCH /api/users/:id`
- `DELETE /api/users/:id`

Example payload:

```json
{
  "name": "Riya Sharma",
  "email": "riya@example.com",
  "password": "Riya@12345",
  "role": "analyst",
  "status": "active"
}
```

## 10. Financial Records APIs

- `POST /api/records`
- `GET /api/records`
- `GET /api/records/:id`
- `PATCH /api/records/:id`
- `DELETE /api/records/:id`

### Records listing query support

- `type`: `income` or `expense`
- `category`: exact category filter
- `search`: text search on category and notes
- `minAmount`: minimum amount
- `maxAmount`: maximum amount
- `startDate`: filter from date
- `endDate`: filter to date
- `sortBy`: `date`, `amount`, `createdAt`
- `sortOrder`: `asc` or `desc`
- `page`: pagination page number
- `limit`: page size
- `includeDeleted`: include soft-deleted entries

Example:

```http
GET /api/records?type=income&search=salary&minAmount=500&maxAmount=8000&startDate=2026-01-01&endDate=2026-12-31&sortBy=amount&sortOrder=desc&page=1&limit=20
```

## 11. Dashboard Summary API

- `GET /api/summaries?groupBy=month&startDate=2026-01-01&endDate=2026-12-31`

Response includes:

- `totals`: income, expenses, netBalance
- `categoryTotals`: grouped income/expense per category
- `trends`: monthly or weekly trend breakdown
- `recentActivity`: latest records list

## 12. API Endpoint to Controller Mapping

| Endpoint               | Method | Route File                    | Controller Method                                              |
| ---------------------- | ------ | ----------------------------- | -------------------------------------------------------------- |
| `/health`              | GET    | `src/app.js`                  | inline health handler                                          |
| `/api/auth/register`   | POST   | `src/routes/authRoutes.js`    | `register` (`src/controllers/authController.js`)               |
| `/api/auth/login`      | POST   | `src/routes/authRoutes.js`    | `login` (`src/controllers/authController.js`)                  |
| `/api/auth/refresh`    | POST   | `src/routes/authRoutes.js`    | `refresh` (`src/controllers/authController.js`)                |
| `/api/auth/me`         | GET    | `src/routes/authRoutes.js`    | `me` (`src/controllers/authController.js`)                     |
| `/api/auth/logout`     | POST   | `src/routes/authRoutes.js`    | `logout` (`src/controllers/authController.js`)                 |
| `/api/auth/logout-all` | POST   | `src/routes/authRoutes.js`    | `logoutAll` (`src/controllers/authController.js`)              |
| `/api/users`           | GET    | `src/routes/userRoutes.js`    | `listUsers` (`src/controllers/userController.js`)              |
| `/api/users`           | POST   | `src/routes/userRoutes.js`    | `createUser` (`src/controllers/userController.js`)             |
| `/api/users/:id`       | GET    | `src/routes/userRoutes.js`    | `getUserById` (`src/controllers/userController.js`)            |
| `/api/users/:id`       | PATCH  | `src/routes/userRoutes.js`    | `updateUser` (`src/controllers/userController.js`)             |
| `/api/users/:id`       | DELETE | `src/routes/userRoutes.js`    | `deleteUser` (`src/controllers/userController.js`)             |
| `/api/records`         | GET    | `src/routes/recordRoutes.js`  | `listRecords` (`src/controllers/recordController.js`)          |
| `/api/records`         | POST   | `src/routes/recordRoutes.js`  | `createRecord` (`src/controllers/recordController.js`)         |
| `/api/records/:id`     | GET    | `src/routes/recordRoutes.js`  | `getRecordById` (`src/controllers/recordController.js`)        |
| `/api/records/:id`     | PATCH  | `src/routes/recordRoutes.js`  | `updateRecord` (`src/controllers/recordController.js`)         |
| `/api/records/:id`     | DELETE | `src/routes/recordRoutes.js`  | `deleteRecord` (`src/controllers/recordController.js`)         |
| `/api/summaries`       | GET    | `src/routes/summaryRoutes.js` | `getDashboardSummary` (`src/controllers/summaryController.js`) |

### Middleware Chain Mapping

| Endpoint Group                                                                        | Middleware Order                                                                                                                    |
| ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Public auth endpoints (`/api/auth/register`, `/api/auth/login`, `/api/auth/refresh`)  | `rateLimit` -> route-level `validate` -> controller                                                                                 |
| Protected auth endpoints (`/api/auth/me`, `/api/auth/logout`, `/api/auth/logout-all`) | `rateLimit` -> `authenticate` -> route-level `validate` (where applicable) -> controller                                            |
| User management (`/api/users/*`)                                                      | `rateLimit` -> `authenticate` -> `authorize("admin")` -> route-level `validate` (where applicable) -> controller                    |
| Record management (`/api/records/*`)                                                  | `rateLimit` -> `authenticate` -> `authorize("analyst", "admin")` -> route-level `validate` (where applicable) -> controller         |
| Summary endpoint (`/api/summaries`)                                                   | `rateLimit` -> `authenticate` -> `authorize("viewer", "analyst", "admin")` -> `validate(summaryQuerySchema, "query")` -> controller |
| Global fallback                                                                       | `notFound` -> `errorHandler`                                                                                                        |

## 13. Validation and Error Handling

- Request payload validation through Zod schemas
- Centralized error formatting middleware
- Meaningful status codes including `400`, `401`, `403`, `404`, `409`, `500`
- Cast/duplicate key handling for Mongo-specific failures
- Query guardrails include `minAmount <= maxAmount` and `startDate <= endDate`

## 14. Security and Reliability Enhancements

- Passwords hashed via bcrypt with Mongoose pre-save hook
- JWT access and refresh token separation
- Refresh token hashing before DB storage
- Session revocation support
- Helmet security headers
- Global rate limiting
- CORS and request size limits enabled

## 15. Assumptions and Design Choices

- Public self-registration is intentionally limited to `viewer`
- Admin creates elevated roles such as `analyst` and `admin`
- Record deletion is implemented as soft delete
- Refresh sessions are persisted in MongoDB for explicit revocation control

## 16. Quick Reviewer Flow (2-3 minutes)

1. Configure `.env` from `.env.example`.
2. Start MongoDB.
3. Run `npm install`.
4. Run `npm run seed`.
5. Run `npm run dev`.
6. Open Swagger: `http://localhost:5000/docs`.
7. Login with seeded admin credentials and test protected routes using bearer token.

## 17. Testing Guide (Professional + Easy)

### 17.1 Testing Stack

- Test runner: `Vitest`
- HTTP integration testing: `Supertest`
- Isolated database for tests: `mongodb-memory-server`

### 17.2 Why This Setup

- Runs real API integration tests against Express app.
- Uses temporary in-memory MongoDB for clean, repeatable test runs.
- Keeps production/development data fully isolated from test data.

### 17.3 Test Commands

- Run all tests once: `npm test`
- Run tests in watch mode: `npm run test:watch`

### 17.4 Current Automated Coverage

The integration suite validates:

- Public endpoints (`/health`, `/docs.json`)
- Auth flows (register, profile, refresh)
- Session revocation behavior (`logout-all` invalidates refresh token)
- RBAC checks (viewer blocked from admin-only routes)
- Records lifecycle (create, list with filters, update, soft delete)
- Unauthorized access handling (`401`)
- Validation error handling (`400`)
- Summary endpoint access for viewer role

### 17.5 Test File Structure

- Main integration tests: `tests/integration/api.integration.test.js`
- Global test setup/teardown: `tests/setup/testSetup.js`
- Vitest configuration: `vitest.config.js`

### 17.6 Test Lifecycle Used

- `beforeAll`: starts in-memory MongoDB and connects Mongoose
- `beforeEach`: clears all collections for deterministic tests
- `afterAll`: drops test database, closes connection, stops in-memory server

### 17.7 Expected Result Example

When tests are healthy, you should see output similar to:

- `Test Files  1 passed`
- `Tests  11 passed`

### 17.8 How to Add a New Integration Test

1. Create/seed minimal data needed for the scenario.
2. Call API with Supertest (`request(app)` pattern).
3. Assert HTTP status code and response payload.
4. For critical flows, also assert final database state.
5. Keep each test independent (no dependency on previous tests).

### 17.9 Good Practices Followed

- Real endpoint testing over mocked controller-only tests
- Role-based behavior assertions (`401` vs `403`)
- Business behavior assertions (soft delete persisted as `isDeleted: true`)
- Reliable token handling (refresh token contains unique `jti`)

### 17.10 Integration Test Cases Matrix

| Test Case                    | Endpoint(s)                                                                                  | Expected Status            | What It Verifies                                     |
| ---------------------------- | -------------------------------------------------------------------------------------------- | -------------------------- | ---------------------------------------------------- |
| Health endpoint              | `GET /health`                                                                                | `200`                      | Service health and base app boot                     |
| Docs JSON endpoint           | `GET /docs.json`                                                                             | `200`                      | OpenAPI spec is accessible                           |
| Register + profile           | `POST /api/auth/register`, `GET /api/auth/me`                                                | `201`, `200`               | Access token is usable for protected auth route      |
| Viewer RBAC block            | `GET /api/users` (viewer token)                                                              | `403`                      | Admin-only route restriction works                   |
| Admin user listing           | `POST /api/auth/login`, `GET /api/users`                                                     | `200`, `200`               | Admin role can access user management API            |
| Refresh flow                 | `POST /api/auth/register`, `POST /api/auth/refresh`                                          | `201`, `200`               | Refresh token rotation and new access token issuance |
| Logout-all session revoke    | `POST /api/auth/logout-all`, `POST /api/auth/refresh`                                        | `204`, `401`               | All refresh sessions are invalidated                 |
| Records full lifecycle       | `POST /api/records`, `GET /api/records`, `PATCH /api/records/:id`, `DELETE /api/records/:id` | `201`, `200`, `200`, `204` | CRUD behavior with filtering and soft delete flow    |
| Unauthorized records request | `GET /api/records` (without token)                                                           | `401`                      | Authentication middleware enforcement                |
| Invalid payload handling     | `POST /api/records` (invalid amount)                                                         | `400`                      | Schema validation and standardized error response    |
| Summary access for viewer    | `GET /api/summaries`                                                                         | `200`                      | Viewer-level summary permission and response shape   |

### 17.11 Reviewer Checklist for Testing

1. Run `npm install`.
2. Run `npm test`.
3. Confirm output shows all tests passed.
4. Optionally run `npm run test:watch` during local development.
