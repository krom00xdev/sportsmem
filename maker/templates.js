// Original artwork drawn in code: no photos, no real players, no club badges.
(function () {
  const K = '#14231B', L = `stroke="${K}" stroke-width="10" stroke-linejoin="round" stroke-linecap="round"`;
  const line = `fill="none" ${L}`;
  const svg = s => `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1080" viewBox="0 0 1080 1080">${s.replace(/(<[^>]*?) stroke-width="10"([^>]*? stroke-width=)/g, '$1$2')}</svg>`; // a later stroke-width overrides the default
  const bg = c => `<rect width="1080" height="1080" fill="${c}"/>`;
  const ball = (x, y, r) => `<g transform="translate(${x} ${y}) scale(${r / 60})"><circle r="60" fill="#fff" ${L}/><path d="M0-24 23-7 14 20-14 20-23-7Z" fill="${K}"/><path d="M0-24V-56M23-7 53-18M14 20 33 48M-14 20-33 48M-23-7-53-18" ${line} stroke-width="7"/></g>`;
  const hoopBall = (x, y, r) => `<g transform="translate(${x} ${y}) scale(${r / 60}) rotate(-20)"><circle r="60" fill="#F08A2C" ${L}/><path d="M-60 0H60M0-60V60M-42-42Q-8 0-42 42M42-42Q8 0 42 42" ${line} stroke-width="7"/></g>`;
  // Face centred on 0,0 with radius about 80
  const mouths = {
    flat: `<path d="M-26 38H26" ${line}/>`,
    sad: `<path d="M-28 46Q0 20 28 46" ${line}/>`,
    shout: `<ellipse cy="40" rx="24" ry="20" fill="#7A1420" ${L}/>`,
    grit: `<rect x="-32" y="26" width="64" height="26" rx="8" fill="#fff" ${L}/><path d="M-10 26V52M12 26V52" ${line} stroke-width="6"/>`
  };
  const face = (x, y, s, skin, hair, mouth, brow = 0, look = 0) => `<g transform="translate(${x} ${y}) scale(${s})">
    <circle cx="-80" cy="6" r="18" fill="${skin}" ${L}/><circle cx="80" cy="6" r="18" fill="${skin}" ${L}/>
    <rect x="-78" y="-88" width="156" height="176" rx="74" fill="${skin}" ${L}/>
    <path d="M-80-14Q-92-104 0-108 92-104 80-14 62-54 20-58-40-54-80-14Z" fill="${hair}" ${L}/>
    <circle cx="${-30 + look}" cy="-2" r="9" fill="${K}"/><circle cx="${30 + look}" cy="-2" r="9" fill="${K}"/>
    <path d="M-48 ${-28 - brow}-16 ${-28 + brow}M48 ${-28 - brow} 16 ${-28 + brow}" ${line}/>${mouths[mouth]}</g>`;
  const limb = (d, c, w = 58) => `<path d="${d}" fill="none" stroke="${K}" stroke-width="${w + 20}" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const crowd = (y, h, a, b) => { let s = `<rect y="${y}" width="1080" height="${h}" fill="${a}"/>`; for (let r = 0; r * 62 < h; r++) for (let i = 0; i < 16; i++) s += `<circle cx="${i * 72 + (r % 2) * 36}" cy="${y + 40 + r * 62}" r="24" fill="${b}"/>`; return s; };
  const S1 = '#E8B48C', S2 = '#8A5637', S3 = '#F3CBA6';

  const wallMan = (x, c, skin, hair, m) => `<path d="M${x - 95} 1090V640Q${x - 95} 570 ${x} 570 ${x + 95} 570 ${x + 95} 640V1090Z" fill="${c}" ${L}/>${face(x, 490, .95, skin, hair, m, -8)}${limb(`M${x - 74} 660L${x - 60} 900 ${x} 940`, skin, 34)}${limb(`M${x + 74} 660L${x + 60} 900 ${x} 940`, skin, 34)}`;

  window.TEMPLATES = [
    { id: 'sub', name: ['Substitution', 'Αλλαγή'], art: bg('#BFE3F2') + `<rect y="880" width="1080" height="200" fill="#3FA35B"/>
      <path d="M340 1090V930Q340 850 540 850 740 850 740 930V1090Z" fill="#26352D" ${L}/>` + limb('M390 930L250 780', '#26352D') + limb('M690 930L830 780', '#26352D') + face(540, 800, .95, S1, '#6B4A2B', 'flat') + `
      <rect x="90" y="70" width="900" height="640" rx="44" fill="#1B1F1D" ${L}/><rect x="130" y="110" width="820" height="270" rx="16" fill="#2B0D0C"/><rect x="130" y="400" width="820" height="270" rx="16" fill="#0B2614"/>
      <path d="M190 200V290M160 262 190 294 220 262" fill="none" stroke="#FF5A4A" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/><path d="M190 580V490M160 518 190 486 220 518" fill="none" stroke="#5BEB7B" stroke-width="16" stroke-linecap="round" stroke-linejoin="round"/>
      <circle cx="250" cy="726" r="38" fill="${S1}" ${L}/><circle cx="830" cy="726" r="38" fill="${S1}" ${L}/>`,
      slots: [{ x: 590, y: 245, w: 660, h: 230, size: 120, color: '#FF5A4A', style: 'plain', t: ['Going to the gym', 'Γυμναστήριο'] }, { x: 590, y: 535, w: 660, h: 230, size: 120, color: '#5BEB7B', style: 'plain', t: ['Watching the highlights again', 'Τα γκολ σε επανάληψη'] }] },

    { id: 'var', name: ['VAR check', 'Έλεγχος VAR'], art: crowd(0, 760, '#5B7FD1', '#7396E2') + `<rect y="740" width="1080" height="340" fill="#3FA35B"/>
      <path d="M330 1090V760Q330 660 540 660 750 660 750 760V1090Z" fill="#FFD21F" ${L}/><path d="M540 670V1080" ${line}/><path d="M480 662L540 730 600 662" fill="#fff" ${L}/><rect x="610" y="790" width="84" height="90" rx="8" fill="#26352D" ${L}/>` + face(540, 540, 1.35, S2, '#1E1512', 'grit', -10) +
      limb('M360 790L170 850 200 420', '#FFD21F') + limb('M720 790L910 850 880 420', '#FFD21F') + `<path d="M210 330H870V690H210Z" fill="none" stroke="#fff" stroke-width="14" stroke-dasharray="4 34" stroke-linecap="round"/><circle cx="205" cy="390" r="46" fill="${S2}" ${L}/><circle cx="875" cy="390" r="46" fill="${S2}" ${L}/><path d="M215 360L300 330M865 360L780 330" stroke="${K}" stroke-width="46" stroke-linecap="round"/><path d="M215 360L300 330M865 360L780 330" stroke="${S2}" stroke-width="26" stroke-linecap="round"/>`,
      slots: [{ x: 540, y: 150, w: 1000, h: 250, size: 130, t: ['When she says “I’m fine”', 'Όταν σου λέει «τίποτα δεν έχω»'] }, { x: 540, y: 970, w: 1000, h: 170, size: 120, t: ['We’re going to VAR', 'Πάμε VAR'] }] },

    { id: 'keeper', name: ['Wrong way', 'Λάθος γωνία'], art: crowd(0, 200, '#D95B4A', '#E87868') + `<rect y="190" width="1080" height="640" fill="#CFE6DA"/><g stroke="#fff" stroke-width="6">${Array.from({ length: 17 }, (_, i) => `<path d="M${60 + i * 60} 230V800"/>`).join('')}${Array.from({ length: 10 }, (_, i) => `<path d="M60 ${240 + i * 60}H1020"/>`).join('')}</g><rect y="800" width="1080" height="280" fill="#3FA35B"/><path d="M0 806H1080" stroke="#fff" stroke-width="14"/><path d="M60 810V220H1020V810" fill="none" stroke="${K}" stroke-width="44" stroke-linejoin="round"/><path d="M60 810V220H1020V810" fill="none" stroke="#fff" stroke-width="24" stroke-linejoin="round"/>
      ` + limb('M520 650L660 610 740 690', '#26352D', 54) + limb('M520 690L650 720 730 800', '#26352D', 54) + `<path d="M718 676l62 34-16 34-66-30zM706 790l64 30-14 36-68-28z" fill="#fff" ${L}/><path d="M300 540Q420 560 560 620L540 740Q400 720 280 660Z" fill="#F08A2C" ${L}/>` + limb('M310 570L190 470', '#F08A2C', 50) + limb('M300 640L150 600', '#F08A2C', 50) + `<circle cx="165" cy="450" r="42" fill="#fff" ${L}/><circle cx="120" cy="592" r="42" fill="#fff" ${L}/>` + `<g transform="rotate(-62 255 560)">${face(265, 560, .8, S3, '#C98B2B', 'shout', -8, 8)}</g>` + ball(880, 380, 74),
      slots: [{ x: 340, y: 860, w: 600, h: 160, size: 105, style: 'box', color: '#FFFFFF', t: ['My weekend plans', 'Τα σχέδιά μου'] }, { x: 830, y: 545, w: 360, h: 150, size: 105, style: 'box', color: '#FFFFFF', t: ['Monday', 'Δευτέρα'] }] },

    { id: 'red', name: ['Red card', 'Κόκκινη κάρτα'], art: bg('#FFD21F') + `<g fill="#F5BD00">${Array.from({ length: 12 }, (_, i) => `<path d="M560 420L${560 + 1500 * Math.cos(i * Math.PI / 6)} ${420 + 1500 * Math.sin(i * Math.PI / 6)} ${560 + 1500 * Math.cos(i * Math.PI / 6 + .26)} ${420 + 1500 * Math.sin(i * Math.PI / 6 + .26)}Z"/>`).join('')}</g>` + `<path d="M470 1100L500 850 650 850 690 1100Z" fill="#26352D" ${L}/><path d="M490 900L480 760Q470 690 560 690 660 690 660 760L664 900Z" fill="${S1}" ${L}/>
      <g transform="rotate(6 560 420)"><rect x="270" y="70" width="580" height="680" rx="34" fill="#E3261F" ${L}/></g><path d="M470 760Q440 640 480 620 520 610 530 680" fill="${S1}" ${L}/><rect x="545" y="655" width="66" height="130" rx="33" fill="${S1}" ${L}/><rect x="606" y="668" width="62" height="124" rx="31" fill="${S1}" ${L}/>`,
      slots: [{ x: 570, y: 350, w: 500, h: 480, size: 150, rot: 6, t: ['Said “it’s only a game”', 'Είπε «ένα παιχνίδι είναι»'] }] },

    { id: 'cabinet', name: ['Trophy cabinet', 'Τροπαιοθήκη'], art: bg('#8FB7C9') + `<rect y="940" width="1080" height="140" fill="#6B4A2B"/><rect x="180" y="270" width="720" height="720" rx="18" fill="#A5672F" ${L}/><rect x="226" y="316" width="628" height="628" fill="#5A3416" ${L}/><path d="M226 530H854M226 740H854" stroke="${K}" stroke-width="40"/><path d="M226 530H854M226 740H854" stroke="#C98748" stroke-width="22"/>
      <g fill="none" stroke="#E9EEF0" stroke-width="5"><path d="M854 320L690 324M854 320L714 420M854 320L790 490M854 320L850 505"/><path d="M760 322Q762 358 778 374 800 392 816 418 832 420 852 424"/><path d="M706 324Q712 384 744 398 770 436 802 456 826 458 850 472"/></g>
      <path d="M560 536V612" stroke="#E9EEF0" stroke-width="5"/><circle cx="560" cy="636" r="24" fill="${K}"/><path d="M540 626L506 606M538 640L502 644M542 652L512 674M580 626L614 606M582 640L618 644M578 652L608 674" ${line} stroke-width="7"/><circle cx="552" cy="634" r="5" fill="#fff"/><circle cx="568" cy="634" r="5" fill="#fff"/>
      <ellipse cx="380" cy="722" rx="52" ry="6" fill="#7B4A22"/><ellipse cx="400" cy="512" rx="60" ry="6" fill="#7B4A22"/>
      <path d="M500 850H580L570 906H510Z" fill="#fff" ${L}/><path d="M580 860Q612 862 604 882 598 896 574 890" ${line}/><path d="M540 366V630M226 944" stroke="none"/><path d="M270 360L350 316M270 420L430 330" stroke="#fff" stroke-opacity=".35" stroke-width="16" stroke-linecap="round"/>`,
      slots: [{ x: 540, y: 135, w: 1000, h: 220, size: 130, t: ['A tour of our trophies', 'Τα τρόπαιά μας'] }, { x: 540, y: 1010, w: 700, h: 90, size: 74, style: 'plain', color: '#FFFFFF', t: ['“Participation, 2009”', '«Συμμετοχή, 2009»'] }] },

    { id: 'press', name: ['Press conference', 'Συνέντευξη Τύπου'], art: bg('#274A8F') + `<g fill="#305AAC">${Array.from({ length: 30 }, (_, i) => `<rect x="${(i % 6) * 190 + (Math.floor(i / 6) % 2) * 95 - 60}" y="${Math.floor(i / 6) * 170 + 20}" width="120" height="60" rx="12"/>`).join('')}</g>
      <path d="M80 60H1000Q1030 60 1030 90V390Q1030 420 1000 420H640L560 500 550 420H80Q50 420 50 390V90Q50 60 80 60Z" fill="#fff" ${L}/>
      <path d="M260 1000V880Q270 780 500 770 740 780 750 880V1000Z" fill="#26352D" ${L}/><path d="M440 776L500 900 565 776Z" fill="#fff" ${L}/><path d="M488 800H518L530 900 502 930 476 900Z" fill="#E3261F" ${L}/>` + face(500, 660, 1.2, S3, '#9AA3A0', 'flat', -10, -8) + `<path d="M612 590q-22 34 0 44 22-10 0-44zM640 660q-18 28 0 36 18-8 0-36z" fill="#8FD3F2" ${L} stroke-width="7"/>
      <rect x="-20" y="930" width="1120" height="180" fill="#E9EEF0" ${L}/>` + [330, 420, 590, 680].map((x, i) => `<path d="M${x} 940L${x + (500 - x) * .25} 870" stroke="${K}" stroke-width="16"/><rect x="${x + (500 - x) * .25 - 30}" y="800" width="60" height="84" rx="28" fill="${['#FFD21F', '#E3261F', '#3FA35B', '#F08A2C'][i]}" ${L}/>`).join(''),
      slots: [{ x: 540, y: 240, w: 900, h: 300, size: 120, style: 'plain', color: '#14231B', t: ['We lost 6-0 but the boys gave everything', 'Χάσαμε 6-0 αλλά τα παιδιά τα έδωσαν όλα'] }] },

    { id: 'bench', name: ['On the bench', 'Στον πάγκο'], art: bg('#7C93A6') + `<g stroke="#A9BECD" stroke-width="7" stroke-linecap="round">${Array.from({ length: 60 }, (_, i) => `<path d="M${(i * 197) % 1100} ${(i * 131) % 860}l-14 46"/>`).join('')}</g><rect y="860" width="1080" height="220" fill="#3FA35B"/>
      <path d="M40 420Q40 330 130 330H950Q1040 330 1040 420V880H40Z" fill="#C9DCE6" fill-opacity=".55" ${L}/><rect x="90" y="740" width="900" height="46" rx="10" fill="#C98748" ${L}/><path d="M160 790V890M920 790V890M540 790V890" ${line} stroke-width="20"/>` +
      limb('M700 740L640 780 640 900', S2, 50) + limb('M770 740L800 790 800 900', S2, 50) + `<path d="M586 886h80v44h-104q0-36 24-44zM774 886h54q26 10 26 44h-80z" fill="#E3261F" ${L}/><path d="M640 760V620Q640 550 735 550 830 550 830 620V760Z" fill="#F08A2C" ${L}/>` + limb('M660 610L620 690 690 580', S2, 32) + limb('M810 610L850 690 790 580', S2, 32) + face(735, 480, .95, S2, '#1E1512', 'sad', -10, -10) + `<rect x="250" y="650" width="46" height="90" rx="12" fill="#8FD3F2" ${L}/><rect x="258" y="628" width="30" height="22" fill="#fff" ${L}/>`,
      slots: [{ x: 540, y: 165, w: 1000, h: 270, size: 130, t: ['Still waiting for the group chat to reply', 'Ακόμα περιμένω να απαντήσει κάποιος'] }] },

    { id: 'airball', name: ['Airball', 'Air ball'], art: bg('#F3A64A') + `<path d="M0 760H1080V1080H0Z" fill="#C4702A"/><path d="M0 764H1080" stroke="#fff" stroke-width="12"/><path d="M150 1080Q220 860 540 860 860 860 930 1080" fill="none" stroke="#fff" stroke-width="12"/>
      <path d="M890 420V900" stroke="${K}" stroke-width="56"/><path d="M890 420V900" stroke="#5C6B73" stroke-width="36"/><rect x="600" y="180" width="430" height="300" rx="12" fill="#fff" ${L}/><rect x="725" y="290" width="180" height="130" fill="none" stroke="#E3261F" stroke-width="14"/>
      <path d="M700 470L730 640H860L900 470M740 476L800 640M800 476L740 636M860 476L800 636M800 476L856 636M716 560H880" fill="none" stroke="#fff" stroke-width="9"/><path d="M690 466H910" stroke="${K}" stroke-width="42" stroke-linecap="round"/><path d="M690 466H910" stroke="#E3261F" stroke-width="22" stroke-linecap="round"/>
      <path d="M60 720Q120 330 270 330" fill="none" stroke="#fff" stroke-width="12" stroke-dasharray="4 36" stroke-linecap="round"/>` + hoopBall(330, 340, 92),
      slots: [{ x: 330, y: 510, w: 440, h: 140, size: 100, style: 'box', color: '#FFFFFF', t: ['My salary', 'Ο μισθός μου'] }, { x: 790, y: 720, w: 400, h: 140, size: 100, style: 'box', color: '#FFFFFF', t: ['The rent', 'Το ενοίκιο'] }, { x: 540, y: 965, w: 1000, h: 170, size: 130, t: ['Not even close', 'Ούτε καν κοντά'] }] },

    { id: 'score', name: ['Final score', 'Τελικό σκορ'], art: crowd(0, 1080, '#6A4FB0', '#7F64C8') + `<path d="M200 600V1080M880 600V1080" stroke="${K}" stroke-width="64"/><path d="M200 600V1080M880 600V1080" stroke="#8E9AA0" stroke-width="42"/><rect x="50" y="230" width="980" height="560" rx="30" fill="#1B1F1D" ${L}/><path d="M90 400H990" stroke="#3B4540" stroke-width="8"/><rect x="100" y="430" width="390" height="320" rx="14" fill="#0E120F"/><rect x="590" y="430" width="390" height="320" rx="14" fill="#0E120F"/><circle cx="540" cy="550" r="16" fill="#FFD21F"/><circle cx="540" cy="630" r="16" fill="#FFD21F"/>`,
      slots: [{ x: 540, y: 115, w: 1000, h: 170, size: 130, t: ['Full time', 'Τελικό'] }, { x: 295, y: 318, w: 440, h: 130, size: 100, style: 'plain', color: '#FFFFFF', t: ['Sunday', 'Κυριακή'] }, { x: 785, y: 318, w: 440, h: 130, size: 100, style: 'plain', color: '#FFFFFF', t: ['Me', 'Εγώ'] }, { x: 295, y: 590, w: 360, h: 300, size: 300, style: 'plain', color: '#FFD21F', t: ['7', '7'] }, { x: 785, y: 590, w: 360, h: 300, size: 300, style: 'plain', color: '#FFD21F', t: ['0', '0'] }] },

    { id: 'wall', name: ['Free-kick wall', 'Το τείχος'], art: crowd(0, 420, '#2F8F9D', '#43A7B5') + `<rect y="410" width="1080" height="670" fill="#3FA35B"/><path d="M0 416H1080" stroke="#fff" stroke-width="12"/>` + wallMan(470, '#274A8F', S1, '#6B4A2B', 'grit') + wallMan(690, '#274A8F', S2, '#1E1512', 'shout') + wallMan(910, '#274A8F', S3, '#C98B2B', 'grit') + `<path d="M40 640H130M20 700H120M50 760H140" stroke="#fff" stroke-width="14" stroke-linecap="round"/>` + ball(230, 700, 84),
      slots: [{ x: 540, y: 140, w: 1000, h: 220, size: 130, t: ['Protecting my sleep', 'Προστατεύω τον ύπνο μου'] }, { x: 215, y: 860, w: 380, h: 130, size: 90, style: 'box', color: '#FFFFFF', t: ['One more episode', 'Ένα επεισόδιο ακόμα'] }, { x: 690, y: 770, w: 600, h: 120, size: 100, t: ['My willpower', 'Η θέλησή μου'] }] }
  ];
  TEMPLATES.forEach(t => { t.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg(t.art)); delete t.art; });
})();
