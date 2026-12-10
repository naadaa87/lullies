(function () {
  var $ = TM.$, esc = TM.esc, W = TM.WEATHER;
  var TAGS = ['푹 잤어요', '개운해요', '꿈을 꿨어요', '뒤척였어요', '일찍 깼어요', '늦게 잤어요', '낮잠 잤어요', '몸이 무거워요', '설레요', '걱정돼요', '평온해요', '고마워요'];
  var ck = { weather: null, tags: [] };

  /* ── 잠 준비 게이지 (Calm의 sleep readiness처럼 저녁 행동으로 채움) ── */
  var READY = [
    ['caf', '☕', '마지막 카페인은 오후 2시 전에 마셨어요', '/tools/#caffeine'],
    ['light', '💡', '거실과 방 조명을 한 단계 낮췄어요', null],
    ['work', '💼', '업무 메시지와 메일을 닫았어요', null],
    ['worry', '📝', '걱정 하나와 다음 행동 하나를 적었어요', '/stories/play/?id=worry'],
    ['phone', '📱', '휴대폰을 침대에서 먼 곳에 뒀어요', null],
    ['room', '🌡️', '방은 조금 서늘하게, 이불은 포근하게 맞췄어요', null],
    ['wash', '🛁', '미지근한 물로 씻었어요', null],
    ['breath', '🫧', '숨 고르기를 한 번 했어요', '#breath'],
    ['alarm', '⏰', '내일 일어날 시각을 정했어요', '/tools/#bedtime'],
  ];
  var RKEY = 'tm_ready_' + TM.today();
  var ready = {};
  try { ready = JSON.parse(localStorage.getItem(RKEY) || '{}'); } catch (e) {}
  function paintReady() {
    var n = READY.filter(function (r) { return ready[r[0]]; }).length, pct = Math.round((n / READY.length) * 100);
    $('#ready-list').innerHTML = READY.map(function (r) {
      return '<button class="ready-item ' + (ready[r[0]] ? 'on' : '') + '" data-r="' + r[0] + '"><span class="ic">' + r[1] + '</span><span>' + esc(r[2]) + '</span>' + (r[3] ? '<a href="' + r[3] + '" class="go" data-stop="1">도움받기</a>' : '') + '<span class="ck">✓</span></button>';
    }).join('');
    $('#ready-bar').style.width = pct + '%';
    $('#ready-tag').textContent = pct + '%';
    var mood = pct >= 70 ? 'sleep' : pct >= 30 ? 'calm' : 'smile';
    $('#ready-mong').innerHTML = TM.mong(pct >= 70 ? 'night' : 'lilac', mood, pct >= 70 ? 'breathe' : 'bob');
    $('#ready-msg').textContent = pct === 100 ? '완벽해요. 이제 불을 끄고 잠 이야기를 틀어요.' : pct >= 70 ? '거의 다 왔어요. 룰리도 꾸벅꾸벅 졸고 있어요.' : pct >= 30 ? '좋아요, 몸이 밤으로 넘어가고 있어요.' : '하나씩 시작해 볼까요?';
    $('#ready-go').classList.toggle('accent', pct >= 70);
    TM.$$('#ready-list .ready-item').forEach(function (b) {
      b.onclick = function (e) {
        if (e.target.getAttribute('data-stop')) return;
        var k = b.dataset.r; ready[k] = !ready[k];
        try { localStorage.setItem(RKEY, JSON.stringify(ready)); } catch (x) {}
        var before = pct; paintReady();
        if (ready[k]) TM.track('ready_check', k);
        var now = Math.round((READY.filter(function (r) { return ready[r[0]]; }).length / READY.length) * 100);
        if (before < 100 && now === 100) { TM.track('ready_full'); TM.confetti && TM.confetti(); }
      };
    });
  }
  paintReady();
  TM.readyTick = function (k) { if (!ready[k]) { ready[k] = true; try { localStorage.setItem(RKEY, JSON.stringify(ready)); } catch (x) {} paintReady(); } };

  /* ── 아침 하늘(지난밤 기록) ── */
  $('#tags').innerHTML = TAGS.map(function (t) { return '<button class="chip soft" data-t="' + t + '">' + t + '</button>'; }).join('');
  function t2m(t) { if (!t) return null; var p = t.split(':'); return +p[0] * 60 + +p[1]; }
  function dur(m) { var h = Math.floor(m / 60), r = m % 60; return h ? h + '시간' + (r ? ' ' + r + '분' : '') : r + '분'; }
  function sleepMin() {
    var b = t2m($('#s-bed').value), w = t2m($('#s-wake').value);
    if (b == null || w == null) return null;
    var inBed = w - b; if (inBed <= 0) inBed += 1440; if (inBed > 960) return null;
    return { inBed: inBed, sleep: Math.max(0, inBed - (+$('#s-lat').value || 0) - (+$('#s-waso').value || 0)) };
  }
  function paintSum() {
    var r = sleepMin(), el = $('#sleep-sum');
    if (!r) { el.className = 'sleep-sum'; el.textContent = '잠자리에 든 시각과 일어난 시각을 적으면 실제로 잔 시간을 계산해 드려요.'; return; }
    var eff = Math.round((r.sleep / r.inBed) * 100);
    var note = r.sleep >= 420 ? '충분히 잔 밤이에요.' : r.sleep >= 360 ? '조금 모자랐어요. 오늘 밤 15~30분만 일찍 누워 볼까요?' : '많이 모자란 밤이었어요. 오늘은 운전과 중요한 결정을 조심하고, 낮잠은 20분 안쪽으로 짧게.';
    el.className = 'sleep-sum on';
    el.innerHTML = '<b>실제로 잔 시간 약 ' + dur(r.sleep) + '</b><span>누워 있던 시간 ' + dur(r.inBed) + ' · 잠든 비율 ' + eff + '%</span><small>' + note + '</small>';
  }
  ['#s-bed', '#s-wake', '#s-lat', '#s-waso'].forEach(function (id) { $(id).addEventListener('input', paintSum); $(id).addEventListener('change', paintSum); });
  function paint() {
    TM.$$('#weathers .wbtn').forEach(function (b) { b.classList.toggle('on', b.dataset.w === ck.weather); });
    TM.$$('#tags .chip').forEach(function (b) { b.classList.toggle('on', ck.tags.indexOf(b.dataset.t) >= 0); });
    $('#en-val').textContent = ['', '바닥이에요', '조금 무거워요', '반쯤', '가뿐해요', '최고예요'][+$('#energy').value];
  }
  TM.$$('#weathers .wbtn').forEach(function (b) { b.onclick = function () { ck.weather = b.dataset.w; $('#ck-more').classList.remove('hide'); TM.track('checkin_open', ck.weather); paint(); }; });
  TM.$$('#tags .chip').forEach(function (b) { b.onclick = function () { var i = ck.tags.indexOf(b.dataset.t); if (i >= 0) ck.tags.splice(i, 1); else if (ck.tags.length < 5) ck.tags.push(b.dataset.t); paint(); }; });
  $('#energy').oninput = paint; paint();
  var COMFORT = {
    sunny: '개운한 아침이네요. 오늘 일어난 시각을 내일도 지켜 보세요. 리듬은 기상 시각에서 시작돼요.',
    partly: '그럭저럭 괜찮은 아침이에요. 커튼을 열고 10분만 아침 빛을 받아 볼까요?',
    fog: '머리가 멍한 아침이네요. 물 한 잔과 바깥 빛이 안개를 걷어 줘요. 커피는 점심 전까지만.',
    cloudy: '몸이 무거운 날이에요. 오늘 밤은 잠 준비 게이지를 70%까지 채워 봐요.',
    rain: '피곤한 아침이네요. 낮잠이 필요하면 이른 오후 20분 안쪽으로 짧게 자요.',
    storm: '거의 못 잤군요. 오늘은 무리하지 말고 운전은 꼭 조심하세요. 이런 밤이 자주 반복된다면 혼자 견디지 않아도 돼요.',
  };
  $('#ck-save').onclick = function () {
    TM.ready.then(function (d) {
      if (!d.user) return TM.loginPrompt('지난밤 기록은 로그인하면 나만 볼 수 있게 저장돼요');
      var btn = $('#ck-save'); btn.disabled = true;
      var body = { weather: ck.weather, energy: +$('#energy').value, tags: ck.tags, memo: $('#memo').value, bed: $('#s-bed').value, wake: $('#s-wake').value, latency: $('#s-lat').value, wakes: $('#s-wakes').value, waso: $('#s-waso').value, caffeine: $('#s-caf').value };
      TM.api('/api/rest/checkin', { body: body }).then(function (r) {
        btn.disabled = false;
        $('#ck-done').classList.remove('hide');
        $('#ck-done').innerHTML = '<b>' + W[ck.weather][0] + ' ' + (r.updated ? '지난밤 기록을 고쳤어요.' : '지난밤을 기록했어요.') + '</b><br>' + esc(COMFORT[ck.weather]) +
          (r.sleepMin != null ? '<br>🛌 지난밤 약 ' + dur(r.sleepMin) + (r.weekAvg && r.weekN >= 3 ? ' · 최근 7일 평균 ' + dur(r.weekAvg) : '') : '') +
          (r.streak > 1 ? '<br>🔥 ' + r.streak + '일 연속 기록 중이에요.' : '') + ' <a href="/my/#checkins" style="text-decoration:underline">내 기록 보기</a>';
        $('#streak-tag').textContent = r.streak > 1 ? '🔥 ' + r.streak + '일 연속' : '오늘 기록 완료';
        btn.textContent = '지난밤 기록 고치기';
        if (r.help) setTimeout(TM.helpModal, r.reward ? 1600 : 200);
        loadPulse();
      }).catch(function (e) { btn.disabled = false; TM.fail(e); });
    });
  };
  var preW = new URLSearchParams(location.search).get('w');
  if (preW && W[preW]) { ck.weather = preW; $('#ck-more').classList.remove('hide'); paint(); }
  TM.ready.then(function (d) {
    if (!d.user || d.user.status !== 'active') return;
    TM.api('/api/rest/checkin').then(function (r) {
      if (r.streak > 1) $('#streak-tag').textContent = '🔥 ' + r.streak + '일 연속';
      if (r.item) {
        var it = r.item;
        ck.weather = it.weather; ck.tags = it.tags || []; $('#energy').value = it.energy || 3; $('#memo').value = it.memo || '';
        if (it.bed) $('#s-bed').value = it.bed; if (it.wake) $('#s-wake').value = it.wake; if (it.caffeine) $('#s-caf').value = it.caffeine;
        if (it.latency != null) $('#s-lat').value = String(it.latency); if (it.wakes != null) $('#s-wakes').value = String(Math.min(3, it.wakes));
        $('#ck-more').classList.remove('hide'); $('#ck-save').textContent = '지난밤 기록 고치기'; $('#streak-tag').textContent = r.streak > 1 ? '🔥 ' + r.streak + '일 연속' : '오늘 기록 완료'; paint(); paintSum();
      }
    });
  });

  /* ── 잠 소리 (sound.js 엔진 사용) ── */
  var S = TM.Sound, chime = S.chime;
  var mix = {}; // k -> {on, vol, h}
  $('#mixer').innerHTML = S.layers.map(function (l) { return '<div class="layer" data-k="' + l.k + '"><button><span>' + l.e + '</span>' + l.n + '</button><input type="range" class="range" min="0" max="100" value="60" aria-label="' + l.n + ' 소리 크기"></div>'; }).join('');
  var playing = false, played = 0, playTimer = null, soundSent = false, limit = 1200;
  function setLayer(k, on) {
    var el = $('.layer[data-k="' + k + '"]');
    var m = mix[k] || (mix[k] = { vol: +el.querySelector('input').value / 100 });
    m.on = on; el.classList.toggle('on', on);
    if (!playing) return;
    if (on && !m.h) m.h = S.start(k, m.vol);
    if (!on && m.h) { m.h.stop(); m.h = null; }
  }
  TM.$$('.layer').forEach(function (el) {
    var k = el.dataset.k;
    el.querySelector('button').onclick = function () { var on = !(mix[k] && mix[k].on); if (!playing && on) { setLayer(k, true); start(); } else setLayer(k, on); };
    el.querySelector('input').oninput = function () { var m = mix[k] || (mix[k] = {}); m.vol = this.value / 100; if (m.h) m.h.setVol(m.vol); };
  });
  function fmt(s) { return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function start() {
    S.audio(); playing = true; limit = +$('#snd-timer').value;
    if (!Object.keys(mix).some(function (k) { return mix[k].on; })) { setLayer('rain', true); }
    Object.keys(mix).forEach(function (k) { if (mix[k].on && !mix[k].h) mix[k].h = S.start(k, mix[k].vol); });
    S.fadeMaster(0.9, 0.2);
    $('#snd-play').textContent = '⏸ 멈춤'; TM.track('sound_play', Object.keys(mix).filter(function (k) { return mix[k].on; }).join('+'));
    var startAt = played;
    clearInterval(playTimer);
    playTimer = setInterval(function () {
      played++; $('#snd-time').textContent = fmt(played) + (limit ? ' / ' + fmt(limit) : '');
      if (played >= 600 && !soundSent) { soundSent = true; TM.ready.then(function (d) { if (d.user) TM.api('/api/rest/activity', { body: { type: 'sound', value: played } }).catch(function () {}); }); }
      if (limit && played - startAt >= limit) { S.fadeMaster(0, 8); setTimeout(stop, 8200); clearInterval(playTimer); }
    }, 1000);
  }
  function stop() {
    playing = false; clearInterval(playTimer); $('#snd-play').textContent = '▶ 재생';
    Object.keys(mix).forEach(function (k) { var m = mix[k]; if (m.h) { m.h.stop(0.3); m.h = null; } });
  }
  $('#snd-play').onclick = function () { if (playing) stop(); else start(); };
  var PRESETS = [['🌧️ 창가의 빗소리', { rain: 70, wind: 20 }], ['🔥 겨울 오두막', { fire: 70, wind: 30 }], ['🌊 밤바다', { wave: 75, wind: 15 }], ['💧 숲속 개울', { stream: 60, rain: 20 }], ['🎐 사운드 배스', { bowl: 55, wave: 25 }]];
  $('#mix-presets').innerHTML = '<span class="muted" style="font-size:13px;font-weight:700;margin-right:4px">추천 조합</span>' + PRESETS.map(function (p, i) { return '<button class="chip soft" data-p="' + i + '">' + p[0] + '</button>'; }).join('');
  TM.$$('#mix-presets .chip').forEach(function (b) {
    b.onclick = function () {
      var p = PRESETS[+b.dataset.p][1];
      S.layers.forEach(function (l) {
        var el = $('.layer[data-k="' + l.k + '"]'), on = p[l.k] != null;
        if (on) { el.querySelector('input').value = p[l.k]; var m = mix[l.k] || (mix[l.k] = {}); m.vol = p[l.k] / 100; if (m.h) m.h.setVol(m.vol); }
        setLayer(l.k, on);
      });
      if (!playing) start();
      TM.track('sound_preset', b.textContent);
    };
  });

  /* ── 호흡 ── */
  var MODES = {
    calm: { steps: [['들이쉬기', 4, 1], ['내쉬기', 6, 0.62]], desc: '들이쉬기 4초, 내쉬기 6초. 내쉬는 숨을 길게 하면 몸이 쉬는 쪽으로 기울어요.' },
    box: { steps: [['들이쉬기', 4, 1], ['멈추기', 4, 1], ['내쉬기', 4, 0.62], ['멈추기', 4, 0.62]], desc: '넷 세며 들이쉬고, 멈추고, 내쉬고, 멈춰요. 긴장되는 일 앞에서 쓰기 좋아요.' },
    478: { steps: [['들이쉬기', 4, 1], ['멈추기', 7, 1], ['내쉬기', 8, 0.62]], desc: '코로 4초 들이쉬고, 7초 멈추고, 입으로 8초 내쉬어요. 어지러우면 바로 편하게 쉬세요.' },
  };
  var bmode = 'calm', blen = 60, brun = null;
  function segs(id, key, cb) { TM.$$('#' + id + ' button').forEach(function (b) { b.onclick = function () { if (brun) return; TM.$$('#' + id + ' button').forEach(function (x) { x.classList.remove('on'); }); b.classList.add('on'); cb(b.dataset[key]); }; }); }
  segs('br-mode', 'm', function (v) { bmode = v; $('#br-desc').textContent = MODES[v].desc; });
  segs('br-len', 's', function (v) { blen = +v; });
  var ball = $('#ball'), label = $('#br-label');
  function stopBreath(done) {
    clearTimeout(brun && brun.t); clearInterval(brun && brun.c); brun = null;
    ball.style.transitionDuration = '1.2s'; ball.style.transform = 'scale(.7)';
    $('#br-start').textContent = '시작하기';
    label.innerHTML = done ? '잘했어요<small>🌙</small>' : '준비되면<small>시작</small>';
  }
  $('#br-start').onclick = function () {
    if (brun) return stopBreath(false);
    S.audio(); TM.track('breath_start', bmode);
    var steps = MODES[bmode].steps, i = 0, startTs = Date.now();
    brun = {};
    $('#br-start').textContent = '그만하기';
    function step() {
      var el = (Date.now() - startTs) / 1000;
      if (el >= blen - 0.5) {
        stopBreath(true);
        if ($('#br-sound').checked) chime(261.6, 0.25, 5);
        TM.track('breath_done', bmode, Math.round(el));
        TM.ready.then(function (d) {
          if (d.user) TM.api('/api/rest/activity', { body: { type: 'breath', value: Math.round(el) } }).catch(function () {});
          else TM.toast('로그인하면 숨 고르기를 할 때마다 솜을 받아요');
        });
        TM.readyTick('breath');
        return;
      }
      var s = steps[i % steps.length]; i++;
      ball.style.transitionDuration = s[1] + 's'; ball.style.transform = 'scale(' + s[2] + ')';
      if ($('#br-sound').checked && s[0] !== '멈추기') chime(s[0] === '들이쉬기' ? 329.6 : 220, 0.08, 2.5);
      if (navigator.vibrate && s[0] !== '멈추기') try { navigator.vibrate(30); } catch (e) {}
      var left = s[1];
      label.innerHTML = s[0] + '<small>' + left + '</small>';
      clearInterval(brun.c);
      brun.c = setInterval(function () { left--; if (left > 0) label.innerHTML = s[0] + '<small>' + left + '</small>'; }, 1000);
      brun.t = setTimeout(step, s[1] * 1000);
    }
    step();
  };
  if (location.hash === '#breath' && /from=orb/.test(location.search)) setTimeout(function () { $('#br-start').click(); }, 600);

  /* ── 잠 카드 ── */
  var flip = $('#flip'), cardIdx = -1;
  function draw() {
    var cards = window.TM_CARDS; var n; do { n = Math.floor(Math.random() * cards.length); } while (n === cardIdx && cards.length > 1); cardIdx = n;
    $('#c-kind').textContent = cards[n][0]; $('#c-text').textContent = cards[n][1];
    flip.classList.add('flipped'); TM.track('card_draw', 'rest', n);
    TM.ready.then(function (d) { if (d.user) TM.api('/api/rest/activity', { body: { type: 'card', value: n } }).catch(function () {}); });
  }
  flip.querySelector('.front').onclick = draw;
  $('#c-again').onclick = function () { if (!flip.classList.contains('flipped')) return draw(); flip.classList.remove('flipped'); setTimeout(draw, 500); };
  $('#c-share').onclick = function () { if (cardIdx < 0) return TM.toast('먼저 카드를 뽑아 주세요'); location.href = '/community/write/?board=line&text=' + encodeURIComponent('[' + window.TM_CARDS[cardIdx][1] + '] '); };

  /* ── 오늘 현황 ── */
  function loadPulse() {
    TM.api('/api/rest/pulse').then(function (p) {
      $('#pulse').innerHTML = '<div class="stats" style="grid-template-columns:repeat(3,1fr)"><div class="stat"><small>아침 하늘</small><b>' + TM.num(p.checkins) + '</b></div><div class="stat"><small>숨 고르기</small><b>' + TM.num(p.breaths) + '</b></div><div class="stat"><small>' + (p.avgSleep ? '오늘 평균 수면' : '활동한 사람') + '</small><b>' + (p.avgSleep ? Math.floor(p.avgSleep / 60) + '시간 ' + (p.avgSleep % 60) + '분' : TM.num(p.active)) + '</b></div></div>' +
        (p.weather ? '<p style="font-weight:700;margin-top:14px">오늘의 하늘</p>' + TM.skyBar(p.weather) : '<p class="muted" style="font-size:13px;margin-top:12px">아침 하늘이 다섯 개 이상 모이면 오늘의 하늘을 보여 드려요.</p>');
    }).catch(function () {});
  }
  loadPulse();
})();
