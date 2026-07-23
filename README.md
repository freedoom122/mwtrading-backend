# MWTrading — Contact Form Backend

A tiny Express server with one job: receive the contact form's data and
email it to you. Deployed separately from the static site, on Render.

## Endpoints
- `GET  /api/health` — returns `{ status: "ok" }`, useful to confirm it's alive
- `POST /api/contact` — expects JSON: `{ name, company, email, phone, service, message }`

## 1. Test it locally first (optional but recommended)

```powershell
cd mwtrading-backend
npm install
copy .env.example .env
```

Open `.env` and fill in real values (see the Gmail App Password section
below), then:

```powershell
npm start
```

In another terminal:

```powershell
curl http://localhost:3000/api/health
```

You should get back `{"status":"ok"}`.

## 2. Gmail App Password (if using Gmail as the sender)

Gmail blocks your normal password from being used by outside apps. You need
a 16-character "App Password" instead:

1. Go to myaccount.google.com/security
2. Turn on **2-Step Verification** if it isn't already on (required for App
   Passwords to be available)
3. Search "App Passwords" in the search bar at the top of that page
4. Create one named `mwtrading-backend`, copy the 16-character code
5. Use that as `SMTP_PASS` — not your real Gmail password

(If you'd rather not use personal Gmail for a business form, Resend or
Brevo both have free tiers with SMTP credentials that work the same way —
just swap `SMTP_HOST`/`SMTP_PORT`/`SMTP_USER`/`SMTP_PASS`.)

## 3. Push this folder to its own GitHub repo

```powershell
cd mwtrading-backend
git init
git add .
git commit -m "Initial commit — MWTrading backend"
git remote add origin https://github.com/freedoom122/mwtrading-backend.git
git branch -M main
git push -u origin main
```

(Create the empty `mwtrading-backend` repo on github.com first, same way
you did for the site — no README, keep it empty before this push.)

## 4. Deploy on Render

1. Go to render.com, sign in (you can sign in with your GitHub account
   directly — makes step 2 easier)
2. Dashboard → **New +** → **Web Service**
3. Connect your GitHub account if prompted, then pick the
   `mwtrading-backend` repo
4. Fill in:
   - **Name:** `mwtrading-backend` (this becomes part of your URL)
   - **Region:** closest to your users (e.g. Frankfurt)
   - **Branch:** `main`
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free is fine to start
5. Scroll to **Environment Variables** → add each one from your `.env`
   file (PORT is optional, Render sets it automatically):
   - `ALLOWED_ORIGIN`
   - `SMTP_HOST`
   - `SMTP_PORT`
   - `SMTP_USER`
   - `SMTP_PASS`
   - `MAIL_FROM`
   - `MAIL_TO`
6. Click **Create Web Service**

Render will build and deploy automatically. Watch the **Logs** tab — you're
looking for `MWTrading backend listening on port ...`. That means it's up.

Your backend's live URL will look like:
```
https://mwtrading-backend.onrender.com
```

Test it the same way as local:
```powershell
curl https://mwtrading-backend.onrender.com/api/health
```

## 5. Note on the free tier

Render's free Web Services "sleep" after 15 minutes of no traffic, and take
~30–50 seconds to wake back up on the next request. Fine for a low-traffic
contact form, just know the first submission after a quiet period will feel
slow. Paid tiers ($7/mo+) stay always-on if that matters to you later.

## 6. What's left

This backend is not yet wired into the site's `contact.html` — that's the
last step, and I'll do it as part of the full site rebuild (the frontend
just needs one `fetch()` call pointed at your Render URL instead of the
current fake "success" message). Once your Render URL is live, send it to
me and I'll connect it.
