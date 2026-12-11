(function () {
  var $ = TM.$, esc = TM.esc;
  var W = TM.WEATHER;
  var BOARD = TM.BOARDS;
  var COMFORT = {
    sunny: '개운한 아침이네요! 오늘 일어난 시각을 기억해 두면 내일도 쉽게 맞출 수 있어요.',
    partly: '그럭저럭 괜찮은 아침이에요. 커튼을 열고 아침 빛부터 받아 볼까요?',
    fog: '머리가 멍한 아침이네요. 물 한 잔과 바깥 빛 10분이면 안개가 조금 걷혀요.',
    cloudy: '몸이 무거운 날이에요. 오늘 밤은 평소보다 30분만 일찍 불을 꺼 봐요.',
    rain: '피곤한 아침이네요. 낮잠이 필요하면 이른 오후 20분 안쪽으로 짧게 자요.',
    storm: '거의 못 잤군요. 오늘은 무리하지 말고, 운전은 꼭 조심하세요.',
  };


  /* 시간에 맞춘 인사와 룰리 표정 */
  var hr = new Date().getHours(), slot = hr >= 5 && hr < 11 ? 'morning' : hr >= 11 && hr < 18 ? 'day' : 'night';
  var DOW = ['일', '월', '화', '수', '목', '금', '토'][new Date().getDay()];
  $('#h-when').textContent = ({ morning: DOW + '요일 아침, 잘 잤어요?', day: DOW + '요일 오후, 리듬 지키는 중', night: DOW + '요일 밤, 오늘도 수고했어요' })[slot];
  var art = $('.h-lully');
  if (art && window.LULLY) art.removeAttribute('data-lully'), art.innerHTML = LULLY.lully({ mood: slot === 'night' ? 'sleep' : slot === 'morning' ? 'wow' : 'happy', prop: slot === 'morning' ? 'star' : null, cls: slot === 'night' ? 'breathe' : 'bob' });

  /* 기상 시각으로 거꾸로 계산하는 잠자리 시각 */
  var pad = function (n) { return (n < 10 ? '0' : '') + n; };
  var sel = $('#h-wake'), saved = '07:00';
  try { saved = localStorage.getItem('lly_wake') || saved; } catch (e) {}
  var opts = '';
  for (var m = 300; m <= 660; m += 30) { var v = pad(Math.floor(m / 60)) + ':' + pad(m % 60); opts += '<option value="' + v + '"' + (v === saved ? ' selected' : '') + '>' + v + '</option>'; }
  sel.innerHTML = opts;
  function calc() {
    var p = sel.value.split(':'), wake = +p[0] * 60 + +p[1];
    var out = [6, 5, 4].map(function (c) { var t = (wake - c * 90 - 15 + 1440) % 1440; return { c: c, t: pad(Math.floor(t / 60)) + ':' + pad(t % 60), h: c * 1.5 }; });
    $('#h-times').innerHTML = out.map(function (o) { return '<span class="' + (o.c === 5 ? 'best' : '') + '"><b>' + o.t + '</b>' + o.h + '시간 잠' + '</span>'; }).join('');
    if (slot !== 'morning') $('#h-bubble').textContent = '오늘 밤 ' + out[1].t + '에 같이 불 꺼요';
    try { localStorage.setItem('lly_wake', sel.value); } catch (e) {}
  }
  sel.onchange = function () { calc(); TM.track('home_calc', sel.value); };
  calc();
  if (slot === 'morning') $('#h-bubble').textContent = '좋은 아침! 지난밤은 어땠어요?';

  /* 야간 모드 안내 */
  function nightCopy() {
    var night = document.documentElement.getAttribute('data-theme') === 'night';
    $('#h-night-title').textContent = night ? '야간 모드로 보고 있어요' : '침대에서 보고 있나요? 야간 모드로 바꿔요';
    $('#h-night-sub').textContent = night ? '밝은 화면이 필요하면 눌러서 기본 모드로 돌아가요' : '자동으로 두면 밤 9시부터 아침 6시까지 알아서 어두워져요';
    var t = $('#h-tip-night em'); if (t) t.textContent = night ? '기본 모드로 돌아가기' : '야간 모드 켜기';
  }
  function toggleNight() { var night = document.documentElement.getAttribute('data-theme') === 'night'; TM.setTheme(night ? 'day' : 'night'); }
  $('#h-night-tip').onclick = toggleNight; $('#h-tip-night').onclick = toggleNight;
  document.addEventListener('lly:theme', nightCopy); nightCopy();

  /* 프로그램 후기 */
  TM.api('/api/community/posts?board=review&size=3').then(function (d) {
    var items = (d.items || []).slice(0, 3);
    $('#reviews').innerHTML = items.length ? items.map(function (p) {
      return '<a class="h-review" href="/community/post/?id=' + p.id + '">' + (p.classTitle ? '<span class="tag brand" style="align-self:flex-start">' + esc(p.classTitle) + '</span>' : '') + '<h3>' + esc(p.title || '참여 후기') + '</h3><p>' + esc(p.snippet || '') + '</p><span class="who">' + esc(p.author ? p.author.nickname : '') + ' · ' + TM.ago(p.createdAt) + ' · 토닥 ' + (p.todak || 0) + '</span></a>';
    }).join('') : '<div class="h-review-empty"><div data-lully="happy"></div><div><b style="font-size:17px">첫 후기를 기다리고 있어요</b><p class="muted" style="margin-top:4px">체험·모임에 참여했다면 커뮤니티 \'프로그램 후기\'에 이야기를 남겨 주세요. 다음 사람에게 큰 도움이 돼요.</p><a class="btn sm" href="/community/write/?board=review" style="margin-top:12px">후기 쓰기</a></div></div>';
    TM.$$('#reviews [data-lully]').forEach(function (el) { el.removeAttribute('data-lully'); el.innerHTML = LULLY.lully({ mood: 'happy', prop: 'star' }); });
  }).catch(function () { $('#reviews').innerHTML = ''; });
  // 히어로: 아침 하늘 고르기 → 어울리는 잠 이야기 추천
  $('#moods').innerHTML = Object.keys(W).map(function (k) { return '<button data-w="' + k + '" data-track="home:mood-' + k + '"><span>' + W[k][0] + '</span>' + W[k][1] + '</button>'; }).join('');
  TM.data('meditations').then(function (md) {
    var by = {}; md.items.forEach(function (m) { by[m.id] = m; });
    var picks = TM.medPicks(md.items), now = TM.slotNow();
    $('#med3').innerHTML = ['morning', 'day', 'night'].map(function (s) { return TM.slotCard(s, picks[s], s === now); }).join('');
    TM.$$('#moods button').forEach(function (b) {
      b.onclick = function () {
        var w = b.dataset.w, recs = TM.MOOD_MED[w].map(function (id) { return by[id]; });
        TM.modal('<div class="center"><div style="font-size:54px;line-height:1.2">' + W[w][0] + '</div><h2>' + W[w][1] + '</h2><p class="muted" style="margin-bottom:16px">' + esc(COMFORT[w]) + '</p></div>' +
          '<p style="font-weight:800;font-size:14px;margin-bottom:8px">지금 어울리는 잠 이야기</p><div style="display:grid;gap:8px">' + recs.map(function (m) { return TM.medCard(m); }).join('') + '</div>' +
          (w === 'storm' ? '<div class="notice-box warn" style="margin-top:14px">잠 못 드는 밤과 힘든 마음이 오래 이어진다면 <a href="tel:109" style="font-weight:800;text-decoration:underline">109</a>(24시간)에 이야기해 보세요. <a href="/help/" style="text-decoration:underline">도움받을 수 있는 곳</a></div>' : '') +
          '<a class="btn block ghost" style="margin-top:14px" href="/tonight/?w=' + w + '#checkin">이 하늘로 지난밤 기록하기</a>');
      };
    });
  });

  TM.api('/api/home').then(function (d) {
    $('#hs-med').textContent = TM.num(d.pulse.meditates);
    $('#hs-checkins').textContent = TM.num(d.pulse.checkins);
    $('#hs-letters').textContent = TM.num(d.lounge && d.lounge.letters || 0);
    $('#rooms').innerHTML = TM.ROOMS.slice(0, 6).map(function (r) { return TM.roomCard(r, d.lounge); }).join('');
    $('#sessions').innerHTML = d.sessions.length ? d.sessions.map(TM.sessionCard).join('') : '<div class="empty"><b>곧 새 일정이 열려요</b>오픈 알림은 프로그램 페이지에서 받을 수 있어요.</div>';
    if (d.pulse.weather) { $('#sky').innerHTML = TM.skyBar(d.pulse.weather); $('#sky-text').textContent = '오늘 ' + d.pulse.checkins + '명이 아침 하늘을 남겼어요.'; }
    else $('#sky').innerHTML = '<p style="font-size:30px;margin:14px 0 4px">☀️ 🌤️ 🌫️ ☁️ 🌧️ ⛈️</p><p class="muted" style="font-size:13px">' + (d.pulse.checkins ? '오늘 ' + d.pulse.checkins + '명이 남겼어요. 다섯 명이 모이면 오늘의 하늘을 보여 드려요.' : '오늘 첫 번째로 아침 하늘을 남겨 보세요.') + '</p>';
    $('#challenges').innerHTML = d.challenges.slice(0, 3).map(function (c) {
      return '<a class="chl" href="/challenges/#c' + c.id + '"><div class="top"><span class="em c-' + esc(c.color) + '">' + esc(c.emoji) + '</span><div><h3>' + esc(c.title) + '</h3><span class="muted" style="font-size:13px">' + c.days + '일 · 완주하면 +' + c.points + ' 솜</span></div></div><span class="tag brand">' + TM.num(c.joined) + '명 참여 중</span></a>';
    }).join('');
    $('#lines').innerHTML = d.lines.length ? d.lines.slice(0, 6).map(function (l) {
      return '<a class="line" href="/community/post/?id=' + l.id + '">' + (l.board === 'diary' ? '<span class="tag brand" style="margin-bottom:8px">💭 꿈 일기</span>' : '<span class="tag" style="margin-bottom:8px">✍️ 굿나잇 한 줄</span>') + '<p>' + esc(l.body) + '</p><div class="foot">' + TM.who(l.author) + '<span>🤲 ' + l.todak + '</span></div></a>';
    }).join('') : '<div class="empty" style="column-span:all"><div data-mong="sun"></div><b>첫 번째 굿나잇 한 줄을 남겨 주세요</b><a class="btn sm" href="/community/?board=line" style="margin-top:10px">굿나잇 한 줄 쓰기</a></div>';
    TM.$$('#lines [data-mong]').forEach(function (el) { el.innerHTML = TM.mong('sun', 'smile', 'bob'); });
    $('#posts').innerHTML = (d.notice ? '<a class="prow pin" href="/community/post/?id=' + d.notice.id + '"><span class="tag brand">공지</span><h3>' + esc(d.notice.title) + '</h3></a>' : '') + (d.posts.length ? d.posts.map(function (p) {
      return '<a class="prow" href="/community/post/?id=' + p.id + '"><span class="tag">' + esc(BOARD[p.board] || '') + '</span><h3>' + esc(p.title) + '</h3><div class="foot">' + TM.who(p.author) + '<span>' + TM.ago(p.createdAt) + '</span><span>🤲 ' + p.todak + '</span><span>💬 ' + p.comments + '</span></div></a>';
    }).join('') : '<div class="prow muted">아직 글이 없어요. 첫 이야기를 들려주세요.</div>');
    $('#ranking').innerHTML = d.ranking.length ? d.ranking.map(function (r) {
      return '<div class="rk"><span class="n">' + (['🥇', '🥈', '🥉'][r.rank - 1] || r.rank) + '</span>' + TM.who(r.user, '<span class="lvn">' + esc(r.user.levelName) + '</span>') + '<span class="v">' + TM.num(r.value) + '</span></div>';
    }).join('') : '<div class="rk muted">이번 주 랭킹이 비어 있어요. 잠 이야기 한 번으로 1등이 될 수도 있어요.</div>';
  }).catch(function () {});

  TM.ready.then(function (d) {
    if (!d.user || !d.missions) return;
    $('#mission-hint').innerHTML = d.missions.bonus ? '오늘 미션을 모두 마쳤어요. 내일 또 만나요 🌙' : '미션을 모두 마치면 보너스 솜 20을 드려요.';
    $('#missions').innerHTML = d.missions.missions.map(function (m) {
      return '<a class="mission ' + (m.done ? 'done' : '') + '" href="' + m.link + '"><span class="ck">' + (m.done ? '✓' : '') + '</span><span>' + esc(m.icon + ' ' + m.title) + '</span>' + (m.done ? '' : '<em>하러 가기</em>') + '</a>';
    }).join('');
  });

  var drawn = false;
  $('#mini-card').addEventListener('click', function () {
    if (drawn) { location.href = '/tonight/#card'; return; }
    drawn = true;
    var c = (window.TM_CARDS || [['질문', '오늘 나를 웃게 한 작은 일은 무엇이었나요?']])[Math.floor(Math.random() * (window.TM_CARDS ? window.TM_CARDS.length : 1))];
    this.style.background = 'var(--surface)'; this.style.color = 'var(--ink)'; this.style.border = '1px solid var(--line)'; this.style.boxShadow = 'none';
    this.innerHTML = '<span><small style="color:var(--brand);font-weight:800">' + esc(c[0]) + '</small><br>' + esc(c[1]) + '<br><small class="muted" style="font-weight:600">더 뽑으려면 오늘 밤으로 →</small></span>';
    TM.track('card_draw', 'home');
  });
})();
