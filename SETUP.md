# ConstructOS — Complete Setup Guide
## mymdevelopers.com

This guide takes you from zero to live website.
Estimated time: 1–2 hours. No advanced technical knowledge required.

---

## WHAT YOU NEED
- A computer (Mac or Windows)
- A Supabase account (free): https://supabase.com
- A Vercel account (free): https://vercel.com
- A GitHub account (free): https://github.com
- Node.js installed on your computer: https://nodejs.org (download the LTS version)

---

## STEP 1 — SET UP SUPABASE (Your Database)

1. Go to https://supabase.com and click **Start your project**
2. Sign up with your email
3. Click **New project**
4. Fill in:
   - **Name:** constructos
   - **Database Password:** Create a strong password and SAVE IT somewhere
   - **Region:** Choose the one closest to you (e.g. US East)
5. Click **Create new project** — wait about 2 minutes for it to set up

### Run the Database Schema

6. In your Supabase project, click **SQL Editor** in the left sidebar
7. Click **New query**
8. Open the file `database/schema.sql` from this project folder
9. Copy ALL the contents of that file
10. Paste it into the SQL Editor
11. Click **Run** (the green button)
12. You should see "Success. No rows returned" — this means all tables and initial data were created

### Get Your API Keys

13. Click **Settings** (gear icon) in the left sidebar
14. Click **API**
15. You will see two values — copy them both:
    - **Project URL** — looks like: `https://abcdefghijk.supabase.co`
    - **anon public** key — a long string starting with `eyJ...`
    - Keep these handy for Step 3

---

## STEP 2 — SET UP YOUR CODE

1. Download and install Node.js from https://nodejs.org if you haven't already
2. Extract/unzip this project folder somewhere on your computer (e.g. Desktop)
3. Open **Terminal** (Mac) or **Command Prompt** (Windows)
4. Navigate to the project folder:
   ```
   cd Desktop/constructos
   ```
5. Install dependencies:
   ```
   npm install
   ```

### Create Your Environment File

6. In the project folder, find the file called `.env.example`
7. Make a copy of it and name the copy exactly: `.env`
8. Open `.env` in any text editor (Notepad, TextEdit, VS Code)
9. Replace the placeholder values with your Supabase credentials from Step 1:
   ```
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```
10. Save the file

### Test Locally

11. In Terminal/Command Prompt, run:
    ```
    npm run dev
    ```
12. Open your browser and go to: `http://localhost:5173`
13. You should see the ConstructOS login screen
14. Try logging in with: Admin / `Admin2025!`
15. Verify you can see all 6 projects and your VMG Phase 3 buildings with their trade progress
16. Make a change, close the browser, reopen — the change should persist

If something doesn't work, double-check your `.env` file values.

---

## STEP 3 — DEPLOY TO VERCEL

### Upload Code to GitHub

1. Go to https://github.com and sign up / log in
2. Click the **+** button → **New repository**
3. Name it: `constructos`
4. Set it to **Private**
5. Click **Create repository**
6. Follow the instructions GitHub shows to push your code
   (They will give you commands to copy-paste into Terminal)

### Connect to Vercel

7. Go to https://vercel.com and sign up with your GitHub account
8. Click **Add New Project**
9. Find and select your `constructos` repository
10. Click **Import**
11. In the **Environment Variables** section, add:
    - Key: `VITE_SUPABASE_URL` → Value: your Supabase URL
    - Key: `VITE_SUPABASE_ANON_KEY` → Value: your Supabase anon key
12. Click **Deploy**
13. Wait about 2 minutes — Vercel will build and deploy your app
14. Vercel will give you a URL like `constructos-abc123.vercel.app` — your app is live!

---

## STEP 4 — CONNECT YOUR DOMAIN (mymdevelopers.com)

### In Vercel

1. Go to your project in Vercel
2. Click **Settings** → **Domains**
3. Type `mymdevelopers.com` and click **Add**
4. Also add `www.mymdevelopers.com`
5. Vercel will show you DNS records to add — you need the **A Record** values

### In GoDaddy

6. Log into GoDaddy
7. Go to **My Products** → find `mymdevelopers.com` → click **DNS**
8. Find the existing **A Record** for `@` (the root domain)
9. Edit it — change the IP address to the one Vercel gave you (looks like `76.76.21.21`)
10. Add a **CNAME Record**:
    - Name: `www`
    - Value: `cname.vercel-dns.com`
11. Click **Save**
12. Wait up to 24 hours for DNS to propagate (usually under 1 hour)

### Verify in Supabase

13. Go back to Supabase → Settings → API → **URL Configuration**
14. Add `https://mymdevelopers.com` to the **Site URL** field
15. Also add it to **Redirect URLs**
16. Click Save

Your app is now live at **mymdevelopers.com** 🎉

---

## STEP 5 — SHARE WITH YOUR TEAM

Hand out these credentials to your team:

| Role           | Who Gets It                    | Password      |
|----------------|--------------------------------|---------------|
| 🏢 Admin       | You / Project Manager          | `Admin2025!`  |
| 🔨 Field       | Supers / Subcontractors        | `Field2025!`  |
| 📊 Viewer      | Investors / Read-only staff    | `View2025!`   |

**To change passwords:** Open `src/constants.js`, find the `ROLES` object at the top,
change the password values, save the file, push to GitHub — Vercel will auto-redeploy.

---

## STEP 6 — KEEPING IT UPDATED

Whenever you want to make changes (new buildings, new features, etc.):

1. Make your changes in the code files
2. In Terminal: `git add . && git commit -m "your description" && git push`
3. Vercel automatically redeploys within 2 minutes

---

## COSTS

| Service  | Plan  | Monthly Cost | Notes                          |
|----------|-------|-------------|--------------------------------|
| Supabase | Pro   | $25/month   | Handles unlimited data         |
| Vercel   | Pro   | $20/month   | Fast global CDN, zero downtime |
| GoDaddy  | Domain| ~$1.25/mo   | Already paid through 2035      |
| **Total**|       | **~$45/mo** |                                |

The free tiers work for testing but for production daily use, upgrade both to Pro.

---

## TROUBLESHOOTING

**App shows "Database Connection Error"**
→ Check your `.env` file — the Supabase URL or key is wrong

**Changes don't save**
→ Check Supabase dashboard → Table Editor → verify data is appearing in the tables

**Domain not working after 24 hours**
→ Go to https://dnschecker.org and check if your domain points to Vercel's IP

**Blank white screen**
→ Open browser developer tools (F12) → Console tab — look for the red error message

---

## NEED HELP?

If you need a developer to do this setup for you, post on Upwork.com and search:
**"React Supabase Vercel deployment"** — budget $100-200, takes 2-3 hours for a developer.

Show them this guide and the project folder — they'll know exactly what to do.

---

*ConstructOS — built for mymdevelopers.com*
*6 Projects · 37 Buildings · 62 Trades*
