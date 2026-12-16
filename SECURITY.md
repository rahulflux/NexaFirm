# Security policy

NexaFirm is intended to handle confidential accounting, employee, and client information. Keep the repository private and use synthetic data during development.

## Never commit
- Production `.env` files, API keys, passwords, OAuth secrets, signing keys, or certificates
- Client records, identity documents, tax records, financial statements, or database dumps
- Production backups, private keys, or access tokens

## Required controls before production
- MFA for privileged accounts and secure session lifecycle management
- Least-privilege role and resource-level authorization
- Tenant/firm isolation enforced server-side
- CSRF, origin, rate-limit, and input-validation controls
- Malware scanning and strict file type/size validation for uploads
- Encryption in transit and at rest, managed secrets, and key rotation
- Tamper-evident audit logs, monitored backups, and tested restoration
- Independent penetration testing and Nepal privacy/statutory compliance review

## Reporting
Do not publish vulnerability details or client data in public issues. Report suspected vulnerabilities privately to the repository owner and include reproducible steps without exposing real client information.

Static secret-pattern scans are not proof that a repository is free of secrets. Review all configuration and deployment files before each push.
