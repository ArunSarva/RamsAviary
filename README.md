# Ram's Aviary

Bird aviary transaction & inventory tracker. Data is stored in a Cloudflare D1 database (free plan) behind a shared password. Records can also be imported from and exported to Excel.

## Local development

1. `npm install`
2. Create `.dev.vars` (git-ignored) with the local password:
   ```
   APP_PASSWORD=choose-a-local-password
   ```
3. `npm run db:migrate:local` creates the tables in a local database under `.wrangler/`.
4. In one terminal, `npm run dev:api` starts the Worker API on http://127.0.0.1:8787.
5. In another terminal, `npm run dev` starts the app on http://localhost:5173. Vite forwards `/api` to the Worker.

## One-time Cloudflare setup

1. `npx wrangler login`
2. `npx wrangler d1 create ramsaviary-db`, then copy the printed `database_id` into `wrangler.toml`.
3. `npm run db:migrate:remote` creates the tables in the real database.
4. `npx wrangler secret put APP_PASSWORD` sets the password everyone will log in with.
5. `npm run deploy`, or push to the repo if Cloudflare's Git integration is connected (its build command should be `npm run build`, its deploy command `npx wrangler deploy`).

Run `npm run db:migrate:remote` again whenever a new file is added to `migrations/`.

## Moving existing data

The first time someone logs in on a browser that holds data from the old browser-only version, the app offers to move it into the database. A backup copy stays in that browser under the `aviary_data_backup` key.

## API (`worker/index.ts`)

Every request needs `Authorization: Bearer <APP_PASSWORD>`.

| Method | Path                               | Purpose                           |
| ------ | ---------------------------------- | --------------------------------- |
| POST   | `/api/login`                       | Check the password                |
| GET    | `/api/data`                        | All sales and purchases           |
| PUT    | `/api/data`                        | Replace everything (Excel import) |
| POST   | `/api/birds`, `/api/feeds`         | Add one entry                     |
| DELETE | `/api/birds/:id`, `/api/feeds/:id` | Delete one entry                  |
