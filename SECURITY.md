## Security Checklist

- **User Authentication & Authorization**
  - Passwords are hashed with bcrypt.
  - JWT cookies carry signed user id + role; helper middleware enforces RBAC.
- **Data Encryption & Protection**
  - Sensitive profile fields are encrypted at rest using AES-256-GCM via `DATA_ENCRYPTION_KEY`.
  - HTTPS redirect can be enforced by enabling `FORCE_HTTPS=true`.
- **Input Validation & Output Sanitization**
  - Server routes use `express-validator` and sanitization helpers to avoid SQLi/XSS.
- **Session Management**
  - Cookies are `httpOnly`, `sameSite=strict`, optionally `secure` in production, and expire in 7 days.
- **Error Handling & Logging**
  - Centralized Winston logger captures structured errors without leaking stack traces to clients.
- **Secure Communication**
  - Helmet hardens headers; configure TLS termination at the reverse proxy and enable `FORCE_HTTPS`.
- **Security Testing & Auditing**
  - Run `npm audit` and dependency updates regularly; perform manual penetration tests before releases.

See `server/.env.example` for the required secrets to enable encryption, OTP email delivery, and HTTPS enforcement.*** End Patch
