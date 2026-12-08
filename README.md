# ⚽🏀 Sports Memes Hub

Football and basketball memes, GIFs and clips — live at **https://krom00xdev.github.io/sportsmem/**

- `index.html` — the whole website (plain HTML/CSS/JS, served by GitHub Pages)
- `fetch_memes.js` — collects new memes every 6 hours (GitHub Actions → `.github/workflows/fetch-memes.yml`)
- `supabase/setup.sql` — database security, upvotes and cleanup (run once)

## One-time setup

### 1. Run the database script
Supabase dashboard → **SQL Editor** → New query → paste everything from `supabase/setup.sql` → **Run**.
The last result lists the policies on `posts`; only `Public can read posts` should be there.

### 2. Get at least one API key (free)
| Source | Where | GitHub secret name(s) |
|---|---|---|
| GIPHY  | https://developers.giphy.com → Create an App → API | `GIPHY_API_KEY` |
| Tenor  | Google Cloud console → enable **Tenor API** → Credentials → API key | `TENOR_API_KEY` |
| Reddit | https://www.reddit.com/prefs/apps → *create another app* → type **script** (redirect URI: `http://localhost`) | `REDDIT_CLIENT_ID` (under the app name), `REDDIT_CLIENT_SECRET` |

Reddit gives the best real memes. Read Reddit's API terms before going commercial.

### 3. Add the keys to GitHub
Repo → **Settings → Secrets and variables → Actions → New repository secret**.
`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` should already be there.

### 4. Run it once by hand
Repo → **Actions → Scheduled Sports Meme Fetcher → Run workflow**.
A green ✅ means memes were saved. A red ❌ means something failed — open the run to see which source and why.

## Run the fetcher on your computer
```bash
npm install
# create a .env file (never commit it) with SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and your API keys
node fetch_memes.js
```

## Adding a league or subreddit
Edit `GIF_SEARCHES` or `SUBREDDITS` at the top of `fetch_memes.js`. Each entry sets its own sport, league and country,
so the filters on the site stay correct. Country codes used by the site: `GR`, `GB`, `ES`, `US`, `EU`.

## Content & removals
Every post links to its original. Removal requests come in through GitHub Issues (link in the site footer).
GIPHY requires the "Powered by GIPHY" label, which is in the footer.
