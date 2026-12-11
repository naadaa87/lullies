/* 룰리즈 캐릭터: 룰리(구름 잠꾸러기) · 올리(잠 못 드는 올빼미) · 반짝(꼬마별 무드등)
   굿즈 제작을 고려해 단순한 실루엣, 굵은 외곽선, 4~5가지 색만 씁니다. core.js 보다 먼저 불러도, 나중에 불러도 됩니다. */
(function (g) {
  var L = (g.LULLY = g.LULLY || {});
  var INK = '#1F2A44';
  // 수면모자 색 (기존 TM.mong 색 이름과 호환)
  var CAP = { blue: '#3B6FF5', lilac: '#7C6CF2', sky: '#3FA2F0', rose: '#F2709F', mint: '#1FB384', peach: '#F2895A', sun: '#F0AE2E', sage: '#6BA855', sand: '#B98C5E', night: '#34407A' };
  var n = 0;

  function eyes(mood) {
    var s = 'stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"';
    switch (mood) {
      case 'sleep': case 'calm':
        return '<path d="M80 116q8 7 16 0M116 116q8 7 16 0" ' + s + '/>';
      case 'happy':
        return '<path d="M80 120q8-9 16 0M116 120q8-9 16 0" ' + s + '/>';
      case 'wink':
        return '<ellipse cx="88" cy="116" rx="5.5" ry="7" fill="' + INK + '"/><circle cx="90" cy="113" r="2" fill="#fff"/><path d="M116 118q8-8 16 0" ' + s + '/>';
      case 'wow':
        return '<ellipse cx="88" cy="115" rx="7" ry="8.6" fill="' + INK + '"/><ellipse cx="124" cy="115" rx="7" ry="8.6" fill="' + INK + '"/><circle cx="90.5" cy="111.5" r="2.6" fill="#fff"/><circle cx="126.5" cy="111.5" r="2.6" fill="#fff"/>';
      case 'worry':
        return '<ellipse cx="88" cy="117" rx="5.5" ry="7" fill="' + INK + '"/><ellipse cx="124" cy="117" rx="5.5" ry="7" fill="' + INK + '"/><circle cx="90" cy="114" r="2" fill="#fff"/><circle cx="126" cy="114" r="2" fill="#fff"/><path d="M78 106l14-6M134 106l-14-6" ' + s + ' stroke-width="4"/>';
      default: // smile
        return '<ellipse cx="88" cy="116" rx="5.5" ry="7" fill="' + INK + '"/><ellipse cx="124" cy="116" rx="5.5" ry="7" fill="' + INK + '"/><circle cx="90" cy="113" r="2" fill="#fff"/><circle cx="126" cy="113" r="2" fill="#fff"/>';
    }
  }
  function mouth(mood) {
    var s = 'stroke="' + INK + '" stroke-width="4.5" fill="none" stroke-linecap="round"';
    if (mood === 'wow') return '<ellipse cx="106" cy="134" rx="5" ry="6" fill="' + INK + '"/>';
    if (mood === 'worry') return '<path d="M99 137q7-5 14 0" ' + s + '/>';
    if (mood === 'sleep' || mood === 'calm') return '<path d="M101 131q5 4 10 0" ' + s + '/>';
    return '<path d="M98 129q4 6 8 0q4 6 8 0" ' + s + '/>';
  }

  /* 룰리: opt = { mood, cap(색 이름), z(잠 표시), prop: 'pillow'|'star'|'moon'|null, nocap } */
  L.lully = function (opt) {
    opt = opt || {};
    var mood = opt.mood || 'sleep', cap = CAP[opt.cap] || opt.capHex || CAP.blue, id = 'll' + (++n);
    var sw = 'stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"';
    var body = 'M58 164H148C170 164 184 148 180 128C190 113 184 90 163 88C161 64 137 50 115 60C105 44 79 44 69 62C47 58 29 76 35 98C19 106 17 131 31 143C35 157 45 164 58 164Z';
    var out = '<svg class="lully ' + (opt.cls || '') + '" viewBox="0 0 210 190" aria-hidden="true" style="overflow:visible">' +
      '<defs><linearGradient id="' + id + 'b" x1="0" y1="0" x2="0" y2="1"><stop offset=".55" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E3EBFF"/></linearGradient></defs>' +
      '<ellipse cx="106" cy="176" rx="58" ry="7" fill="' + INK + '" opacity=".1"/>' +
      // 발
      '<ellipse cx="82" cy="166" rx="13" ry="9" fill="#fff" ' + sw + '/><ellipse cx="130" cy="166" rx="13" ry="9" fill="#fff" ' + sw + '/>' +
      // 몸
      '<path d="' + body + '" fill="url(#' + id + 'b)" ' + sw + '/>' +
      '<path d="M52 104c-6 6-8 14-6 22" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".9"/>';
    // 소품 (팔에 안는 것)
    if (opt.prop === 'pillow') out += '<rect x="78" y="140" width="56" height="30" rx="12" fill="#FFE6A8" ' + sw + '/><path d="M96 155h20" stroke="' + INK + '" stroke-width="3" stroke-linecap="round" opacity=".5"/>';
    if (opt.prop === 'star') out += '<path d="M106 134l7 13 15 2-11 10 3 15-14-7-14 7 3-15-11-10 15-2z" fill="#FFD45C" ' + sw + '/>';
    if (opt.prop === 'moon') out += '<path d="M118 136a18 18 0 1 0 6 30 14 14 0 1 1-6-30z" fill="#FFD45C" ' + sw + '/>';
    // 팔
    out += '<ellipse cx="46" cy="140" rx="11" ry="9" fill="#fff" ' + sw + ' transform="rotate(-30 46 140)"/><ellipse cx="166" cy="140" rx="11" ry="9" fill="#fff" ' + sw + ' transform="rotate(30 166 140)"/>';
    // 얼굴
    out += '<ellipse cx="76" cy="132" rx="9" ry="5.5" fill="#FFB3C7"/><ellipse cx="136" cy="132" rx="9" ry="5.5" fill="#FFB3C7"/>' + eyes(mood) + mouth(mood);
    // 수면모자 (시그니처)
    if (!opt.nocap) {
      out += '<path d="M64 74C66 44 92 22 124 24C152 26 170 40 178 62C168 54 154 54 146 62C142 66 140 70 140 72C118 64 88 64 64 74Z" fill="' + cap + '" ' + sw + '/>' +
        '<path d="M96 34c14-4 30-2 42 4M84 50c20-6 44-4 62 4" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".55"/>' +
        '<path d="M62 76C88 62 120 60 144 70" stroke="' + INK + '" stroke-width="17" fill="none" stroke-linecap="round"/><path d="M62 76C88 62 120 60 144 70" stroke="#fff" stroke-width="8" fill="none" stroke-linecap="round"/>' +
        '<circle cx="181" cy="66" r="12" fill="#FFD45C" ' + sw + '/>' +
        '<path d="M108 40a7 7 0 1 0 4 12 5.5 5.5 0 1 1-4-12z" fill="#FFD45C"/>';
    }
    if (opt.z !== false && mood === 'sleep') out += '<text x="188" y="104" font-size="20" font-weight="900" fill="#7EA2FF" font-family="sans-serif">z</text><text x="198" y="86" font-size="14" font-weight="900" fill="#A9C0FF" font-family="sans-serif">z</text>';
    return out + '</svg>';
  };

  /* 올리: 늘 눈이 말똥말똥한 올빼미. 다크서클이 트레이드마크 */
  L.olly = function (opt) {
    opt = opt || {};
    var mood = opt.mood || 'awake', sw = 'stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"';
    var eye = mood === 'sleep'
      ? '<path d="M70 92q10 8 20 0M110 92q10 8 20 0" stroke="' + INK + '" stroke-width="5" fill="none" stroke-linecap="round"/>'
      : '<circle cx="80" cy="90" r="9" fill="' + INK + '"/><circle cx="120" cy="90" r="9" fill="' + INK + '"/><circle cx="83" cy="86" r="3" fill="#fff"/><circle cx="123" cy="86" r="3" fill="#fff"/>';
    return '<svg class="olly ' + (opt.cls || '') + '" viewBox="0 0 200 190" aria-hidden="true" style="overflow:visible">' +
      '<ellipse cx="100" cy="178" rx="50" ry="6" fill="' + INK + '" opacity=".1"/>' +
      '<path d="M54 52L50 22L80 42M146 52L150 22L120 42" fill="#9C93E8" ' + sw + '/>' +
      '<path d="M100 36C146 36 166 74 162 120C158 158 132 172 100 172C68 172 42 158 38 120C34 74 54 36 100 36Z" fill="#9C93E8" ' + sw + '/>' +
      '<path d="M100 104C124 104 140 120 140 140C140 158 122 166 100 166C78 166 60 158 60 140C60 120 76 104 100 104Z" fill="#E8E4FF"/>' +
      '<path d="M76 132q6 4 12 0M94 142q6 4 12 0M112 132q6 4 12 0" stroke="#9C93E8" stroke-width="3.5" fill="none" stroke-linecap="round"/>' +
      '<circle cx="80" cy="90" r="22" fill="#fff" ' + sw + '/><circle cx="120" cy="90" r="22" fill="#fff" ' + sw + '/>' + eye +
      (mood === 'sleep' ? '' : '<path d="M64 108q16 8 32 0M104 108q16 8 32 0" stroke="#7B72C9" stroke-width="4" fill="none" stroke-linecap="round" opacity=".7"/>') +
      '<path d="M92 108L100 122L108 108Z" fill="#FFC24A" ' + sw + ' stroke-width="4"/>' +
      '<ellipse cx="42" cy="124" rx="10" ry="22" fill="#867DDA" ' + sw + ' transform="rotate(14 42 124)"/><ellipse cx="158" cy="124" rx="10" ry="22" fill="#867DDA" ' + sw + ' transform="rotate(-14 158 124)"/>' +
      '<path d="M82 172v8M90 172v8M110 172v8M118 172v8" stroke="#FFC24A" stroke-width="5" stroke-linecap="round"/></svg>';
  };

  /* 반짝: 꿈길을 밝혀 주는 꼬마별. 무드등 굿즈의 원형 */
  L.banjjak = function (opt) {
    opt = opt || {};
    var sw = 'stroke="' + INK + '" stroke-width="5" stroke-linejoin="round"';
    return '<svg class="banjjak ' + (opt.cls || '') + '" viewBox="0 0 160 160" aria-hidden="true" style="overflow:visible">' +
      '<circle cx="80" cy="84" r="62" fill="#FFD45C" opacity=".22"/>' +
      '<path d="M80 18C86 18 89 24 92 34L98 52C99 55 102 57 105 57L124 58C134 58 140 60 141 66C143 72 138 76 130 82L115 94C113 96 112 99 113 102L118 120C121 130 121 136 116 140C111 143 106 140 97 134L82 123C80 122 79 122 77 123L62 134C54 140 48 143 43 140C38 136 38 130 41 120L46 102C47 99 46 96 44 94L29 82C21 76 16 72 18 66C19 60 25 58 35 58L54 57C57 57 60 55 61 52L67 34C70 24 73 18 80 18Z" fill="#FFD45C" ' + sw + '/>' +
      '<path d="M66 82q5 5 10 0M84 82q5 5 10 0" stroke="' + INK + '" stroke-width="4.5" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="60" cy="94" rx="7" ry="4.5" fill="#FF9FB8"/><ellipse cx="100" cy="94" rx="7" ry="4.5" fill="#FF9FB8"/>' +
      '<path d="M76 96q4 4 8 0" stroke="' + INK + '" stroke-width="4" fill="none" stroke-linecap="round"/>' +
      '<path d="M50 44c4-8 10-12 16-14" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".8"/></svg>';
  };

  /* 로고용 작은 룰리 얼굴 */
  L.mark = function () {
    return '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 33H31C36 33 39 29 38 25C40 22 39 17 34 16C34 11 29 8 24 10C22 6 16 6 14 10C9 9 5 13 6 18C3 20 2 26 5 29C6 31 7 33 9 33Z" fill="#fff" stroke="#1F2A44" stroke-width="2.4" stroke-linejoin="round"/><path d="M13 23q2 2 4 0M23 23q2 2 4 0" stroke="#1F2A44" stroke-width="2" fill="none" stroke-linecap="round"/><ellipse cx="12.5" cy="27" rx="2.2" ry="1.4" fill="#FFB3C7"/><ellipse cx="27.5" cy="27" rx="2.2" ry="1.4" fill="#FFB3C7"/><path d="M12 13C13 6 19 2 25 3C30 4 33 7 35 11C32 10 30 11 29 13C24 11 17 11 12 13Z" fill="#3B6FF5" stroke="#1F2A44" stroke-width="2.2" stroke-linejoin="round"/><circle cx="35.5" cy="12" r="2.8" fill="#FFD45C" stroke="#1F2A44" stroke-width="1.8"/></svg>';
  };

  // 기존 TM.mong(color, mood, cls) 호출을 새 룰리로 이어 줍니다
  var MOOD = { sleep: 'sleep', calm: 'calm', smile: 'smile', wow: 'wow', happy: 'happy', worry: 'worry', wink: 'wink' };
  L.fromMong = function (color, mood, cls) { return L.lully({ cap: color === 'lilac' ? 'blue' : color, mood: MOOD[mood] || 'smile', cls: 'mong ' + (cls || '') }); };
})(window);
