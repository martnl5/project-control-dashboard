# Project Control Dashboard

A self-hosted business dashboard that brings sales, traffic, app installs, ads and mail for several of my own projects (web shop, calculator websites, Android apps) together on one screen. It runs in Docker on a home NAS and works on desktop and phone.

## Features

- **Integrations:** Google Analytics 4, Google Play install reports, Shopify, Bing Webmaster, Meta (Facebook/Instagram) and Meta Ads, bol.com, affiliate networks (Awin), IMAP mail.
- **Mail console:** reads project mailboxes, tracks follow-ups and generates PDF reports.
- **Notifications:** Telegram messages and web push for daily summaries and alerts.
- **Customisable layout:** cards can be resized, hidden and reordered; layouts sync between devices.
- **Security:** login with CSRF protection; tokens and passwords stay server-side and are redacted from logs.

## Tech stack

Node.js 24 (ES modules, no framework), plain HTML/CSS/JS front end, Docker / Docker Compose, `node:test` test suite.

## Run locally

```bash
npm install
npm test
npm start
```

Or with Docker: `docker compose up -d`. API keys are entered in the dashboard settings, never in the code.

## Configuration

Secrets are not part of this repository. Signing keys, `.env` files and `local.properties` / `key.properties` must be created locally.

## Author

Built by **Martin** ([martnl.nl](https://www.martnl.nl)), freelance developer for Android apps, websites, dashboards and API integrations.

## License

Source code is shared for portfolio purposes. All rights reserved; please contact me before reusing it.
