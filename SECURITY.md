# Security Policy

*([Türkçe](SECURITY.tr.md))*

## Supported versions

Versions that actively receive security patches:

| Version | Supported |
| ------- | --------- |
| `main` (latest) | ✅ |
| Other | ❌ |

## Reporting a vulnerability

If you discover a security vulnerability in Tıkla, **please do not open a public GitHub issue**. Use responsible disclosure:

📧 **security@tikla.to**

In your report, please include:

- Type of vulnerability (XSS, SQL injection, IDOR, etc.)
- Affected files / endpoints
- Reproduction steps (PoC or exploit code)
- Potential impact
- (Optional) A suggested fix

### Process

1. **Within 24 hours** — we acknowledge receipt
2. **Within 72 hours** — we triage and assign a severity
3. **Within 30 days** — we ship a fix for critical issues
4. After the fix, with your consent, we'll credit you in this `SECURITY.md`

### Scope

✅ In scope:
- The `tikla.to` and `*.tikla.to` domains
- The iOS app (App Store builds)
- Code in this repository

❌ Out of scope:
- Third-party services (Clerk, Neon, Resend, etc.) — please report to them directly
- Social engineering / physical attacks
- Self-hosted deployments
- DoS / spam (handled separately)

## Secure development

When contributing:

- **Never** commit real API keys, tokens, or passwords
- `.env*` files are gitignored — don't share real values
- If you spot a leaked secret in `git log`, report it immediately
- Keep dependencies up to date (`npm audit`, `swift package update`)

Thanks for helping keep Tıkla secure 🙏
