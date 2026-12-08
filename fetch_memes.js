// Sports meme fetcher — runs every 6 hours from .github/workflows/fetch-memes.yml
//
// Sources (each one is skipped, with a log line, if its keys are not set):
//   - GIPHY   -> needs GIPHY_API_KEY             (https://developers.giphy.com)
//   - Tenor   -> needs TENOR_API_KEY             (Google Cloud console, "Tenor API")
//   - Reddit  -> needs REDDIT_CLIENT_ID + REDDIT_CLIENT_SECRET (https://www.reddit.com/prefs/apps, type "script")
//
// Always needed: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
// The script exits with an error code when something goes wrong, so a failed
// run shows up as a red ❌ in the GitHub Actions tab instead of failing silently.

import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

const {
  SUPABASE_URL,
  SUPABASE_SERVICE_ROLE_KEY,
  GIPHY_API_KEY,
  TENOR_API_KEY,
  REDDIT_CLIENT_ID,
  REDDIT_CLIENT_SECRET,
} = process.env;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('❌ Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);
const USER_AGENT = 'sportsmem-fetcher/1.0 (by github.com/krom00xdev/sportsmem)';

// ---------------------------------------------------------------------------
// What to search for. Every search knows its own sport / league / country,
// so the filters on the site are always correct (no random guessing).
// ---------------------------------------------------------------------------
const GIF_SEARCHES = [
  { q: 'premier league funny',    sport: 'soccer',     competition: 'Premier League',   country_code: 'GB' },
  { q: 'la liga funny',           sport: 'soccer',     competition: 'La Liga',          country_code: 'ES' },
  { q: 'champions league funny',  sport: 'soccer',     competition: 'Champions League', country_code: 'EU' },
  { q: 'football fail',           sport: 'soccer',     competition: 'Global',           country_code: 'EU' },
  { q: 'olympiacos',              sport: 'soccer',     competition: 'Super League',     country_code: 'GR' },
  { q: 'panathinaikos',           sport: 'soccer',     competition: 'Super League',     country_code: 'GR' },
  { q: 'nba funny',               sport: 'basketball', competition: 'NBA',              country_code: 'US' },
  { q: 'basketball fail',         sport: 'basketball', competition: 'Global',           country_code: 'US' },
  { q: 'euroleague',              sport: 'basketball', competition: 'EuroLeague',       country_code: 'EU' },
];

const SUBREDDITS = [
  { sub: 'soccercirclejerk', sport: 'soccer',     competition: 'Global', country_code: 'EU' },
  { sub: 'footballmemes',    sport: 'soccer',     competition: 'Global', country_code: 'EU' },
  { sub: 'nbacirclejerk',    sport: 'basketball', competition: 'NBA',    country_code: 'US' },
  { sub: 'nbamemes',         sport: 'basketball', competition: 'NBA',    country_code: 'US' },
];

const PER_SEARCH = 8;

// ---------------------------------------------------------------------------
const stats = { fetched: 0, saved: 0, skipped: 0, errors: 0 };
let hasSourceUrlColumn = true; // turned off automatically if supabase/setup.sql hasn't been run yet

function cleanTitle(raw, fallback) {
  const t = String(raw || '').replace(/\s+/g, ' ').trim();
  if (!t || /^untitled/i.test(t)) return fallback;
  return t.length > 140 ? t.slice(0, 137) + '…' : t;
}

async function getJson(url, options = {}) {
  const res = await fetch(url, { ...options, headers: { 'User-Agent': USER_AGENT, ...(options.headers || {}) } });
  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`HTTP ${res.status} from ${new URL(url).host}: ${body.slice(0, 200)}`);
  }
  return res.json();
}

async function savePost(post) {
  stats.fetched++;
  let row = { upvotes: 0, created_at: new Date().toISOString(), ...post };
  if (!hasSourceUrlColumn) delete row.source_url;

  let { error } = await supabase
    .from('posts')
    .upsert(row, { onConflict: 'media_url', ignoreDuplicates: true });

  // Older table without the source_url column -> retry without it (and stop sending it)
  if (error && /source_url/.test(error.message)) {
    hasSourceUrlColumn = false;
    console.warn('⚠️  posts.source_url column missing — run supabase/setup.sql to enable "view original" links.');
    delete row.source_url;
    ({ error } = await supabase.from('posts').upsert(row, { onConflict: 'media_url', ignoreDuplicates: true }));
  }

  if (error) {
    stats.errors++;
    console.error(`  ❌ DB error for "${row.title}": ${error.message}`);
  } else {
    stats.saved++;
  }
}

// ---------------------------------------------------------------------------
// GIPHY
// ---------------------------------------------------------------------------
async function fetchGiphy() {
  if (!GIPHY_API_KEY) return console.log('⏭️  GIPHY skipped (no GIPHY_API_KEY secret)');
  console.log('🔎 GIPHY…');
  for (const s of GIF_SEARCHES) {
    try {
      const url = `https://api.giphy.com/v1/gifs/search?api_key=${encodeURIComponent(GIPHY_API_KEY)}` +
        `&q=${encodeURIComponent(s.q)}&limit=${PER_SEARCH}&rating=pg-13&lang=en`;
      const data = await getJson(url);
      for (const gif of data.data || []) {
        const media_url = gif.images?.original?.url || gif.images?.downsized?.url;
        if (!media_url) { stats.skipped++; continue; }
        await savePost({
          title: cleanTitle(gif.title, `${s.competition} GIF`),
          media_url,
          type: 'gif',
          sport: s.sport,
          competition: s.competition,
          country_code: s.country_code,
          source: 'GIPHY',
          source_url: gif.url || null,
        });
      }
    } catch (err) {
      stats.errors++;
      console.error(`  ❌ GIPHY "${s.q}": ${err.message}`);
    }
  }
}

