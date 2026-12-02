# OUTLINE store (Next.js)

```bash
npm install
cp .env.example .env.local   # set ADMIN_PASSWORD and SESSION_SECRET
npm run dev                  # http://localhost:3000   admin: /admin
```

## Storage

- **Local (default):** products in `data/products.json`, images in `data/uploads/`. Fine for development or a server with a persistent disk.
- **Supabase (needed on Vercel / Netlify / most hosts):** their disk is read-only, so adding a product fails with `EROFS: read-only file system`. Set up Supabase once:
  1. Create a free project at supabase.com.
  2. **SQL Editor** → run:
     ```sql
     create table products (
       id text primary key,
       data jsonb not null,
       created_at timestamptz not null default now()
     );
     alter table products enable row level security; -- no policies: only the server key can read/write
     ```
  3. **Storage** → New bucket → name `product-images` → turn **Public bucket** on.
  4. **Project Settings → API**: copy the *Project URL* and the **service_role** key.
  5. Add to your host's environment variables (and `.env.local` to try it locally):
     `SUPABASE_URL`, `SUPABASE_SERVICE_KEY` (secret, server-only, never commit it), plus `ADMIN_PASSWORD` and `SESSION_SECRET`.
  6. Redeploy.
- **Move existing local products to Supabase:** `node --env-file=.env.local scripts/migrate-to-supabase.mjs`

Checkout is a placeholder: connect Stripe or similar before selling. `legacy/` holds the original vanilla HTML/CSS/JS version.
