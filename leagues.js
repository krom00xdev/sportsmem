// Works out the league from a GIF's own title. Names match the filters on the site.
// Giphy doesn't say which league a GIF is from, so if the title doesn't tell, the answer is null.

// Competitions are checked before clubs: "Arsenal Champions League" is Champions League.
const COMPETITIONS = {
  football: [
    ['Champions League', /\b(champions league|ucl)\b/],
    ['Europa League', /\b(europa league|uel)\b/],
    ['Conference League', /\bconference league\b/],
    ['National Teams', /\b(world cup|nations league|copa america|euro ?(20)?(16|20|24|28)|national team|usmnt|fifa)\b/],
    ['Premier League', /\b(premier league|epl)\b/],
    ['La Liga', /\b(la ?liga)\b/],
    ['Serie A', /\bserie a\b/],
    ['Bundesliga', /\bbundesliga\b/],
    ['Ligue 1', /\bligue 1\b/],
    ['Eredivisie', /\beredivisie\b/],
    ['Primeira Liga', /\b(primeira liga|liga portugal)\b/],
    ['Belgian Pro League', /\b(jupiler|belgian pro league)\b/],
    ['Greek Super League', /\b(greek super league|super league greece)\b/]
  ],
  basketball: [
    ['EuroLeague', /\beuro ?league\b/],
    ['National Teams', /\b(fiba|eurobasket|team usa|olympics?)\b/],
    ['NBA', /\bnba\b/]
  ]
};
const CLUBS = {
  football: [
    ['Premier League', /\b(arsenal|aston villa|brentford|brighton|chelsea|crystal palace|everton|fulham|liverpool fc|lfc|manchester (united|city)|man (utd|united|city)|newcastle united|nottingham forest|tottenham|spurs|west ham)\b/],
    ['La Liga', /\b(real madrid|fc barcelona|barca|atletico (de )?madrid|sevilla fc|real betis|real sociedad|athletic club|villarreal|valencia cf)\b/],
    ['Serie A', /\b(juventus|ac milan|inter milan|fc internazionale|as roma|ssc napoli|atalanta|fiorentina|ss lazio)\b/],
    ['Bundesliga', /\b(bayern|borussia|bvb|bayer 04|leverkusen|rb leipzig|eintracht frankfurt|vfb stuttgart|werder bremen)\b/],
    ['Ligue 1', /\b(psg|paris saint[- ]germain|olympique (de )?marseille|olympique lyonnais|as monaco|losc|ogc nice)\b/],
    ['Eredivisie', /\b(ajax|psv|feyenoord|az alkmaar|fc utrecht|fc twente)\b/],
    ['Primeira Liga', /\b(benfica|fc porto|sporting cp|sc braga)\b/],
    ['Belgian Pro League', /\b(anderlecht|club brugge|krc genk|kaa gent|standard de liege|royal antwerp)\b/],
    ['Greek Super League', /\b(olympiacos|olympiakos|panathinaikos|aek (athens|fc)|paok|aris thessaloniki)\b/]
  ],
  basketball: [
    ['NBA', /\b(hawks|celtics|brooklyn nets|charlotte hornets|chicago bulls|cavaliers|cavs|mavericks|mavs|denver nuggets|detroit pistons|golden state|warriors|houston rockets|pacers|clippers|lakers|grizzlies|miami heat|milwaukee bucks|timberwolves|pelicans|knicks|oklahoma city thunder|okc thunder|orlando magic|76ers|sixers|phoenix suns|trail blazers|sacramento kings|spurs|raptors|utah jazz|washington wizards)\b/],
    ['EuroLeague', /\b(olympiacos|olympiakos|panathinaikos|fenerbahce|anadolu efes|real madrid|barca|zalgiris|maccabi|crvena zvezda|partizan|virtus|baskonia|ea7)\b/]
  ]
};
// Same words, different sport or league.
const OTHER = {
  football: /\b(basketball|nba|nfl|american football|super bowl|touchdown|quarterback|university|college|cricket|ipl|darts|rugby|handball|volleyball|ice hockey|women'?s basketball)\b/,
  basketball: /\b(soccer|football|futbol|wnba|ncaa|college|university|cricket|rugby|handball|volleyball|baseball)\b/
};

export function leagueOf(title, sport) {
  const text = String(title || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  if (!COMPETITIONS[sport] || OTHER[sport].test(text)) return null;
  const hit = [...COMPETITIONS[sport], ...CLUBS[sport]].find(([, words]) => words.test(text));
  return hit ? hit[0] : null;
}

// What to ask Giphy for, one search per league.
export const SEARCHES = [
  ...['Champions League', 'Europa League', 'Conference League', 'Premier League', 'La Liga', 'Serie A', 'Bundesliga', 'Ligue 1', 'Eredivisie', 'Primeira Liga', 'Belgian Pro League', 'Greek Super League']
    .map(league => ({ sport: 'football', league, q: `${league} soccer` })),
  { sport: 'football', league: 'National Teams', q: 'world cup soccer' },
  { sport: 'basketball', league: 'NBA', q: 'nba funny' },
  { sport: 'basketball', league: 'EuroLeague', q: 'euroleague basketball' },
  { sport: 'basketball', league: 'National Teams', q: 'fiba basketball' }
];
