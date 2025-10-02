# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

MVP payroll management system for a CAF (Centro di Assistenza Fiscale) with single-user operation. Features include monthly variable entry, CSV export for payroll software, PDF payslip upload/publishing, and manifest generation.

## Tech Stack

- **Frontend**: Vue 3 (Composition API), Vite, Pinia (state), Vue Router, TailwindCSS
- **Backend**: Node.js, Express, TypeScript (ES modules)
- **Storage**: File-based (no database/ORM)
  - JSON files in `/data` directory
  - PDFs and exports in `/storage` directory

## Common Commands

### Development

```bash
# Run both frontend and backend concurrently
npm run dev

# Run backend only (port 3000)
cd apps/backend && npm run dev

# Run frontend only (port 5173, proxies to backend)
cd apps/frontend && npm run dev
```

### Build

```bash
# Build both apps
npm run build

# Build backend (outputs to apps/backend/dist)
cd apps/backend && npm run build

# Build frontend (outputs to apps/frontend/dist)
cd apps/frontend && npm run build
```

### Testing

```bash
# Backend: Run TypeScript compiler check
cd apps/backend && npx tsc --noEmit

# Frontend: Run TypeScript and Vue compiler check
cd apps/frontend && npm run build
```

## Architecture

### Data Model & File-based Storage

All data stored as JSON files in `/data`:
- `companies.json` - Company records
- `employees.json` - Employee records (linked to companies)
- `payruns.json` - Payrun periods with status (bozza|revisione|approvato|pubblicato)
- `variables.json` - Monthly variables per employee (ORE_BASE, FERIE, PREMIO, etc.)
- `payslips.json` - PDF metadata (fileUrl, sha256, publishedAt, readAt)
- `audit.json` - Audit log for critical operations

**Key principle**: Use `apps/backend/src/db.ts` utilities for all JSON operations:
- `readJSON<T>(filename)` - Read with type safety
- `writeJSON<T>(filename, data)` - Write with mutex locking
- Always use the built-in mutex to prevent concurrent write conflicts

### Backend Structure

**Route organization**:
- `routes/payruns.ts` - Payrun CRUD and status changes
- `routes/variables.ts` - Variable upsert with validation
- `routes/export.ts` - CSV export with UTF-8 BOM
- `routes/payslips.ts` - PDF upload, publish, download with Multer

**Important patterns**:
- All routes use async/await with try/catch
- Validation happens before database writes
- PDF uploads: parse filename `MATRICOLA_YYYY-MM.pdf`, validate period/employee, calculate SHA-256
- Publishing generates 4 artifacts: manifest.csv, manifest.json, checksums.sha256, webhook_payload.json

### Frontend Structure

**State management**:
- Pinia store: `stores/toast.ts` for notifications
- No global state for data (fetch per page)

**Key pages**:
- `views/Dashboard.vue` - List payruns, create new period, export CSV
- `views/PayrunDetail.vue` - Two tabs (Variables, Payslips), status progression
- `views/Archivio.vue` - Search/download published payslips

**API integration**:
- Centralized in `src/api.ts`
- Uses axios with Vite proxy (dev) or direct calls (prod)

### Validation Rules

**Voci (voice types)**: Must be from predefined enum (ORE_BASE, ORE_STR_25, FERIE, PERMESSI, PREMIO, etc.)

**Quantity validation**:
- Default: `>= 0`
- FERIE/PERMESSI only: allow negative down to `-200`

**Import validation**: Always `>= 0`

**Period format**: `YYYY-MM` (regex validated)

**PDF filename**: `MATRICOLA_YYYY-MM.pdf` (case-insensitive, must match existing employee and payrun period)

### Storage Paths

PDF storage follows this pattern:
```
/storage/export/{YYYY-MM}/{COMPANY-CODE}/payslips/{MATRICOLA_YYYY-MM.pdf}
```

Artifacts generated in same directory:
```
/storage/export/{YYYY-MM}/{COMPANY-CODE}/
  ├── payslips/
  ├── payslips_manifest.csv
  ├── payslips_manifest.json
  ├── checksums.sha256
  └── webhook_payload.json
```

### CSV Export Format

- UTF-8 with BOM (`\ufeff`)
- Separator: `;`
- Columns: `matricola;periodo;voce;quantita;importo;note`
- Sorting: matricola ASC, then voce ASC
- Empty importo renders as `0`

### Seed Data

On first run, `apps/backend/src/seed.ts` creates:
- 2 companies (ACME SRL, BETA SPA)
- 4 employees (2 per company, matricole: A0123, A0456, B0001, B0002)
- 1 sample payrun (ACME, 2025-09, status: bozza)

## Development Workflow

1. **Adding new voce type**: Update enum in both `apps/backend/src/types.ts` and `apps/frontend/src/types.ts`
2. **Adding validation**: Implement in backend route before database write
3. **Frontend changes**: Use TailwindCSS utility classes, avoid custom CSS
4. **Testing uploads**: Use correct filename format, ensure employee exists in seed data
5. **Testing publish**: Upload at least one PDF first, then click "Pubblica" to generate artifacts

## Deployment

Uses Render with `render.yaml`:
- Backend: web service (Node.js), builds from `apps/backend`
- Frontend: static site, builds from `apps/frontend`

**Important**: Backend serves `/storage` as static files for PDF downloads.

## Common Issues

- **CORS errors**: Check `FRONTEND_URL` env var matches frontend origin
- **File lock conflicts**: Always use `db.ts` utilities, never direct `fs.writeFile`
- **Upload failures**: Verify filename format and that employee/period exist
- **Missing artifacts**: Ensure at least one payslip uploaded before publishing
