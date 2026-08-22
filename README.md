# Publishing Platform

A production-grade, full-stack publishing platform built with Next.js, Prisma, and Tailwind CSS.

## Features
- **Rich Text Editing**: TipTap-powered editor with Cloudflare R2 image uploads.
- **Authentication**: Secure credential-based login with Auth.js and bcrypt.
- **External REST API**: Programmatic access secured by hash-stored API keys.
- **SEO Optimized**: Dynamic metadata, JSON-LD, sitemaps, and robots.txt.
- **Robust Security**: XSS protection via DOMPurify and strict IDOR prevention.

## Getting Started

### Prerequisites
- Node.js 18+
- npm

### Installation
1. Clone the repository and navigate into the project.
2. Install dependencies: `npm install`
3. Copy the environment variables template: `cp .env.example .env`
4. Update the `.env` file with your Cloudflare R2 credentials (`R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_URL`) and preferred secrets.
5. Apply database migrations: `npx prisma db push`
6. Seed the database with an admin user: `npx prisma db seed`
7. Start the development server: `npm run dev`

### Credentials for Seeded Admin
- **Email**: admin@example.com
- **Password**: password123

## Documentation
See the `/docs` directory for detailed architecture and decision records.

## Testing
- Unit & Component Tests: `npm run test`
- E2E Tests: `npx playwright test`

## Docker Deployment
```bash
docker build -t publishing-platform .
docker run -p 3000:3000 publishing-platform
```
*(Ensure you mount a volume for the SQLite database if data persistence is required.)*
