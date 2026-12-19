<p align="center"><img src="public/logo.png" alt="FindPG" width="180"></p>

# FindPG

Live PG vacancies for Bangalore. The pilot covers **Mahadevapura**.

- **People looking for a PG** see which PGs have beds free right now, with photos, rent, sharing type and roommates, then call or WhatsApp the PG directly. Fresh updates come first; a PG that hasn't updated its beds for 7 days moves down the list with an "out of date" note.
- **PG managers** sign up with their mobile number and a password, add their PG with up to 6 photos, and update free beds with one tap (+ / −, "Beds are the same", "Mark all full"). They see views, call taps and WhatsApp taps.
- **The admin** (you) sees every PG, its leads and its reviews. You can hide or delete a PG, delete a review, reset a manager's password, and block or remove a manager.

FindPG is FREE for PG managers: every PG is live as soon as it's added and stays live unless the admin hides it. (The old `free_until`, `paid_until` and `payments` data is kept in the database but no longer used.)

## How it's built

| Part | What |
|---|---|
| Website | Next.js 16 (App Router, server actions), TypeScript, plain CSS |
| Hosting | Vercel (free Hobby plan), Mumbai region (`vercel.json`) |
| Database and photos | Supabase Postgres and Storage (free plan) |
| Logins | Phone + password, bcrypt hashes, signed httpOnly cookies |

### Security

- Passwords are stored only as bcrypt hashes (cost 12). Nobody, including the admin, can read them.
- Logins are rate limited: 5 wrong tries per phone number or admin login per 15 minutes, 30 per network. Sign-ups are limited to 10 an hour per network.
- Sessions are signed cookies (`httpOnly`, `secure`, `sameSite=lax`). A password change, reset or block signs the manager out on every device.
- The database is only reached from the server, with the Supabase secret key kept in a Vercel environment variable. Row Level Security is on for every table with no policies, so the public Supabase key can't read anything.
- The admin password lives only in the `ADMIN_PASSWORD` environment variable, never in the code.
- Uploaded files are checked to really be JPG, PNG or WebP images, and photos are shrunk in the browser before upload.
- Managers can only change their own PGs; every action checks this on the server.

---

## Setup guide (about 20 minutes)

You need: this GitHub repo, a Supabase account and a Vercel account. Both are free and you can sign in to each with GitHub.

### Step 1. Create the Supabase project

