/* Pet House — artwork (flat SVG) for the cat, the dog, their outfits and toys.
   Shared by the desktop app and the landing page. All drawings are original. */
(function () {
  const INK = '#2B2118';

  /* ---------- shared face parts ---------- */
  function eyes(lx, rx, y) {
    return `
    <g class="eyes eyes-normal">
      <g class="eye"><ellipse cx="${lx}" cy="${y}" rx="11" ry="14" fill="${INK}"/><circle cx="${lx + 4}" cy="${y - 6}" r="4" fill="#fff"/></g>
      <g class="eye"><ellipse cx="${rx}" cy="${y}" rx="11" ry="14" fill="${INK}"/><circle cx="${rx + 4}" cy="${y - 6}" r="4" fill="#fff"/></g>
    </g>
    <g class="eyes eyes-happy" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round">
      <path d="M${lx - 12} ${y + 4} Q${lx} ${y - 12} ${lx + 12} ${y + 4}"/>
      <path d="M${rx - 12} ${y + 4} Q${rx} ${y - 12} ${rx + 12} ${y + 4}"/>
    </g>
    <g class="eyes eyes-sad">
      <g fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round">
        <path d="M${lx - 12} ${y - 2} Q${lx} ${y + 10} ${lx + 12} ${y - 2}"/>
        <path d="M${rx - 12} ${y - 2} Q${rx} ${y + 10} ${rx + 12} ${y - 2}"/>
        <path d="M${lx - 12} ${y - 14} L${lx + 10} ${y - 22}" stroke-width="4"/>
        <path d="M${rx + 12} ${y - 14} L${rx - 10} ${y - 22}" stroke-width="4"/>
      </g>
      <path class="tear" d="M${lx + 10} ${y + 10} q-6 10 0 14 q6 -4 0 -14z" fill="#7CC6FE"/>
    </g>`;
  }

  function headphones(y, spread) {
    const l = 150 - spread, r = 150 + spread;
    return `
    <g class="acc acc-headphones">
      <path d="M${l + 4} ${y} Q${l + 4} ${y - 84} 150 ${y - 84} Q${r - 4} ${y - 84} ${r - 4} ${y}" fill="none" stroke="#3D5AFE" stroke-width="12" stroke-linecap="round"/>
      <path d="M${l + 4} ${y} Q${l + 4} ${y - 84} 150 ${y - 84} Q${r - 4} ${y - 84} ${r - 4} ${y}" fill="none" stroke="#8C9EFF" stroke-width="3" stroke-linecap="round" opacity=".7"/>
      <rect x="${l - 12}" y="${y - 18}" width="28" height="50" rx="13" fill="#3D5AFE"/>
      <rect x="${l - 5}" y="${y - 11}" width="14" height="36" rx="7" fill="#1A237E"/>
      <rect x="${r - 16}" y="${y - 18}" width="28" height="50" rx="13" fill="#3D5AFE"/>
      <rect x="${r - 9}" y="${y - 11}" width="14" height="36" rx="7" fill="#1A237E"/>
      <g class="notes" fill="#3D5AFE"><text x="${r + 18}" y="${y - 40}" font-size="22">♪</text><text x="${r + 34}" y="${y - 64}" font-size="18">♫</text></g>
    </g>`;
  }

  function glasses(lx, rx, y) {
    return `
    <g class="acc acc-glasses">
      <circle cx="${lx}" cy="${y}" r="20" fill="rgba(255,255,255,.18)" stroke="#222" stroke-width="5"/>
      <circle cx="${rx}" cy="${y}" r="20" fill="rgba(255,255,255,.18)" stroke="#222" stroke-width="5"/>
      <path d="M${lx + 20} ${y - 2} Q150 ${y - 12} ${rx - 20} ${y - 2}" fill="none" stroke="#222" stroke-width="5"/>
      <path d="M${lx - 20} ${y - 4} L${lx - 40} ${y - 8}" stroke="#222" stroke-width="5" stroke-linecap="round"/>
      <path d="M${rx + 20} ${y - 4} L${rx + 40} ${y - 8}" stroke="#222" stroke-width="5" stroke-linecap="round"/>
      <path d="M${lx - 10} ${y - 8} l8 -6" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
      <path d="M${rx - 10} ${y - 8} l8 -6" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".8"/>
    </g>`;
  }

  function santaHat(dy) {
    return `
    <g class="acc acc-hat"><g transform="translate(0 ${dy})">
      <path d="M108 70 C114 22 170 2 218 28 C200 32 188 46 194 70 Z" fill="#E63946"/>
      <path d="M150 30 C170 16 196 16 212 26" fill="none" stroke="#B5172A" stroke-width="4" stroke-linecap="round" opacity=".6"/>
      <rect x="98" y="60" width="106" height="24" rx="12" fill="#fff"/>
      <circle cx="218" cy="30" r="14" fill="#fff"/>
    </g></g>`;
  }

  function sweater(main, accent) {
    return `
    <g class="acc acc-sweater">
      <path d="M84 222 Q88 178 150 174 Q212 178 216 222 L216 262 Q150 288 84 262 Z" fill="${main}"/>
      <path d="M90 236 l12 -10 l12 10 l12 -10 l12 10 l12 -10 l12 10 l12 -10 l12 10 l12 -10 l12 10" fill="none" stroke="${accent}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>
      <g fill="${accent}"><circle cx="118" cy="252" r="4"/><circle cx="150" cy="256" r="4"/><circle cx="182" cy="252" r="4"/></g>
      <path d="M88 258 Q150 284 212 258" fill="none" stroke="rgba(0,0,0,.18)" stroke-width="8"/>
    </g>`;
  }

  /* ---------- CAT ---------- */
  function catSVG() {
    const fur = '#F6A55A', dark = '#D97B2B', cream = '#FFE6C9';
    return `
<svg class="pet-svg" viewBox="0 0 300 320" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <g class="pet-all">
  <g class="tail"><path d="M200 272 C262 268 288 204 258 160 C248 146 232 154 240 168 C258 200 246 244 198 250" fill="${fur}" stroke="${dark}" stroke-width="3"/></g>
  <g class="body">
    <ellipse cx="150" cy="240" rx="72" ry="66" fill="${fur}"/>
    <ellipse cx="150" cy="252" rx="42" ry="50" fill="${cream}"/>
  </g>
  ${sweater('#D7263D', '#fff')}
  <g class="acc acc-neck">
    <path d="M90 176 Q150 202 210 176 L210 194 Q150 218 90 194 Z" fill="#2A9D8F"/>
    <path d="M98 182 Q150 204 202 182" fill="none" stroke="#fff" stroke-width="4" stroke-dasharray="10 8" opacity=".85"/>
    <path d="M172 196 l8 52 l24 -4 l-12 -50 z" fill="#2A9D8F"/>
    <path d="M176 238 l2 14 M184 236 l2 14 M192 234 l2 14 M199 232 l2 14" stroke="#2A9D8F" stroke-width="3" stroke-linecap="round"/>
  </g>
  <g class="paws" fill="${fur}" stroke="${dark}" stroke-width="2">
    <ellipse cx="122" cy="302" rx="21" ry="12"/><ellipse cx="178" cy="302" rx="21" ry="12"/>
    <path d="M116 298 v8 M128 298 v8 M172 298 v8 M184 298 v8" stroke-linecap="round"/>
  </g>
  <g class="head">
    <g class="ears" stroke-linejoin="round">
      <polygon points="84,92 92,22 142,64" fill="${fur}" stroke="${fur}" stroke-width="10"/>
      <polygon points="97,78 101,42 128,64" fill="#FFB3C1"/>
      <polygon points="216,92 208,22 158,64" fill="${fur}" stroke="${fur}" stroke-width="10"/>
      <polygon points="203,78 199,42 172,64" fill="#FFB3C1"/>
    </g>
    <ellipse cx="150" cy="122" rx="76" ry="62" fill="${fur}"/>
    <g stroke="${dark}" stroke-width="5" stroke-linecap="round">
      <path d="M150 66 v16"/><path d="M134 70 l4 14"/><path d="M166 70 l-4 14"/>
      <path d="M76 120 h14"/><path d="M78 134 h12"/><path d="M224 120 h-14"/><path d="M222 134 h-12"/>
    </g>
    <circle class="blush" cx="102" cy="146" r="11" fill="#FF9EB0" opacity=".6"/>
    <circle class="blush" cx="198" cy="146" r="11" fill="#FF9EB0" opacity=".6"/>
    ${eyes(118, 182, 118)}
    <ellipse cx="150" cy="150" rx="28" ry="19" fill="${cream}"/>
    <path d="M141 138 h18 l-9 10 z" fill="#FF7A93" stroke="#FF7A93" stroke-width="3" stroke-linejoin="round"/>
    <path class="mouth mouth-normal" d="M150 148 Q145 158 136 154 M150 148 Q155 158 164 154" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <g class="mouth mouth-happy"><path d="M136 152 Q150 176 164 152 Z" fill="#7A2E2E"/><ellipse cx="150" cy="162" rx="8" ry="6" fill="#FF7A93"/></g>
    <path class="mouth mouth-sad" d="M137 162 Q150 152 163 162" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <ellipse class="tongue-lap" cx="150" cy="166" rx="7" ry="10" fill="#FF7A93"/>
    <g class="whiskers" stroke="#7a5a3a" stroke-width="2" stroke-linecap="round" opacity=".7">
      <path d="M122 150 L82 142"/><path d="M122 156 L80 158"/><path d="M178 150 L218 142"/><path d="M178 156 L220 158"/>
    </g>
    ${santaHat(-2)}
    ${glasses(118, 182, 118)}
    ${headphones(126, 76)}
  </g>
  <g class="bowl">
    <ellipse class="bowl-fill" cx="150" cy="262" rx="46" ry="11" fill="#FFFDF7"/>
    <path d="M100 262 Q104 300 150 302 Q196 300 200 262 Q150 280 100 262 Z" fill="#4DA3FF"/>
    <path d="M100 262 Q150 280 200 262" fill="none" stroke="#2D7DD2" stroke-width="4"/>
    <text x="150" y="294" text-anchor="middle" font-size="16" font-weight="700" fill="#fff" font-family="Fredoka, sans-serif">MILK</text>
  </g>
  </g>
</svg>`;
  }

  /* ---------- DOG ---------- */
  function dogSVG() {
    const fur = '#D49A62', ear = '#8B5A3C', white = '#FFF8EE';
    return `
<svg class="pet-svg" viewBox="0 0 300 320" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <g class="pet-all">
  <g class="tail"><path d="M206 262 C246 252 262 214 258 176" fill="none" stroke="${fur}" stroke-width="18" stroke-linecap="round"/><circle cx="258" cy="176" r="9" fill="${white}"/></g>
  <g class="body">
    <ellipse cx="150" cy="240" rx="74" ry="66" fill="${fur}"/>
    <ellipse cx="150" cy="250" rx="40" ry="52" fill="${white}"/>
  </g>
  ${sweater('#2F9E44', '#E63946')}
  <g class="acc acc-neck">
    <path d="M96 176 Q150 196 204 176 L150 232 Z" fill="#E63946" stroke="#B5172A" stroke-width="3" stroke-linejoin="round"/>
    <g fill="#fff"><circle cx="130" cy="192" r="4"/><circle cx="150" cy="206" r="4"/><circle cx="170" cy="192" r="4"/><circle cx="150" cy="186" r="3"/></g>
  </g>
  <g class="paws" fill="${white}" stroke="#E2CDB0" stroke-width="2">
    <ellipse cx="120" cy="302" rx="22" ry="13"/><ellipse cx="180" cy="302" rx="22" ry="13"/>
    <path d="M113 298 v8 M127 298 v8 M173 298 v8 M187 298 v8" stroke-linecap="round"/>
  </g>
  <g class="head">
    <ellipse cx="150" cy="118" rx="70" ry="60" fill="${fur}"/>
    <path d="M140 60 Q150 54 160 60 L168 124 L132 124 Z" fill="${white}"/>
    <g class="ears">
      <path class="ear ear-l" d="M90 76 C60 86 54 150 70 178 C82 194 106 180 104 152 C102 120 108 94 90 76 Z" fill="${ear}"/>
      <path class="ear ear-r" d="M210 76 C240 86 246 150 230 178 C218 194 194 180 196 152 C198 120 192 94 210 76 Z" fill="${ear}"/>
    </g>
    <circle class="blush" cx="108" cy="142" r="10" fill="#FF9EB0" opacity=".5"/>
    <circle class="blush" cx="192" cy="142" r="10" fill="#FF9EB0" opacity=".5"/>
    ${eyes(122, 178, 112)}
    <ellipse cx="150" cy="148" rx="36" ry="26" fill="${white}"/>
    <ellipse cx="150" cy="136" rx="15" ry="10" fill="${INK}"/><ellipse cx="146" cy="132" rx="5" ry="3" fill="#fff" opacity=".7"/>
    <path class="mouth mouth-normal" d="M150 146 v8 M150 154 Q140 164 130 158 M150 154 Q160 164 170 158" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <g class="mouth mouth-happy"><path d="M130 154 Q150 176 170 154 Z" fill="#7A2E2E"/><path d="M141 162 Q150 194 159 162 Z" fill="#FF7A93"/><path d="M150 166 v16" stroke="#E35D7A" stroke-width="2"/></g>
    <path class="mouth mouth-sad" d="M134 166 Q150 156 166 166" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round"/>
    <ellipse class="tongue-lap" cx="150" cy="166" rx="8" ry="11" fill="#FF7A93"/>
    ${santaHat(-10)}
    ${glasses(122, 178, 112)}
    ${headphones(120, 72)}
  </g>
  <g class="bowl">
    <ellipse class="bowl-fill" cx="150" cy="262" rx="46" ry="11" fill="#8B5A2B"/>
    <g class="kibble" fill="#A86B32"><circle cx="128" cy="260" r="6"/><circle cx="146" cy="256" r="6"/><circle cx="164" cy="261" r="6"/><circle cx="178" cy="257" r="5"/><circle cx="138" cy="264" r="5"/></g>
    <path d="M100 262 Q104 300 150 302 Q196 300 200 262 Q150 280 100 262 Z" fill="#E63946"/>
    <path d="M100 262 Q150 280 200 262" fill="none" stroke="#B5172A" stroke-width="4"/>
    <path d="M138 286 a6 6 0 1 1 6 -8 h12 a6 6 0 1 1 6 8 a6 6 0 1 1 -6 8 h-12 a6 6 0 1 1 -6 -8z" fill="#fff"/>
  </g>
  </g>
</svg>`;
  }

  /* ---------- TOYS ---------- */
  const tree = `<svg viewBox="0 0 100 160"><rect x="36" y="132" width="28" height="22" rx="4" fill="#C0392B"/><rect x="45" y="120" width="10" height="14" fill="#8D6E63"/>
    <polygon points="50,40 16,96 84,96" fill="#2D6A4F"/><polygon points="50,62 8,126 92,126" fill="#40916C"/><polygon points="50,20 24,68 76,68" fill="#52B788"/>
    <circle cx="36" cy="88" r="5" fill="#FFD166"/><circle cx="64" cy="104" r="5" fill="#EF476F"/><circle cx="30" cy="114" r="5" fill="#4CC9F0"/><circle cx="58" cy="62" r="4" fill="#EF476F"/><circle cx="70" cy="120" r="4" fill="#FFD166"/>
    <polygon class="twinkle" points="50,6 54,16 64,16 56,22 59,32 50,26 41,32 44,22 36,16 46,16" fill="#FFD166"/></svg>`;

  const TOYS = {
    cat: [
      { id: 'yarn', name: 'Yarn ball', emoji: '🧶', svg: `<svg viewBox="0 0 100 100"><path d="M76 72 Q96 92 70 96 Q48 100 34 92" fill="none" stroke="#E05780" stroke-width="3"/><circle cx="50" cy="58" r="30" fill="#FF8FAB"/><g fill="none" stroke="#E05780" stroke-width="3"><path d="M26 44 Q50 62 76 42"/><path d="M22 64 Q50 82 78 60"/><path d="M36 30 Q48 60 40 86"/><path d="M60 30 Q72 58 64 86"/></g></svg>` },
      { id: 'mouse', name: 'Toy mouse', emoji: '🐭', svg: `<svg viewBox="0 0 100 100"><path d="M76 70 Q98 58 92 86" fill="none" stroke="#8D95A3" stroke-width="3" stroke-linecap="round"/><ellipse cx="50" cy="68" rx="30" ry="18" fill="#B0B7C3"/><circle cx="36" cy="50" r="11" fill="#B0B7C3"/><circle cx="36" cy="50" r="6" fill="#FFB3C1"/><circle cx="30" cy="64" r="3" fill="#2B2118"/><circle cx="21" cy="70" r="4" fill="#FF7A93"/></svg>` },
      { id: 'fish', name: 'Fish plush', emoji: '🐟', svg: `<svg viewBox="0 0 100 100"><polygon points="72,62 96,44 96,80" fill="#4895EF"/><ellipse cx="44" cy="62" rx="32" ry="20" fill="#4CC9F0"/><path d="M46 44 q8 -10 18 -2" fill="#4895EF"/><g fill="none" stroke="#4895EF" stroke-width="2.5"><path d="M50 52 q6 10 0 20"/><path d="M60 52 q6 10 0 20"/></g><circle cx="26" cy="58" r="5" fill="#fff"/><circle cx="25" cy="58" r="2.5" fill="#2B2118"/></svg>` },
      { id: 'feather', name: 'Feather wand', emoji: '🪶', svg: `<svg viewBox="0 0 100 100"><path d="M18 96 L66 30" stroke="#8D6E63" stroke-width="4" stroke-linecap="round"/><path d="M66 30 q-6 30 -18 40" fill="none" stroke="#bbb" stroke-width="1.5"/><ellipse cx="72" cy="20" rx="7" ry="18" transform="rotate(30 72 20)" fill="#FFD166"/><ellipse cx="80" cy="30" rx="6" ry="16" transform="rotate(60 80 30)" fill="#EF476F"/><ellipse cx="62" cy="16" rx="5" ry="14" transform="rotate(-5 62 16)" fill="#06D6A0"/></svg>` },
      { id: 'box', name: 'Cardboard box', emoji: '📦', svg: `<svg viewBox="0 0 100 100"><polygon points="14,46 4,30 40,34 50,46" fill="#B07A47"/><polygon points="86,46 96,30 60,34 50,46" fill="#B07A47"/><rect x="14" y="46" width="72" height="46" rx="3" fill="#C68B59" stroke="#A0693D" stroke-width="2"/><text x="50" y="76" text-anchor="middle" font-size="14" font-weight="700" fill="#8B5A2B" font-family="Fredoka, sans-serif">MEOW</text></svg>` },
      { id: 'bell', name: 'Jingle ball', emoji: '🔔', svg: `<svg viewBox="0 0 100 100"><circle cx="50" cy="62" r="26" fill="#FFD166" stroke="#E0A800" stroke-width="3"/><path d="M30 62 h40" stroke="#B88600" stroke-width="3"/><circle cx="50" cy="72" r="4" fill="#B88600"/><path d="M50 36 q-14 -14 -20 0 q6 8 20 0 q14 8 20 0 q-6 -14 -20 0" fill="#E63946"/></svg>` },
      { id: 'post', tall: true, name: 'Scratching post', emoji: '🪵', svg: `<svg viewBox="0 0 100 180"><rect x="8" y="160" width="84" height="16" rx="5" fill="#A1887F"/><rect x="38" y="40" width="24" height="122" fill="#D7B98E"/><g stroke="#B8955F" stroke-width="3">${Array.from({ length: 14 }, (_, i) => `<path d="M38 ${48 + i * 8} L62 ${44 + i * 8}"/>`).join('')}</g><rect x="14" y="28" width="72" height="14" rx="6" fill="#A1887F"/><path d="M78 42 v26" stroke="#888" stroke-width="2"/><circle cx="78" cy="74" r="7" fill="#FF8FAB"/></svg>` },
      { id: 'pillow', name: 'Catnip pillow', emoji: '🌿', svg: `<svg viewBox="0 0 100 100"><rect x="16" y="46" width="68" height="42" rx="13" fill="#95D5B2" stroke="#52B788" stroke-width="3"/><path d="M40 70 q10 -22 24 -8 q-12 14 -24 8z" fill="#2D6A4F"/><path d="M40 70 L58 62" stroke="#95D5B2" stroke-width="2"/></svg>` },
      { id: 'tree', tall: true, name: 'Mini Christmas tree', emoji: '🎄', svg: tree },
      { id: 'cattree', tall: true, name: 'Cat tree tower', emoji: '🏰', svg: `<svg viewBox="0 0 120 200"><rect x="6" y="184" width="108" height="14" rx="5" fill="#8D6E63"/><rect x="26" y="70" width="16" height="116" fill="#D7B98E"/><rect x="80" y="110" width="16" height="76" fill="#D7B98E"/><rect x="60" y="100" width="54" height="14" rx="6" fill="#B08968"/><rect x="8" y="58" width="60" height="14" rx="6" fill="#B08968"/><rect x="18" y="16" width="52" height="44" rx="10" fill="#C9A27E"/><circle cx="44" cy="40" r="13" fill="#5C4033"/><path d="M76 140 q18 18 36 0" fill="#FF8FAB" stroke="#E05780" stroke-width="2"/><path d="M76 140 v-30 M112 140 v-30" stroke="#B08968" stroke-width="3"/></svg>` },
    ],
    dog: [
      { id: 'ball', name: 'Tennis ball', emoji: '🎾', svg: `<svg viewBox="0 0 100 100"><circle cx="50" cy="62" r="26" fill="#C6F432"/><path d="M28 48 q22 14 0 30 M72 48 q-22 14 0 30" fill="none" stroke="#fff" stroke-width="4"/></svg>` },
      { id: 'bone', name: 'Squeaky bone', emoji: '🦴', svg: `<svg viewBox="0 0 100 100"><path d="M24 58 a10 10 0 1 1 10 -12 h32 a10 10 0 1 1 10 12 a10 10 0 1 1 -10 12 h-32 a10 10 0 1 1 -10 -12z" fill="#FFF3D6" stroke="#E9C46A" stroke-width="3"/></svg>` },
      { id: 'rope', name: 'Rope toy', emoji: '🪢', svg: `<svg viewBox="0 0 100 100"><path d="M18 70 Q34 50 50 64 Q66 78 82 58" fill="none" stroke="#E63946" stroke-width="10" stroke-linecap="round"/><path d="M18 70 Q34 50 50 64 Q66 78 82 58" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="6 8"/><circle cx="16" cy="72" r="10" fill="#C1121F"/><circle cx="84" cy="56" r="10" fill="#C1121F"/></svg>` },
      { id: 'frisbee', name: 'Frisbee', emoji: '🥏', svg: `<svg viewBox="0 0 100 100"><ellipse cx="50" cy="68" rx="40" ry="15" fill="#FF6B6B"/><ellipse cx="50" cy="64" rx="26" ry="8" fill="#FF8E8E"/><ellipse cx="50" cy="64" rx="12" ry="3.5" fill="#fff" opacity=".6"/></svg>` },
      { id: 'duck', name: 'Plush duck', emoji: '🦆', svg: `<svg viewBox="0 0 100 100"><ellipse cx="54" cy="70" rx="32" ry="20" fill="#FFD43B"/><circle cx="34" cy="46" r="16" fill="#FFD43B"/><polygon points="16,46 4,50 16,54" fill="#FF922B"/><circle cx="30" cy="42" r="3" fill="#2B2118"/><path d="M58 64 q12 -10 22 2" fill="none" stroke="#F0B400" stroke-width="3"/></svg>` },
      { id: 'snowman', name: 'Squeaky snowman', emoji: '⛄', svg: `<svg viewBox="0 0 100 100"><circle cx="50" cy="72" r="22" fill="#fff" stroke="#DDE6F0" stroke-width="2"/><circle cx="50" cy="38" r="15" fill="#fff" stroke="#DDE6F0" stroke-width="2"/><polygon points="50,38 66,41 50,43" fill="#FF922B"/><circle cx="45" cy="33" r="2" fill="#222"/><circle cx="55" cy="33" r="2" fill="#222"/><rect x="38" y="16" width="24" height="10" fill="#222"/><rect x="34" y="24" width="32" height="4" fill="#222"/><path d="M36 52 h28" stroke="#E63946" stroke-width="5" stroke-linecap="round"/></svg>` },
      { id: 'stick', name: 'Best stick ever', emoji: '🪵', svg: `<svg viewBox="0 0 100 100"><path d="M10 80 L90 52" stroke="#8D6E63" stroke-width="8" stroke-linecap="round"/><path d="M58 64 L66 44" stroke="#8D6E63" stroke-width="5" stroke-linecap="round"/><ellipse cx="68" cy="40" rx="6" ry="4" fill="#52B788"/></svg>` },
      { id: 'teddy', name: 'Teddy bear', emoji: '🧸', svg: `<svg viewBox="0 0 100 100"><circle cx="32" cy="26" r="9" fill="#A0522D"/><circle cx="68" cy="26" r="9" fill="#A0522D"/><ellipse cx="50" cy="74" rx="26" ry="22" fill="#A0522D"/><circle cx="50" cy="40" r="20" fill="#B5651D"/><ellipse cx="50" cy="46" rx="9" ry="7" fill="#E9C49A"/><circle cx="50" cy="43" r="3" fill="#222"/><circle cx="43" cy="36" r="2.5" fill="#222"/><circle cx="57" cy="36" r="2.5" fill="#222"/><ellipse cx="50" cy="76" rx="12" ry="11" fill="#E9C49A"/></svg>` },
      { id: 'tree', tall: true, name: 'Mini Christmas tree', emoji: '🎄', svg: tree },
      { id: 'sofa', name: 'Doggy sofa', emoji: '🛋️', svg: `<svg viewBox="0 0 140 100"><rect x="14" y="20" width="112" height="44" rx="16" fill="#C1121F"/><rect x="4" y="44" width="132" height="40" rx="14" fill="#E63946"/><rect x="24" y="50" width="44" height="18" rx="8" fill="#FF6B6B"/><rect x="72" y="50" width="44" height="18" rx="8" fill="#FF6B6B"/><rect x="14" y="84" width="10" height="12" fill="#6D4C41"/><rect x="116" y="84" width="10" height="12" fill="#6D4C41"/></svg>` },
    ],
  };

  const OUTFITS = {
    cat: [
      { slot: 'hat', name: 'Santa hat', emoji: '🎅' },
      { slot: 'neck', name: 'Cosy scarf', emoji: '🧣' },
      { slot: 'sweater', name: 'Christmas sweater', emoji: '🧶' },
    ],
    dog: [
      { slot: 'hat', name: 'Santa hat', emoji: '🎅' },
      { slot: 'neck', name: 'Festive bandana', emoji: '🎀' },
      { slot: 'sweater', name: 'Christmas sweater', emoji: '🧶' },
    ],
  };

  const DEFAULT_NAMES = { cat: 'Mochi', dog: 'Biscuit' };

  window.PetArt = {
    svg: (pet) => (pet === 'dog' ? dogSVG() : catSVG()),
    TOYS,
    OUTFITS,
    DEFAULT_NAMES,
    /* What is unlocked after `level` completed feedings */
    unlocked(pet, level) {
      return {
        toys: TOYS[pet].slice(0, Math.min(level, TOYS[pet].length)),
        outfits: OUTFITS[pet].slice(0, Math.min(level, OUTFITS[pet].length)),
      };
    },
    /* What a given feeding (1-based) unlocks */
    rewardFor(pet, level) {
      return {
        toy: TOYS[pet][level - 1] || null,
        outfit: OUTFITS[pet][level - 1] || null,
      };
    },
  };
})();
