# NexaFirm API — pilot foundation

This milestone adds PostgreSQL persistence, Prisma data models, JWT authentication, role-gated writes, client records, engagement records and audit events.

> Early pilot foundation only. Complete security review, integration tests, backups, monitoring, retention policy and deployment hardening before using real firm or client data.

## Requirements
- Node.js 22+
- Docker Desktop or managed PostgreSQL 16
- npm

## Local setup
1. Copy `.env.example` to `.env`.
2. Set a strong unique `JWT_SECRET` (at least 32 bytes), database URL and owner bootstrap credentials.
3. Start PostgreSQL: `docker compose up -d db`.
4. Install and generate Prisma client: `npm install && npm run db:generate`.
5. Create the first migration: `npm run db:migrate -- --name init`.
6. Create the initial owner: `npm run db:seed`.
7. Start the API: `npm run dev`.

Health check: `GET http://127.0.0.1:4000/health`

## API routes

All routes are prefixed with `/api/v1`.

| Method | Route | Access | Purpose |
|---|---|---|---|
| POST | `/auth/login` | Public, rate-limited | Issue 15-minute access token |
| POST | `/auth/refresh` | Refresh token | Rotate access and refresh tokens |
| GET | `/auth/me` | Authenticated | Current user |
| GET | `/clients` | Authenticated | Search and paginate clients |
| POST | `/clients` | Owner/Admin/Partner/Manager | Create client |
| GET | `/clients/:id` | Authenticated | Client and recent engagements |
| PATCH | `/clients/:id` | Owner/Admin/Partner/Manager | Update client |
| POST | `/clients/:id/archive` | Owner/Admin/Partner/Manager | Soft archive client |
| GET | `/engagements` | Authenticated | List engagements |
| POST | `/engagements` | Owner/Admin/Partner/Manager | Create engagement |
| PATCH | `/engagements/:id/status` | Owner/Admin/Partner/Manager | Change engagement status |

Send access tokens as `Authorization: Bearer <accessToken>`.

## Data model
- **User**: firm member, role and active status.
- **Client**: unique client code, optional unique 9-digit PAN, contact and status.
- **Engagement**: client-linked audit, tax, accounting, advisory or other work, owner, due date, status and optional NPR fee.
- **AuditLog**: actor, action, entity, timestamp and request IP for key client/engagement changes.

## Security notes
- There is no public sign-up endpoint. Bootstrap the first OWNER through the one-time seed script.
- Remove bootstrap credentials from the deployment environment after seeding.
- Use HTTPS, managed secrets, restricted database network access, encrypted backups and least-privilege database credentials.
- Configure `CORS_ORIGIN` to exact trusted frontend origins.
- Do not store browser refresh tokens in localStorage for production.
- Current role policy is intentionally simple and must be reviewed with the firm.
- Never load real PAN, financial statements or client documents into this preview environment.

## Next milestones
1. Automated unit/integration tests and permission matrix tests.
2. Firm-level tenant isolation before any multi-firm offering.
3. Invitations, password reset, MFA and session revocation.
4. Document storage with malware scanning and immutable audit trails.
5. Nepal-specific compliance calendars and validated tax workflows.
6. Production deployment, observability, backup restore drills and security assessment.
