# OUTLINE store (Next.js)

```bash
npm install
cp .env.example .env.local   # then set ADMIN_PASSWORD and SESSION_SECRET
npm run dev                  # http://localhost:3000   admin: /admin
```

- Products live in `data/products.json`, uploaded images in `data/uploads/` (both git-ignored, created automatically).
- Checkout is a placeholder: connect Stripe or similar before selling.
- Storage is on the local disk, so host on a server/VPS/Docker volume. For serverless hosts (e.g. Vercel) move products to a database and images to object storage.
- `legacy/` holds the original vanilla HTML/CSS/JS version.
