// Shows public TikTok, Instagram and Facebook videos in each platform's own player.
// The player address is always built here from the video's ID, never taken from the database.
(function () {
  const PLATFORMS = {
    TikTok: { hosts: /^(www\.|m\.)?tiktok\.com$/, bg: 'linear-gradient(150deg,#0f3b40,#10131c 45%,#4a1230)' },
    Instagram: { hosts: /^(www\.|m\.)?instagram\.com$/, bg: 'linear-gradient(150deg,#4b2a83,#9b2c5e 55%,#b5622a)' },
    Facebook: { hosts: /^(www\.|m\.|web\.|[a-z]{2}-[a-z]{2}\.)?facebook\.com$/, bg: 'linear-gradient(150deg,#123a7a,#0f1c3a)' }
  };
  const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Returns { platform, url, player } for a supported video link, otherwise null.
  function embedOf(link) {
    let u;
    try { u = new URL(String(link).trim()); } catch (e) { return null; }
    if (u.protocol !== 'https:') return null;
    const host = u.hostname.toLowerCase(), path = u.pathname;
    let m;
    if (PLATFORMS.TikTok.hosts.test(host) && (m = path.match(/^\/(@[\w.-]+)\/video\/(\d{8,25})\/?$/))) {
      return { platform: 'TikTok', url: `https://www.tiktok.com/${m[1]}/video/${m[2]}`, player: `https://www.tiktok.com/player/v1/${m[2]}?rel=0&description=1` };
    }
    if (PLATFORMS.Instagram.hosts.test(host) && (m = path.match(/^\/(?:[\w.]+\/)?(reels?|p|tv)\/([\w-]{5,40})\/?$/))) {
      const url = `https://www.instagram.com/${m[1] === 'reels' ? 'reel' : m[1]}/${m[2]}/`;
      return { platform: 'Instagram', url, player: url + 'embed/' };
    }
    if (PLATFORMS.Facebook.hosts.test(host)) {
      let url = null;
      const v = u.searchParams.get('v');
      if (/^\/(watch\/?|video\.php)$/.test(path) && /^\d{5,25}$/.test(v || '')) url = `https://www.facebook.com/watch/?v=${v}`;
      else if ((m = path.match(/^\/reel\/(\d{5,25})\/?$/))) url = `https://www.facebook.com/reel/${m[1]}/`;
      else if ((m = path.match(/^\/([\w.-]+)\/videos\/(?:[^/]+\/)?(\d{5,25})\/?$/))) url = `https://www.facebook.com/${m[1]}/videos/${m[2]}/`;
      if (url) return { platform: 'Facebook', url, player: `https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false` };
    }
    return null;
  }

  // Shortened "share" links hide the video ID, so they have to be opened once in a browser.
  function isShortLink(link) {
    try {
      const u = new URL(String(link).trim()), h = u.hostname.toLowerCase();
      return /^(vm|vt)\.tiktok\.com$/.test(h) || h === 'fb.watch' || (/tiktok\.com$/.test(h) && /^\/t\//.test(u.pathname)) || (/(instagram|facebook)\.com$/.test(h) && /^\/share\//.test(u.pathname));
    } catch (e) { return false; }
  }

  // Card picture. Nothing loads from the platform until the visitor taps it.
  const embedCard = e => `<div style="width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:12px;color:#fff;background:${PLATFORMS[e.platform].bg}">
      <svg width="58" height="58" viewBox="0 0 58 58" aria-hidden="true"><circle cx="29" cy="29" r="27" fill="rgba(255,255,255,.16)" stroke="#fff" stroke-width="2"/><path d="M23 18l19 11-19 11z" fill="#fff"/></svg>
      <span style="font-weight:700;font-size:14px">Play ${e.platform} video</span></div>`;

  const embedPlayer = e => `<div style="display:flex;flex-direction:column;align-items:center;gap:10px;width:100%">
      <iframe src="${esc(e.player)}" title="${e.platform} video" style="width:min(100%,400px);height:min(68vh,700px);border:0;border-radius:12px;background:#000" allow="autoplay; encrypted-media; fullscreen; picture-in-picture; clipboard-write" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe>
      <a href="${esc(e.url)}" target="_blank" rel="noopener" style="color:#fff;text-decoration:underline;font-size:13px">Open on ${e.platform}</a></div>`;

  Object.assign(window, { embedOf, isShortLink, embedCard, embedPlayer });
})();