1. Go to [supabase.com](https://supabase.com), click **Start your project**, and sign in with GitHub.
2. Click **New project**.
   - **Name:** `findpg`
   - **Database password:** click **Generate a password** and save it somewhere safe (you won't need it day to day).
   - **Region:** **South Asia (Mumbai)**, so the site is fast in Bangalore.
   - Plan: **Free**.
3. Click **Create new project** and wait about 2 minutes until it's ready.

### Step 2. Create the tables

1. In this repo on GitHub, open [`supabase/schema.sql`](supabase/schema.sql), click **Raw**, and copy everything.
2. In Supabase, open **SQL Editor** (left menu) → **New query**, paste, and click **Run**.
3. You should see **Success. No rows returned**. (Running it again later is safe.)
4. Optional check: **Table Editor** now lists `managers`, `pgs`, `vacancies`, `payments`, `enquiry_stats`, `login_attempts`, `settings`, and **Storage** has a bucket called `findpg`.

### Step 3. Copy two values from Supabase

1. Click **Connect** at the top of the project (or **Project Settings → Data API**) and copy the **Project URL**. It looks like `https://abcdxyz.supabase.co`.
2. Open **Project Settings → API Keys** and copy the **secret** key (starts with `sb_secret_`). If you only see legacy keys, copy the **service_role** key instead.
   Keep this key private: never paste it into the code or share it.

### Step 4. Deploy on Vercel

1. Go to [vercel.com](https://vercel.com) and sign up with GitHub (choose the free **Hobby** plan).
2. Click **Add New… → Project**. Find **FindPG** and click **Import**. If it isn't listed, click **Adjust GitHub App Permissions** and allow the FindPG repo.
3. Before clicking Deploy, open **Environment Variables** and add these four:

   | Name | Value |
   |---|---|
   | `SUPABASE_URL` | The Project URL from step 3 |
   | `SUPABASE_SERVICE_ROLE_KEY` | The secret key from step 3 |
   | `SESSION_SECRET` | A long random string, at least 32 characters. On a Mac or Linux terminal: `openssl rand -base64 48`. Or generate a 48-character password in any password manager. |
   | `ADMIN_PASSWORD` | Your admin password, at least 12 characters. Make it strong: anyone with it can manage every PG. |

4. Click **Deploy** and wait for it to finish (1 to 2 minutes).
5. Vercel shows your address, like `findpg-something.vercel.app`. To get a cleaner one, open the project → **Settings → Domains**, edit the `.vercel.app` domain, and try `findpg.vercel.app` (it works if nobody has taken it).

### Step 5. First run

1. Open `https://YOUR-ADDRESS.vercel.app/admin` and log in with your `ADMIN_PASSWORD`.
2. Open `https://YOUR-ADDRESS.vercel.app/owner/signup` on your phone, make a test account, add a test PG with a photo, and tap + and − on its beds. Check it shows on the home page with "Vacancy updated just now".
3. When you're happy, remove the test PG (Remove PG on the dashboard) and share the site link with PG owners.

### Custom domain (findpg.online)

1. Vercel → the project → **Settings → Domains** → add `findpg.online` and `www.findpg.online`, and let one redirect to the other (FindPG uses www.findpg.online as the main address).
2. Add the DNS records Vercel shows at your domain registrar (GoDaddy). HTTPS turns on by itself once they work.
3. Optional: in **Settings → Domains**, set `find-pgs.vercel.app` to redirect to `findpg.online`, so there's one address.
4. If you use another address, set `NEXT_PUBLIC_SITE_URL` in Vercel. The site uses it for canonical links, `sitemap.xml` and `robots.txt`.

Logins are per address, so managers log in again once on the new domain.

### Updating the site

Every push to the `main` branch redeploys the site on Vercel by itself. Environment variable changes need a redeploy: Vercel → Deployments → ⋯ → **Redeploy**.

### Good to know

- **Supabase free projects pause after 7 days with no visits.** Normal site traffic keeps it awake. If it ever pauses, open the Supabase dashboard and click **Restore project**.
- **A manager forgot their password:** in `/admin`, find them under Managers → **Reset password**. You get a temporary password to send them privately; they can change it from their dashboard.
- **Adding a new area later:** add it to `AREAS` in `lib/constants.ts` with its map point, and push.
- **Changing the 7-day "out of date" rule:** `STALE_DAYS` in `lib/constants.ts`.

## Areas and visitor counts

**Areas:** `lib/areas.ts` holds the main areas of Bangalore, grouped by part of the city (Mahadevapura, Koramangala, HSR Layout and so on), and the smaller places inside each. PG owners pick a main area and a place, and visitors can filter by either. To add a place or a main area, edit that file and push.

**Visitor counts:** the admin page shows unique visitors today, this month and for the last 14 days. Run `supabase/visitors.sql` once in Supabase > SQL Editor to switch it on. Each browser counts once a day and once a month; bots and admin pages aren't counted.

## Reviews

Anyone can review a PG on its page: a name, 1 to 5 stars and a comment, with no account. Reviews go live at once and only the admin can delete them (on `/admin`, under Reviews). PG cards show the average stars and how many reviews there are.

Spam guards: one review per phone or browser every 24 hours, at most 3 a day from one internet connection, an "I'm not a robot" check, a hidden trap field for bots, a minimum time on the page, and no links in reviews.

**If your database was set up before reviews existed**, run `supabase/reviews.sql` once in Supabase > SQL Editor. Until then the site works but hides the review section.

**Stronger robot check (optional):** create a free Cloudflare Turnstile widget for `findpg.online` and `www.findpg.online`, then add `TURNSTILE_SITE_KEY` and `TURNSTILE_SECRET_KEY` in Vercel and redeploy. Without them the form shows FindPG's own "I'm not a robot" tick box.

## Run it on your own computer

```bash
npm install
cp .env.example .env.local   # then fill in the four values
npm run dev                  # http://localhost:3000
```

## Project layout

```
app/                 pages and server actions
  page.tsx           home: beds free right now, latest updates, search, near me
  pg/[id]/           one PG: photos, rooms, call and WhatsApp
  owner/             manager sign-up, login, dashboard, add/edit PG, photos
  admin/             admin login, all PGs, managers and reviews
  api/track/         counts views, call taps and WhatsApp taps
components/          UI pieces
lib/                 database, sessions, passwords, rules and constants
supabase/schema.sql  database tables, functions and the storage bucket
```

## Waitlist and area pages

- **Waitlist:** when an area has no free beds, visitors can leave their WhatsApp number to hear when one opens. Run `supabase/waitlist.sql` once in Supabase > SQL Editor. Numbers show on the admin page under "Waiting for a bed"; message people yourself and tap Messaged.
- **Area pages:** every main area has its own page, like `/pg-in-mahadevapura`, and every place has one, like `/pg-in-mahadevapura/singayyanapalya`. Choosing an area on the home page changes the address to that page, so it can be shared.
- **PG addresses:** live PGs are at `/pg/<name>-<area>`. Old `/pg/<id>` links redirect there.
- **Spellings:** place names match in any common spelling (Singgayanapalya, Singayyanapalya). A PG saved as "somewhere else in" a main area shows under the place its name, address or landmark mentions.
- **Link previews:** home, area and PG pages draw their own share picture (`opengraph-image.tsx`).

## Listing details, reports, search counts and quick links

- Run `supabase/details.sql` once in Supabase > SQL Editor. Until then the site works as before, without these.
- **Details:** owners can add meals, gate closing time, notice period, lock-in and visitor rules. Cards show the deposit and a Call button.
- **Owner confirmed:** on the admin page, "Mark owner confirmed" after you've called the owner once. The PG page then shows "Owner confirmed by FindPG".
- **Reports:** "Report this listing" on each PG page. Reports show on the admin page.
- **Search counts:** the admin page shows which areas and words people search for, and how often nothing was found. No personal data is kept.
- **Quick links:** owners get a link (on their dashboard, and from the admin "Nudge on WhatsApp" button) to update free beds without logging in. It stops working after 45 days or when they change their password.

## Saved PGs, map, bed history and the one setup file

- **One file:** `supabase/new-features.sql` holds waitlist.sql, details.sql and history.sql together. Run it once in Supabase > SQL Editor. Safe to run again.
- **Saved PGs:** visitors tap ♡ Save on a card; the list stays in their browser, no account.
- **Map:** the Map button shows PGs with free beds that have a saved location (OpenStreetMap tiles, Leaflet from unpkg).
- **Bed history:** owners see their recent bed updates on the dashboard (needs history.sql).
- **Waitlist budget and sharing:** optional on the "Notify me" form (needs history.sql).
