# Security Policy

Security is important for PROJECT_NAME, even while the project is still frontend-only.

The backend has not been implemented yet, but contributors should still avoid introducing insecure patterns, exposed secrets or unsafe dependencies.

---

## Supported Versions

The project is currently in early development.

Security fixes should target the main active development branch unless a release process is introduced later.

---

## Reporting a Vulnerability

If you discover a security vulnerability, please do not open a public issue.

Instead, report it privately using the contact method defined by the maintainers.

Temporary contact:

```txt
SECURITY_CONTACT_EMAIL
```

Please include:

- Description of the issue
- Steps to reproduce
- Potential impact
- Affected files or components
- Suggested fix, if available

---

## Do Not Report Publicly

Please do not publicly disclose:

- Security vulnerabilities
- Exposed credentials
- Token leaks
- Authentication bypasses
- Dependency vulnerabilities with exploit details
- Private user data issues

---

## Secrets and Credentials

Do not commit:

- API keys
- Access tokens
- Private keys
- Passwords
- Database credentials
- Cloud credentials
- Real user data
- Internal URLs
- Private configuration files

Use environment variables for sensitive configuration when needed.

---

## Mock Data Safety

Mock data must not contain real personal information.

Do not include:

- Real emails
- Real phone numbers
- Real addresses
- Real private profiles
- Real conversations
- Real authentication tokens
- Private media files

Use fake data only.

---

## Dependencies

When adding dependencies:

- Prefer well-maintained packages.
- Avoid unnecessary dependencies.
- Check for known security issues.
- Keep dependencies updated.
- Do not add packages that execute unknown or unsafe code.

---

## Frontend Security Considerations

Even though this is a frontend project, contributors should avoid:

- Unsafe HTML injection
- Uncontrolled use of `dangerouslySetInnerHTML`
- Storing sensitive data in localStorage
- Exposing secrets in frontend code
- Trusting mock data as if it were sanitized production data
- Building patterns that would make future backend integration insecure

---

## Future Backend Considerations

When the backend is implemented, additional security policies will be needed for:

- Authentication
- Authorization
- Rate limiting
- Input validation
- Media upload validation
- Content moderation
- Session handling
- CSRF protection
- CORS configuration
- Audit logging
