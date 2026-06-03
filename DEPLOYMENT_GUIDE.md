# RankForge — Complete Deployment Guide (Beginner Edition)

This guide takes you from zero to a live website with its own URL. No prior
deployment experience needed. Read it top to bottom; don't skip steps.

There are two routes. **Route A (recommended)** uses GitHub + Vercel and gives
you automatic redeploys whenever you change anything. **Route B** is a
drag-and-drop method with no accounts to link — fastest for a one-time launch.

Pick ONE route. Route A is what real products use.

────────────────────────────────────────────────────────
PART 0 — INSTALL THE TWO TOOLS YOU NEED (one time only)
────────────────────────────────────────────────────────

You need Node.js (runs the build) and a code editor (to view files).

1. Install Node.js
   - Go to https://nodejs.org
   - Download the "LTS" version (the big green button on the left)
   - Run the installer, click Next/Continue until done
   - To confirm it worked: open your Terminal (Mac) or Command Prompt
     (Windows — search "cmd" in the Start menu) and type:
         node -v
     You should see a version number like v20.x.x. If you do, you're set.

2. Install VS Code (the editor) — optional but helpful
   - https://code.visualstudio.com — download, install, done.

────────────────────────────────────────────────────────
PART 1 — GET THE PROJECT ONTO YOUR COMPUTER
────────────────────────────────────────────────────────

1. Unzip the rankforge.zip file I gave you. You'll get a folder called
   "rankforge" containing: index.html, package.json, src/, public/, etc.

2. Put that folder somewhere easy, like your Desktop.

3. Open a terminal IN that folder:
   - Windows: open the rankforge folder, click the address bar, type "cmd",
     press Enter.
   - Mac: right-click the folder > "New Terminal at Folder" (or open Terminal
     and type "cd " then drag the folder onto the window, press Enter).

