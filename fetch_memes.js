import { createClient } from '@supabase/supabase-js';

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

// One search per sport, so every post gets the right label.
const SEARCHES = [
  { q: 'football soccer funny', sport: 'football' },
  { q: 'basketball funny', sport: 'basketball' }
];
let saved = 0;
let failed = 0;

for (const { q, sport } of SEARCHES) {
  try {
    const params = new URLSearchParams({ api_key: GIPHY_API_KEY, q, limit: '6', rating: 'g' });
    const res = await fetch(`https://api.giphy.com/v1/gifs/search?${params}`);
    if (!res.ok) throw new Error(`Giphy answered ${res.status}`);
    const { data } = await res.json();

    const posts = data
      .map(gif => ({ title: gif.title || 'Sports GIF', media_url: gif.images?.original?.url }))
      .filter(p => p.media_url)
      .map(p => ({ ...p, type: 'gif', sport, competition: 'Global', upvotes: 0, source: 'Giphy', created_at: new Date().toISOString() }));

    const { data: added, error } = await supabase
      .from('posts')
      .upsert(posts, { onConflict: 'media_url', ignoreDuplicates: true })
      .select('id');
    if (error) throw new Error(error.message);
    saved += added.length;
  } catch (err) {
    failed++;
    console.error(`${sport}: ${err.message}`);
  }
}

console.log(`Done. New posts: ${saved}`);
if (failed) process.exit(1); // show the run as failed in GitHub instead of hiding the problem
