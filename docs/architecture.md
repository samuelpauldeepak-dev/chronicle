# Architecture

The Publishing Platform is a full-stack, modular Next.js application built using the App Router. It is designed for performance, security, and developer experience.

## Tech Stack
- **Framework**: Next.js (App Router)
- **Language**: TypeScript
- **Database**: SQLite (via Prisma ORM)
- **Authentication**: Auth.js v5 (NextAuth)
- **Editor**: TipTap (Rich Text)
- **Image Storage**: Cloudflare R2 (via `@aws-sdk/client-s3`)
- **Styling**: Tailwind CSS, class-variance-authority, clsx
- **Testing**: Vitest (Unit/Component), Playwright (E2E)

## Core Components
1. **Frontend UI**: Modular components located in `src/components`. Uses Radix UI primitives for accessibility.
2. **Server Actions**: Encapsulated business logic in `src/actions` for secure data mutations.
3. **External REST API**: Exposed at `/api/v1` for integrations, secured by custom API keys.
4. **Middleware**: Secures routes (e.g., `/dashboard`) and handles session redirects at the edge.

## Data Model
- **User**: Authors and Admins.
- **Article**: The core content entity, supporting Draft, Published, and Archived states.
- **Tag**: Categorization labels for articles.
- **ApiKey**: Credentials for programmatic API access.

## Deployment
Configured for standard Node.js hosting or Dockerized deployments.
