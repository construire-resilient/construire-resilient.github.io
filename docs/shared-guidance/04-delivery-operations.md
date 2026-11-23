# Delivery and operations

- Each repository has its own checks, permissions and deployment. Use distinct secret names for each deployment; organization-level secrets may be shared across repositories, and names do not control access. Test locked dependencies, builds and affected behavior; inspect artifacts and failures. Record versions and results.
- Do not enable automatic production publication by implication. Keep existing manual confirmations until explicitly authorized and tested. Protect branches and workflows; a confirmation prompt is not a security boundary.
- Use a separate staging target, verify the destination, and test backup and rollback before production. Plain FTP exposes credentials and is not atomic. Never place secrets in examples, repositories, command output or logs.
- For the API, verify networking, trusted proxies, CORS, HTTPS, rate limits, SMTP and actual delivery. Uptime Kuma can test an internal probe but cannot guarantee delivery. See `docs/MONITORING.md` and `docs/API-DEPLOYMENT.md`.
- Changes to tracking or consent services require a privacy notice review and real integration tests before activation. Simulated tests do not verify production.