// ---------------------------------------------------------------------------
// Tenor (v2)
// ---------------------------------------------------------------------------
async function fetchTenor() {
  if (!TENOR_API_KEY) return console.log('⏭️  Tenor skipped (no TENOR_API_KEY secret)');
  console.log('🔎 Tenor…');
  for (const s of GIF_SEARCHES) {
    try {
      const url = `https://tenor.googleapis.com/v2/search?key=${encodeURIComponent(TENOR_API_KEY)}` +
        `&client_key=sportsmem&q=${encodeURIComponent(s.q)}&limit=${PER_SEARCH}` +
        `&contentfilter=medium&media_filter=gif,mp4`;
      const data = await getJson(url);
      for (const item of data.results || []) {
        const gif = item.media_formats?.gif?.url;
        const mp4 = item.media_formats?.mp4?.url;
        const media_url = gif || mp4;
        if (!media_url) { stats.skipped++; continue; }
        await savePost({
          title: cleanTitle(item.content_description, `${s.competition} GIF`),
          media_url,
          type: gif ? 'gif' : 'video',
          sport: s.sport,
          competition: s.competition,
          country_code: s.country_code,
          source: 'Tenor',
          source_url: item.itemurl || null,
        });
      }
    } catch (err) {
      stats.errors++;
      console.error(`  ❌ Tenor "${s.q}": ${err.message}`);
    }
  }
}

// ---------------------------------------------------------------------------
// Reddit (app-only OAuth — the anonymous JSON endpoints block GitHub's servers)
// ---------------------------------------------------------------------------
async function redditToken() {
  const auth = Buffer.from(`${REDDIT_CLIENT_ID}:${REDDIT_CLIENT_SECRET}`).toString('base64');
  const data = await getJson('https://www.reddit.com/api/v1/access_token', {
    method: 'POST',
    headers: { Authorization: `Basic ${auth}`, 'Content-Type': 'application/x-www-form-urlencoded' },
    body: 'grant_type=client_credentials',
  });
  if (!data.access_token) throw new Error('Reddit did not return an access token');
  return data.access_token;
}

function redditMedia(p) {
  if (p.is_video && p.media?.reddit_video?.fallback_url) {
    return { media_url: p.media.reddit_video.fallback_url.split('?')[0], type: 'video' };
  }
  const url = p.url_overridden_by_dest || p.url || '';
  if (/\.(jpe?g|png|webp)$/i.test(url)) return { media_url: url, type: 'image' };
  if (/\.gif$/i.test(url)) return { media_url: url, type: 'gif' };
  if (/\.gifv$/i.test(url)) return { media_url: url.replace(/\.gifv$/i, '.mp4'), type: 'video' };
  return null; // links, galleries, text posts -> skip
}

async function fetchReddit() {
  if (!REDDIT_CLIENT_ID || !REDDIT_CLIENT_SECRET) {
    return console.log('⏭️  Reddit skipped (no REDDIT_CLIENT_ID / REDDIT_CLIENT_SECRET secrets)');
  }
  console.log('🔎 Reddit…');
  let token;
  try {
    token = await redditToken();
  } catch (err) {
    stats.errors++;
    return console.error(`  ❌ Reddit login: ${err.message}`);
  }

  for (const s of SUBREDDITS) {
    try {
      const data = await getJson(`https://oauth.reddit.com/r/${s.sub}/top?t=day&limit=25&raw_json=1`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      let added = 0;
      for (const { data: p } of data.data?.children || []) {
        if (added >= PER_SEARCH) break;
        if (p.over_18 || p.stickied || p.score < 50) { stats.skipped++; continue; }
        const media = redditMedia(p);
        if (!media) { stats.skipped++; continue; }
        await savePost({
          title: cleanTitle(p.title, 'Sports meme'),
          ...media,
          sport: s.sport,
          competition: s.competition,
          country_code: s.country_code,
          source: `r/${s.sub}`,
          source_url: `https://www.reddit.com${p.permalink}`,
        });
        added++;
      }
    } catch (err) {
      stats.errors++;
      console.error(`  ❌ Reddit r/${s.sub}: ${err.message}`);
    }
  }
}

// ---------------------------------------------------------------------------
async function main() {
  console.log('🏟️  Sports meme fetcher starting…');
  await fetchGiphy();
  await fetchTenor();
  await fetchReddit();

  console.log(`\n📊 Done — fetched ${stats.fetched}, saved/kept ${stats.saved}, skipped ${stats.skipped}, errors ${stats.errors}`);

  if (!GIPHY_API_KEY && !TENOR_API_KEY && !REDDIT_CLIENT_ID) {
    console.error('❌ No meme sources are configured. Add at least one API key as a GitHub secret (see README).');
    process.exit(1);
  }
  if (stats.errors > 0) process.exit(1);
}

main().catch((err) => {
  console.error('❌ Unexpected error:', err);
  process.exit(1);
});
