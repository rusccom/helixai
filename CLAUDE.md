# HelixAI — Code Rules for Claude

## Project Overview

HelixAI is a genomic analysis platform built with React + TypeScript frontend and Cloudflare Workers backend. AI features use Google Gemini API.

## Tech Stack

- **Frontend**: React 18, TypeScript 5.6, React Router 6, ECharts 5
- **Backend**: Cloudflare Workers / Pages Functions (TypeScript)
- **Database**: PostgreSQL via `postgres` npm package
- **Build**: Vite 6, Wrangler 3
- **Deploy**: Cloudflare Pages

## Commands

```bash
npm install          # Install dependencies
npm run dev          # Start Vite dev server
npm run build        # tsc + Vite build
npm run typecheck    # Type-check without emit
npm run lint         # ESLint
npm run deploy       # Build + deploy to Cloudflare Pages
```

## Code Style

### TypeScript
- Strict mode is enabled — always provide explicit types for function parameters and return values
- Prefer `interface` for object shapes that may be extended; use `type` for unions and aliases
- Never use `any`; use `unknown` with type guards when type is genuinely unknown
- Use path aliases: `@/`, `@features/`, `@shared/`, `@db/`

### React
- Functional components only — no class components
- Use named exports for components, not default exports
- One component per file; file name matches component name (PascalCase)
- Keep components small and focused; extract logic into custom hooks when it grows
- Use React Router `<Link>` for navigation, never `<a>` for internal routes

### File Structure
```
src/
  features/<feature>/    # Self-contained feature modules
  shared/                # Reusable components and utilities
  db/                    # Database connection and schema
functions/api/           # Cloudflare Workers API routes
```

### Cloudflare Workers (functions/api/)
- Each file exports a single `onRequest` or method-specific handler
- Always return `Response` with proper `Content-Type: application/json` header
- Read secrets from `env` parameter — never hardcode credentials
- Wrap DB calls in try/catch and return appropriate HTTP status codes

### Database
- Use parameterized queries only — no string interpolation in SQL
- Keep schema changes in `src/db/schema.sql`
- Connection is initialized in `src/db/connection.ts`

## Environment Variables / Secrets

| Name | Where | Purpose |
|------|-------|---------|
| `DATABASE_URL` | Cloudflare secret | PostgreSQL connection string |
| `GOOGLE_API_KEY` | Cloudflare secret | Google Gemini API key |
| `ENVIRONMENT` | wrangler.toml | `"production"` |

Never commit `.env`, `.dev.vars`, or any file containing real secrets.

## What Claude Can Help With

- Adding new analysis features (variant calling, protein prediction, etc.)
- Creating new API endpoints in `functions/api/`
- Building React components and pages in `src/features/`
- Database schema changes and query optimization
- Fixing TypeScript errors and type definitions
- Refactoring and improving existing code
- Debugging Cloudflare Workers deployment issues
