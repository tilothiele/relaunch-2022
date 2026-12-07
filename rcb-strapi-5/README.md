# RCB Strapi 5

Headless CMS for Rednerclub Bergedorf (Next.js frontend in `../rcb-web`).

## Requirements

- Node.js 22+

## Quick start

```bash
nvm use 22
npm install
npm run develop   # http://localhost:1337/admin
```

Admin (local): create via `npx strapi admin:create-user` or use the seeded local admin.

## Seed from live content dump

Stop Strapi first (SQLite lock), then:

```bash
# dumps live under ../.migration-data
npm run seed
```

Seeds:

- `page` home + markdown pages as Dynamic Zone sections
- `article` from blogbeiträge + clubabende
- `download` from `/intern` links
- `board-member`, `next-meeting`, `schedule`
- **Media Library**: Cloudinary-/lokale Assets werden nach `public/uploads` importiert und an Felder (`cover`, `avatar`, `file`, carousel `image`, Hero-Poster/Video) gebunden. Deduplizierung über Caption `source:<url>`.

## Content model

- Collections: `page`, `article`, `download`, `board-member`
- Singles: `next-meeting`, `schedule`
- Dynamic zones: `sections.*` (pages), `blocks.*` (articles)
