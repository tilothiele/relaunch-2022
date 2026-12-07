# RCB Web (Next.js)

Frontend for Rednerclub Bergedorf, driven by Strapi 5 Dynamic Zones.

## Requirements

- Node.js 22+
- Running Strapi at `STRAPI_URL` (default `http://localhost:1337`)

## Quick start

```bash
nvm use 22
cp .env.local.example .env.local   # if present, or use existing .env.local
npm install
npm run dev   # http://localhost:3000
```

## Routes

- `/` — CMS page `home` (section-based landing page)
- `/[slug]` — CMS pages (impressum, datenschutz, intern, …)
- `/blog/[slug]` — articles with `type=blog`
- `/clubleben/[slug]` — articles with `type=clubabend`

## Kontaktformular + ALTCHA

- Widget: `altcha` (Frontend)
- Challenge: `GET /api/altcha/challenge`
- Submit: `POST /api/contact` — prüft ALTCHA, schreibt die Eingabe ins Server-Log (`[contact-form]`), kein Mailversand
- Secret: `ALTCHA_HMAC_SECRET` in `.env.local`
