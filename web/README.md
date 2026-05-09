# Tıkla Web

Next.js 15 web platform for [Tıkla](https://tikla.to). For the full project overview see the [root README](../README.md).

## Tech stack

- **Framework:** Next.js 15 (App Router, Server Components)
- **Language:** TypeScript 5.9
- **Database:** PostgreSQL (Neon) + Drizzle ORM
- **Auth:** Clerk
- **Payments:** iyzico (subscriptions), Lemon Squeezy (alt.)
- **Email:** Resend
- **Analytics:** Tinybird, GA4, Meta Pixel
- **Cache:** Upstash Redis
- **Storage:** Cloudflare R2
- **UI:** Tailwind CSS 4, Framer Motion, Lucide
- **Testing:** Vitest, Testing Library

## Setup

```bash
npm install
cp .env.local.example .env.local
# Fill in your own keys (see below)

npm run db:push
npm run dev   # http://localhost:3000
```

## Required services

| Service | Purpose | Free tier |
|---|---|:---:|
| [Clerk](https://clerk.com) | Auth | ✅ |
| [Neon](https://neon.tech) | Postgres | ✅ |
| [Upstash](https://upstash.com) | Redis cache & rate limit | ✅ |
| [Resend](https://resend.com) | Transactional email | ✅ |
| [Cloudflare R2](https://developers.cloudflare.com/r2/) | Asset storage | ✅ |
| [Tinybird](https://tinybird.co) | Analytics | ✅ |
| [iyzico](https://iyzico.com) / [Lemon Squeezy](https://lemonsqueezy.com) | Payments | – |

All keys go into `.env.local` — see [`.env.local.example`](.env.local.example) for the full list.

## Scripts

```bash
npm run dev          # Dev server
npm run build        # Production build
npm run start        # Production server
npm run lint         # ESLint
npm test             # Vitest
npm run test:watch   # Watch
npm run db:generate  # Generate Drizzle migration
npm run db:push      # Push schema to DB
npm run db:studio    # Drizzle Studio
```

## Project structure

```
app/
  (marketing)/     # Home, features, pricing, blog
  (dashboard)/     # User dashboard (links, analytics, settings)
  (profile)/       # Public profile pages ([username])
  (admin)/         # Admin panel (tpanel)
  (auth)/          # Sign in / sign up
  api/             # API routes
  go/              # Link redirect + deep-link bounce
  dl/              # Standalone deep-link redirect

components/
  dashboard/       # Dashboard widgets
  deep-link/       # Bounce page, overlay, detection
  profile/         # Public profile components
  ui/              # Generic UI primitives

lib/
  db/              # Drizzle schema, migrations, seed
  deep-link/       # Strategy, app registry, detection
  emails/          # Email templates and sending
  payments/        # iyzico, Lemon Squeezy
  analytics/       # Click tracking, aggregation
```

## Deployment

Production runs on Vercel. The included [`vercel.json`](vercel.json) covers regions and headers. Self-host using `npm run build && npm run start` against Node 20+.

## License

[MIT](../LICENSE) — same as the rest of the monorepo.
