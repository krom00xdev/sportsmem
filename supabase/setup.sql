-- =====================================================================
-- Sports Memes Hub — database setup
-- Run this ONCE in Supabase: Dashboard → SQL Editor → New query → paste → Run.
-- It is safe to run again (every step checks before changing anything).
-- =====================================================================

-- 1) Columns the new site and fetcher use ------------------------------
alter table public.posts add column if not exists source_url text;
alter table public.posts alter column upvotes set default 0;
update public.posts set upvotes = 0 where upvotes is null;
alter table public.posts alter column created_at set default now();

-- media_url must be unique so the fetcher never saves the same meme twice
create unique index if not exists posts_media_url_key on public.posts (media_url);

-- Faster sorting
create index if not exists posts_created_at_idx on public.posts (created_at desc);
create index if not exists posts_upvotes_idx   on public.posts (upvotes desc);

-- 2) Security: visitors may READ posts, nothing else -------------------
-- The publishable key in index.html is public by design. These lines make
-- sure that key can only read the feed — it cannot add, edit or delete posts.
alter table public.posts enable row level security;

drop policy if exists "Public can read posts" on public.posts;
create policy "Public can read posts"
  on public.posts for select
  to anon, authenticated
  using (true);

revoke insert, update, delete, truncate on public.posts from anon, authenticated;
grant select on public.posts to anon, authenticated;

-- (The fetcher uses the service_role key, which bypasses RLS, so it keeps working.)

-- 3) Upvotes: the only "write" visitors can do -------------------------
-- A tiny function that adds +1 to one post. Visitors can call it, but
-- they still cannot change anything else in the table.
create or replace function public.increment_upvote(post_id uuid)
returns integer
language sql
security definer
set search_path = public
as $$
  update public.posts
     set upvotes = coalesce(upvotes, 0) + 1
   where id = post_id
  returning upvotes;
$$;

revoke all on function public.increment_upvote(uuid) from public;
grant execute on function public.increment_upvote(uuid) to anon, authenticated;

-- 4) Remove the old placeholder posts ----------------------------------
-- Stock photos, Google sample videos and hand-typed seed rows with fake
-- upvote numbers. Real memes from the fetcher replace them.
delete from public.posts
 where media_url like '%images.unsplash.com%'
    or media_url like '%gtv-videos-bucket%'
    or source in ('Manual Seed', 'Manual Feed', 'TikTok', 'TikTok/Video Feed',
                  'Instagram', 'Instagram Reels', 'Facebook');

-- Reset the made-up vote counts on anything left over
update public.posts set upvotes = 0 where source = 'Giphy';

-- 5) Check: list every policy on posts. You should see ONLY
--    "Public can read posts". Drop any other one that allows insert/update/delete.
select policyname, cmd, roles from pg_policies where tablename = 'posts';
