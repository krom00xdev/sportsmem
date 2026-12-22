import { createClient } from '@supabase/supabase-js';
import { SEARCHES, leagueOf } from './leagues.js';

const { SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, GIPHY_API_KEY } = process.env;

if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
  console.error('Missing Supabase credentials!');
  process.exit(1);
}
if (!GIPHY_API_KEY) {
  console.log('::warning::No GIPHY_API_KEY secret, so nothing was fetched. Get a key at developers.giphy.com and add it under Settings > Secrets and variables > Actions.');
  process.exit(0);
}

const supabase = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY);

const PER_LEAGUE = 1; // new GIFs per league in each run
let saved = 0;
let failed = 0;

// Posts from the first version were all marked "Global". Give them their league,
// or none, in which case the site shows the sport instead.
async function relabelOldPosts() {
  const { data, error } = await supabase.from('posts').select('id, title, sport').eq('source', 'Giphy').eq('competition', 'Global');
  if (error) throw new Error(error.message);
  for (const post of data) {
    const { error: updateError } = await supabase.from('posts').update({ competition: leagueOf(post.title, post.sport) }).eq('id', post.id);
    if (updateError) throw new Error(updateError.message);
  }
  if (data.length) console.log(`Relabelled ${data.length} old posts`);
}

async function fetchLeague({ sport, league, q }) {
  const params = new URLSearchParams({ api_key: GIPHY_API_KEY, q, limit: '50', rating: 'g' });
  const res = await fetch(`https://api.giphy.com/v1/gifs/search?${params}`);
  if (!res.ok) throw new Error(`Giphy answered ${res.status}`);
  const { data } = await res.json();

  // Keep only GIFs whose own title confirms the league.
  const matches = data
    .map(gif => ({ title: gif.title, media_url: gif.images?.original?.url }))
    .filter(p => p.media_url && leagueOf(p.title, sport) === league);

  let added = 0;
  for (const p of matches) {
    if (added === PER_LEAGUE) break;
    // Giphy links are long, so check one at a time; an existing GIF returns no row.
    const { data: rows, error } = await supabase
      .from('posts')
      .upsert({ ...p, type: 'gif', sport, competition: league, upvotes: 0, source: 'Giphy', created_at: new Date().toISOString() }, { onConflict: 'media_url', ignoreDuplicates: true })
      .select('id');
    if (error) throw new Error(error.message);
    added += rows.length;
  }
  console.log(`${sport} / ${league}: ${added} new, ${matches.length} matching`);
  saved += added;
}

const attempt = async (name, job) => {
  try { await job(); } catch (err) { failed++; console.error(`${name}: ${err.message}`); }
};

await attempt('Relabel', relabelOldPosts);
for (const search of SEARCHES) await attempt(`${search.sport} / ${search.league}`, () => fetchLeague(search));

console.log(`Done. New posts: ${saved}`);
if (failed) process.exit(1); // show the run as failed in GitHub instead of hiding the problem
