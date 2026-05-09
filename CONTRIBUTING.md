# Contributing to Tıkla

Thanks for taking the time to contribute! 🎉 *([Türkçe](CONTRIBUTING.tr.md))*

## How can I contribute?

### 🐛 Reporting bugs

Found a bug? [Open an issue](https://github.com/oguzhankayan/tikla/issues/new). Please include:

- A clear title and description
- Steps to reproduce
- Expected vs. actual behavior
- Screenshots (if applicable)
- Environment info (browser / iOS version, etc.)

### 💡 Suggesting features

Have a feature idea? [Open an issue](https://github.com/oguzhankayan/tikla/issues/new) first to discuss it. Aligning on direction before submitting a large PR saves everyone time.

### 🔧 Pull Requests

1. Fork the repo, create a new branch (`git checkout -b feat/awesome-feature`)
2. Make your changes and commit (follow the style below)
3. Run the tests
4. Push your branch and open a PR

#### Commit message style

We use [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: new QR code customization panel
fix: deep link not opening on iOS Safari
docs: add iOS setup steps to README
refactor: simplify link bounce strategy
test: harden analytics aggregator tests
chore: bump dependencies
```

Scopes are encouraged: `feat(deep-link): ...`, `fix(ios): ...`

#### PR checklist

- [ ] Tests added/updated (where appropriate)
- [ ] No lint errors (`npm run lint` for web)
- [ ] Existing tests pass (`npm test` for web; Xcode tests for iOS)
- [ ] Screenshot/video attached if the change is user-facing
- [ ] `web/.env.local.example` updated if you added a new env var
- [ ] PR title follows conventional commits

## Development setup

### Web

```bash
cd web
npm install
cp .env.local.example .env.local
npm run dev
```

Common commands:

```bash
npm run dev          # Dev server
npm run build        # Production build
npm run lint         # ESLint
npm test             # Vitest
npm run test:watch   # Watch mode
npm run db:generate  # Drizzle migration
npm run db:push      # Push schema to DB
npm run db:studio    # Drizzle Studio
```

### iOS

```bash
cd ios
open Tikla.xcodeproj
```

In Xcode: ⌘R to run, ⌘U to test.

## Code style

### Web (TypeScript)

- ESLint + Prettier config ships with the project
- Server Components by default; use `"use client"` only where needed
- Always generate a Drizzle migration for schema changes
- API routes live under `app/api/`; validate inputs with `zod`

### iOS (Swift)

- SwiftUI with `@Observable` (not `ObservableObject`)
- `@MainActor` actor isolation, `async/await`
- No business logic in view bodies — move to a ViewModel
- Swift 6 strict concurrency compliant

## Language

- Code, commit messages, and code comments: **English**
- User-facing UI strings: Turkish + English (i18n)
- Issue/PR descriptions: Turkish or English — both are fine

## License

By contributing, you agree that your contributions will be licensed under the [MIT License](LICENSE).

## Questions?

Open an issue or start a discussion. We're growing as a community — don't hesitate to ask.
