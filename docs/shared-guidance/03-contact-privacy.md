# Contact, privacy and optional services

- Forms require server-side validation and limits, accessible messages, explicit failures and an alternative contact method. Never imply a message was sent when it was not. Do not log message contents, secrets or personal data without a documented need and protections.
- CORS and Origin are not authentication; honeypots and rate limits do not guarantee spam prevention. Test all layers and false positives. Visitor IP allowlists are unsuitable as a general access requirement for public forms.
- A shared API does not imply site isolation. Verify recipients, permissions, limits and shared-failure risks. The current implementation has a single SMTP recipient. Do not onboard a site needing another recipient without implementing and testing routing first.
- Umami and Biskoui are optional and disabled by default. In consent mode, do not load consent-dependent trackers before acceptance. Test refusal, withdrawal, failures and the real SDK. Do not assume any exemption from consent requirements.
- Privacy notices must describe actual processing, providers, locations, retention, logs and backups. Review them before activation or publication. Do not claim legal compliance without verification.
