# NexaFirm

**One Firm. One Platform. Complete Control.**

NexaFirm is a Nepal-focused Chartered Accountancy firm management platform intended to centralize client and employee administration, audit engagements, document management, accounting, invoicing, and reporting.

> Project lineage: NexaFirm was previously named **CA FIRM 360**. Historical release snapshots retain their original names and archive filenames for traceability.

## Application workspaces

| Workspace | Path | Current status |
|---|---|---|
| Web dashboard | [apps/web](apps/web/) | Interactive UI preview; demo data only |
| Backend API | [apps/api](apps/api/) | Fastify service foundation with health endpoint |
| Android app | [apps/mobile](apps/mobile/) | Workstream documented; app implementation pending |

The web preview is not connected to a production API or database. Do not enter real client information.

## Release history

| Version | Status |
|---|---|
| v0.2 | Historical snapshot |
| v0.3 | Historical snapshot |
| v0.4 | Historical snapshot |
| v0.5 | Historical snapshot |
| v0.6 | Not supplied |
| v0.7 | Historical snapshot |
| v0.8 | Historical snapshot |
| v0.9 | Historical snapshot |
| v1.0 | Release-candidate snapshot; production readiness not established |

The intended archive bundle contains each supplied ZIP and an extracted source snapshot under `versions/`. Review version-specific changelogs before selecting a development baseline.

## Product scope

- Firm, employee, role, and permission management
- Client onboarding and client portal workflows
- Audit and engagement lifecycle management
- Secure document management
- Double-entry accounting, journals, ledgers, and trial balance
- Invoicing, payments, and financial reporting
- Nepal-focused tax and statutory workflows, subject to professional validation
- Web and Android application foundations

## Local development

### Web preview

Open `apps/web/index.html` in a browser. It uses static sample data and does not require a build step.

### API

Use Node.js 20 or later:

```bash
cd apps/api
npm install
cp .env.example .env
npm run dev
```

The API currently exposes `GET /health`. Business endpoints, authentication, persistence, and authorization are not implemented yet.

## Security and readiness

Keep this repository private until every historical snapshot and new source file has been reviewed for credentials, client data, signing keys, and confidential information. Never commit real `.env` files, credentials, signing keys, database dumps, or client documents. Use `.env.example` templates only.

A source snapshot or static check does not establish production readiness. Before deployment, run dependency installation, linting, unit and integration tests, database migrations, web and Android builds, security testing, backup/restore tests, and professional validation of Nepal tax and statutory calculations.

See [SECURITY.md](SECURITY.md) and [RELEASES.md](RELEASES.md).
