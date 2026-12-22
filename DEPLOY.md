# Put it online

This uses Vercel (free Hobby plan) for the app and Supabase (free plan) for the database.

## 1. Push the code to GitHub

Run these in the project folder, one at a time:

```powershell
git add .
```

```powershell
git commit -m "Update"
```

```powershell
git push origin main
```

## 2. Create the Vercel project

1. Open https://vercel.com/new and sign in with GitHub.
2. Find the repository and click **Import**.
3. Leave every setting as it is. Vercel detects Next.js.
4. Click **Deploy** and wait about a minute.

The app already works at this point, but it keeps data in memory. On Vercel that means new accounts and changes can disappear at any time. The next step fixes that.

## 3. Add the free database

**Easy way, no copying of secrets:**

1. In your Vercel project, open **Storage**.
2. Click **Create Database**, choose **Supabase**, and pick the free plan.
3. Choose a region near you and connect it to this project for all environments.

Vercel adds `POSTGRES_URL` to the project by itself.

**Or by hand:**

1. Open https://supabase.com/dashboard and create a project. Save the database password.
2. Click **Connect** and copy the **Transaction pooler** address (port 6543).
3. Replace `[YOUR-PASSWORD]` in it with your database password.
4. Add it to Vercel as `DATABASE_URL` (step 4).

**Tables and demo data:** nothing to do. The app creates both the first time it connects. If you prefer to do it yourself, paste `backend/schema.sql` into Supabase's **SQL Editor** and click **Run**, or run `npm run db:setup` on your computer.

## 4. Environment variables

All of them are optional.

| Name | What it is for | Where to get it | Needed? |
|---|---|---|---|
| `DATABASE_URL` | Keeps accounts and bookings | Supabase, **Connect**, Transaction pooler | Recommended, unless `POSTGRES_URL` is set |
| `POSTGRES_URL` | Same job as `DATABASE_URL` | Added by Vercel when you connect Supabase | Automatic |
| `AUTH_SECRET` | Signs the login cookie | Make one with the command below | Recommended |
| `RESEND_API_KEY` | Sends real password reset emails | https://resend.com/api-keys | Optional |
| `EMAIL_FROM` | Sender of those emails, such as `Creators.app <hello@yourdomain.com>` | A domain you verified in Resend | Optional |

Make a value for `AUTH_SECRET`:

```powershell
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

To add one: Vercel project, **Settings**, **Environment Variables**, type the name and value, click **Save**.

## 5. Deploy again

New variables only apply to new deployments. Open **Deployments**, click the three dots on the latest one, and choose **Redeploy**. Later, every `git push` deploys by itself.

## 6. Test the live link

1. Open the link in a private window.
2. Sign in with `aanya@example.com` and `Creator@123`.
3. Open **Bookings**, decline a request, then click **Undo**.
4. Click **Manage availability & Pricing**, change an hour, save, and reload. The change should stay.
5. Log out, create a new account, and sign in to it again.

If the site asks visitors to log in to Vercel, open **Settings**, **Deployment Protection**, and make sure the production link is public.

## Use the same database on your computer

1. Copy `.env.example` to `.env.local`.
2. Paste your `DATABASE_URL` into it.
3. Run `npm run dev`.

`.env.local` is never pushed to GitHub.
