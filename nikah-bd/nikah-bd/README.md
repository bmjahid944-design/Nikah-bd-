# নিকাহ বিডি – Islamic matrimony site (Next.js 15 + Supabase + SSLCommerz)

## 1. Install
```bash
npm install
cp .env.local.example .env.local   # then fill in the values
npm run dev                        # http://localhost:3000
```

## 2. Supabase
1. Create a project at supabase.com.
2. **SQL Editor** → paste all of `supabase/schema.sql` → Run. (Creates tables, RLS policies, `is_admin()`, `unlock_contact()`, `fulfill_payment()`, wallet trigger.)
3. **Project Settings → API**: copy the Project URL, `anon` key and `service_role` key into `.env.local`. The service role key is server-only; never expose it with `NEXT_PUBLIC_`.
4. **Authentication → URL Configuration**: set Site URL to your site (e.g. `http://localhost:3000`, later your Vercel URL) and add `<site>/dashboard` to Redirect URLs. For quick testing you can turn off "Confirm email" under Providers → Email.

## 3. Make a user an admin
Sign up on the site first, then run in SQL Editor:
```sql
insert into public.admins (user_id)
select id from auth.users where email = 'you@example.com';
```
An "অ্যাডমিন" link then appears in the header (`/admin`).

## 4. SSLCommerz
1. Create a sandbox account at developer.sslcommerz.com and copy the Store ID and Store Password into `.env.local`.
2. Sandbox URLs are the defaults in the example env file. For live, replace `SSLCOMMERZ_INIT_URL` and `SSLCOMMERZ_VALIDATE_URL` with the live URLs written in the comments there, and use your live store credentials.
3. `NEXT_PUBLIC_SITE_URL` must be your public https URL in production; SSLCommerz posts back to `/api/pay/success`, `/fail`, `/cancel` and `/ipn`. (For local tests use a tunnel such as ngrok and set that URL.) Set the IPN URL in the SSLCommerz merchant panel too.
4. Sandbox test cards/wallets are listed in the SSLCommerz developer docs.

## 5. Deploy to Vercel
1. Push the project to GitHub.
2. Vercel → Add New Project → import the repo (framework: Next.js, no changes needed).
3. Add every variable from `.env.local.example` under Settings → Environment Variables. Set `NEXT_PUBLIC_SITE_URL` to your Vercel/custom domain.
4. Deploy, then update the Supabase Site URL/Redirect URLs to the production domain.

## Security notes
- Guardian phones live in `guardian_contacts`, which has an insert-only policy and revoked SELECT. The only read path is `unlock_contact()`.
- Prices are defined only in `lib/config.js`. The browser sends just a package id.
- A payment is credited only after the SSLCommerz validation API confirms status, tran_id, currency and amount; `fulfill_payment()` flips `pending → paid` atomically so one `tran_id` can never credit twice.
- Rate limiting (`lib/ratelimit.js`) is in-memory per serverless instance. For strict limits across instances, swap in Upstash Redis.
- Rejecting a biodata deletes the submission. The owner can submit a corrected one.
- Premium price (৳2500 / 90 days) and the legal pages are placeholders; edit `lib/config.js` and `app/[slug]/page.js` and get the legal text reviewed.