4. Install the project's building blocks. In that terminal, type:
       npm install
   Wait 1-2 minutes. It downloads everything the project needs into a
   "node_modules" folder. (You'll never edit that folder.)

5. Test it locally before going live:
       npm run dev
   It prints a line like "Local: http://localhost:5173/".
   Open that address in your browser. You should see RankForge running.
   Type a website like apple.com and click "Analyze & Fix" to confirm
   everything works. Press Ctrl+C in the terminal to stop it.

────────────────────────────────────────────────────────
PART 2 — BUILD THE PRODUCTION VERSION
────────────────────────────────────────────────────────

The dev version above is for testing. For the real site, build the optimized
version:
       npm run build

When it finishes you'll have a new folder called "dist". That folder IS your
website — just static files a browser can read. This is what gets uploaded.

════════════════════════════════════════════════════════
ROUTE A — GITHUB + VERCEL (recommended, auto-redeploys)
════════════════════════════════════════════════════════

WHY: Once set up, you change a file, push it, and your live site updates by
itself in ~30 seconds. This is how professional teams ship.

STEP A1 — Make a free GitHub account
   - Go to https://github.com and sign up.

STEP A2 — Install Git (the tool that uploads code to GitHub)
   - https://git-scm.com/downloads — install with all defaults.
   - Confirm: in a terminal type "git --version" — you should see a number.

STEP A3 — Create an empty repository on GitHub
   - On github.com, click the "+" top-right > "New repository".
   - Name it "rankforge". Leave everything else default. Click
     "Create repository".
   - Keep that page open — it shows commands you'll use next.

STEP A4 — Upload your project to GitHub
   In your terminal (inside the rankforge folder), run these ONE AT A TIME.
   Replace YOUR-USERNAME with your GitHub username:

       git init
       git add .
       git commit -m "Initial RankForge launch"
       git branch -M main
       git remote add origin https://github.com/YOUR-USERNAME/rankforge.git
       git push -u origin main

   The first push may ask you to log in to GitHub — follow the prompts.
   Refresh your GitHub repo page; you should see your files there.

   NOTE: node_modules and dist won't upload — that's correct. The .gitignore
   file excludes them on purpose. Vercel rebuilds them for you.

STEP A5 — Deploy with Vercel
   - Go to https://vercel.com and click "Sign Up".
   - Choose "Continue with GitHub" (easiest — links the two accounts).
   - Click "Add New..." > "Project".
   - Find "rankforge" in the list and click "Import".
   - Vercel auto-detects it's a Vite app. The settings will already say:
         Framework Preset: Vite
         Build Command: npm run build
         Output Directory: dist
     Leave them as-is.
   - Click "Deploy". Wait ~1 minute.
   - You'll get a live URL like https://rankforge-xxxx.vercel.app —
     that's your site, live on the internet. Click it to see it.

STEP A6 — Future updates (this is the magic)
   Whenever you change anything, just run in your terminal:
       git add .
       git commit -m "describe what you changed"
       git push
   Vercel sees the push and redeploys automatically. Done.

════════════════════════════════════════════════════════
ROUTE B — DRAG & DROP (fastest, no GitHub)
════════════════════════════════════════════════════════

WHY: Zero accounts to link, no Git. Good for a quick launch. Downside: every
update means manually re-uploading.

STEP B1 — Build the site (if you haven't):
       npm run build
   This creates the "dist" folder.

STEP B2 — Go to https://app.netlify.com/drop
   (Create a free Netlify account if asked.)

STEP B3 — Drag your "dist" FOLDER onto that page.
   Netlify uploads it and instantly gives you a live URL like
   https://something-random.netlify.app

STEP B4 — To update later: rebuild (npm run build) and drag the new "dist"
   folder onto the same site's "Deploys" page.

════════════════════════════════════════════════════════
PART 3 — PUT IT ON YOUR OWN DOMAIN
════════════════════════════════════════════════════════

You own kofiboateng.com. You can use a subdomain like
rankforge.kofiboateng.com, or buy a fresh domain (e.g. rankforge.app) at
Namecheap/Porkbun/Google Domains for ~$10-15/year.

USING A SUBDOMAIN OF kofiboateng.com (free):

On Vercel:
   1. Open your project > "Settings" > "Domains".
   2. Type: rankforge.kofiboateng.com and click "Add".
   3. Vercel shows you a CNAME record to create. It looks like:
          Type: CNAME   Name: rankforge   Value: cname.vercel-dns.com
   4. Log in to wherever kofiboateng.com is registered (your domain registrar).
   5. Find "DNS settings" / "DNS records" for kofiboateng.com.
   6. Add a new record matching exactly what Vercel showed:
          Type = CNAME, Host/Name = rankforge, Value = cname.vercel-dns.com
   7. Save. Wait 5-60 minutes (DNS takes time to spread). Vercel auto-issues
      a free SSL certificate so it becomes https:// automatically.

On Netlify: same idea — "Domain settings" > "Add custom domain" > follow the
DNS record it gives you.

That's it — your tool is live at your own branded address.

════════════════════════════════════════════════════════
PART 4 (OPTIONAL, LATER) — TURN ON LIVE CLAUDE AI
════════════════════════════════════════════════════════

Right now the Fix Engine works 100% on its own using its built-in library —
no API needed. If you later want the *live Claude AI* enhancement layer, you
must add a tiny backend so your secret API key is never exposed in the browser.

The short version:
   1. Get an API key from https://console.anthropic.com
   2. On Vercel, create a Serverless Function (a file in an "/api" folder)
      that receives the prompt, calls Anthropic with your key (stored as a
      Vercel "Environment Variable", never in your code), and returns the text.
   3. Point the app's fetch() calls at "/api/generate" instead of calling
      Anthropic directly.

This is a phase-two upgrade. The app is fully functional and sellable without
it. When you're ready, tell me and I'll generate the exact backend file and the
one-line change to the app for you.

════════════════════════════════════════════════════════
QUICK TROUBLESHOOTING
════════════════════════════════════════════════════════

- "npm: command not found" → Node.js isn't installed. Redo Part 0, step 1,
  and fully close/reopen your terminal afterward.
- "npm run dev" shows errors → make sure you ran "npm install" first, in the
  correct folder (you should see package.json when you type "dir" / "ls").
- Vercel build fails → confirm Build Command is "npm run build" and Output
  Directory is "dist".
- Domain not working yet → DNS can take up to an hour. Wait, then refresh.
- Blank white page after deploy → make sure you deployed the "dist" folder
  (Route B) or let Vercel build it (Route A), not the raw source folder.

RECOMMENDED PATH FOR YOU: Route A (GitHub + Vercel) → then Part 3 with
rankforge.kofiboateng.com. It's the most professional and the easiest to
maintain long-term.
