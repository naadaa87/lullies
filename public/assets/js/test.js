/* 룰리즈 잠 유형 테스트: 시간·리듬·잠들기·이어 자기·낮 컨디션 다섯 방향으로 나의 구름을 찾음 */
(function () {
  var $ = TM.$, esc = TM.esc;
  var Q = [
    { id: 'q1', axis: 'T', t: '평일에 실제로 자는 시간은 대략 얼마인가요?', o: ['7시간 이상', '6~7시간', '5~6시간', '5시간 미만'] },
    { id: 'q2', axis: 'T', t: '퇴근, 돌봄, 공부를 모두 마치고 나면 잘 시간이 충분히 남나요?', o: ['넉넉하게 남아요', '대체로 남아요', '자주 모자라요', '거의 항상 모자라요'] },
    { id: 'q3', axis: 'R', t: '쉬는 날에는 평일보다 얼마나 늦게 일어나나요?', o: ['1시간 이내', '1~2시간', '2~3시간', '3시간 넘게'] },
    { id: 'q4', axis: 'R', t: '자연스럽게 졸리기 시작하는 시각은 언제쯤인가요?', o: ['밤 11시 전', '밤 11시~자정', '자정~새벽 1시', '새벽 1시 이후'] },
    { id: 'q5', axis: 'R', t: '잠드는 시각이 날마다 얼마나 들쭉날쭉한가요?', o: ['거의 일정해요', '가끔 달라요', '자주 달라요', '매번 달라요'] },
    { id: 'q6', axis: 'M', t: '누운 뒤 잠들기까지 보통 얼마나 걸리나요?', o: ['15분 이내', '15~30분', '30분~1시간', '1시간 넘게'] },
    { id: 'q7', axis: 'M', t: '누우면 내일 일이나 걱정이 떠올라 정신이 또렷해지나요?', o: ['거의 없어요', '가끔 그래요', '자주 그래요', '거의 매일 그래요'] },
    { id: 'q8', axis: 'C', t: '밤중에 깨는 일은 어느 정도인가요?', o: ['거의 깨지 않아요', '한 번쯤 깨요', '두세 번 깨요', '네 번 넘게, 또는 깨면 30분 넘게 못 자요'] },
    { id: 'q9', axis: 'C', t: '원하는 시각보다 일찍 깨서 다시 잠들지 못하는 날이 있나요?', o: ['거의 없어요', '일주일에 한 번쯤', '일주일에 두세 번', '거의 매일'] },
    { id: 'q10', axis: 'D', t: '오후에 앉아서 글을 읽거나 회의할 때 졸음이 오나요?', o: ['거의 없어요', '가끔 졸려요', '자주 졸려요', '참기 힘들 때가 많아요'] },
    { id: 'q11', axis: 'D', t: '아침에 일어났을 때 몸은 어떤가요?', o: ['대체로 개운해요', '그럭저럭 괜찮아요', '무거운 날이 많아요', '일어나기가 매우 힘들어요'] },
    { id: 'q12', axis: 'X', t: '하루 중 마지막 카페인(커피, 차, 에너지음료)은 보통 언제인가요?', o: ['안 마시거나 오전에만', '점심 무렵', '오후 3~5시', '저녁 이후'] },
    { id: 'sit', axis: 'S', t: '지금 내 상황과 가장 가까운 것을 골라 주세요.', o: ['특별히 해당 없음', '교대·야간 근무를 해요', '밤에 아이나 가족을 돌봐요', '수험생이거나 수험생 가족이에요', '열감·식은땀으로 깰 때가 있어요', '60세 이상이에요'] },
    { id: 'flags', axis: 'F', multi: true, t: '최근 몇 달 사이 해당하는 것이 있으면 모두 골라 주세요. 없으면 그냥 넘어가세요.', o: [
      '자는 동안 코를 골다 숨이 멎었다가 몰아쉰다는 말을 들었어요',
      '운전 중이나 대화 중에 나도 모르게 졸았던 적이 있어요',
      '웃거나 놀랄 때 힘이 빠지거나, 자다가 팔다리를 크게 휘두른다는 말을 들었어요',
      '2주 넘게 기분이 가라앉고, 즐기던 일에도 흥미가 줄었어요'] }
  ];
  var AXIS = { T: '잘 시간', R: '리듬', M: '잠들기', C: '이어 자기', D: '낮 컨디션', X: '생활 습관', S: '내 상황', F: '확인할 신호' };
  var KEY = { T: 'scatter', R: 'sunset', M: 'puffy', C: 'feather', D: 'fog', OK: 'cotton' };
  var SIT = [null,
    { t: '교대·야간 근무를 한다면', d: '퇴근 뒤 주된 수면 시각을 일정하게 잡고, 방을 어둡고 조용하게 만드는 것부터 시작하세요. 퇴근길에 졸리면 직접 운전하지 마세요.', link: ['교대근무자 수면 설계 모임', '/programs/?category=reset'], tool: ['야간 근무 수면표 만들기', '/tools/#shift'] },
    { t: '밤에 아이나 가족을 돌본다면', d: '"일찍 자자"는 약속보다 누가 언제 쉬는지 정하는 교대표가 먼저예요. 돌 전 아기는 등을 대고, 단단하고 평평한 별도 잠자리에 재워 주세요.', link: ['아이 잠 루틴 부모 클래스', '/programs/?category=family'], tool: ['아이와 듣는 잠 이야기', '/stories/play/?id=kids'] },
    { t: '수험생이거나 수험생 가족이라면', d: '첫 수업 시각에서 거꾸로 계산해 보세요. 사춘기에는 졸음이 늦게 오는 편이라, 귀가와 숙제 시각부터 함께 조정해야 해요.', link: ['14일 잠 리셋', '/programs/?category=reset'], tool: ['취침 시각 거꾸로 계산', '/tools/#bedtime'] },
    { t: '열감·식은땀으로 깬다면', d: '깬 시각 옆에 열감이 있었는지 적어 두면 진료 때 설명하기 쉬워요. 이불은 얇게 여러 겹 덮고 여분의 잠옷을 손 닿는 곳에 두세요.', link: ['열이 올라 깼을 때 듣는 안내', '/stories/play/?id=cool'], tool: ['14일 수면일지', '/diary/'] },
    { t: '60세 이상이라면', d: '저녁 일찍 졸리고 새벽에 깨는 일은 흔해요. 다만 낮 활동이 어려울 만큼 졸리면 통증, 복용약, 밤중 화장실, 수면무호흡도 함께 살펴야 해요. 밤에 걷는 길의 전선과 매트도 치워 주세요.', link: ['잠 고민 4주 소모임', '/programs/?category=talk'], tool: ['14일 수면일지', '/diary/'] }
  ];
  var FLAG = [
    '숨이 멎는 모습이 반복된다면 수면무호흡 평가가 필요할 수 있어요. 이비인후과나 수면센터에서 상담하세요.',
    '운전 중 졸음은 기다릴 문제가 아니에요. 졸리면 바로 안전한 곳에 차를 세우고, 반복된다면 진료를 받으세요.',
    '이런 증상은 신경과나 수면센터에서 확인이 필요해요. 곁에서 본 사람의 설명을 함께 가져가세요.',
    '기분 변화가 2주 넘게 이어져 일상이 힘들다면 정신건강의학과 상담을 권해요. 위급하다고 느끼면 109(자살예방상담) 또는 119로 바로 연락하세요.'
  ];
  var MED = { scatter: ['winddown', 'nap20'], sunset: ['wake', 'plan'], puffy: ['worry', 'breath46'], feather: ['sos', 'bodyscan'], fog: ['afternoon', 'nap20'], cotton: ['story_train', 'story_bakery'] };
  var CAT = { online: '온라인', reset: '수면 습관', sound: '눕는 모임', nap: '낮잠 라운지', body: '몸 풀기', family: '가족·아이', talk: '대화' };

  var root = $('#quiz'), types, st = { i: 0, a: {} };
  var preset = $('#test-root').dataset.preset;
  TM.data('types').then(function (t) {
    types = t;
    if (preset && types[preset]) showResult({ key: preset }, true);
  });
  $('#start').onclick = function () { TM.track('test_start'); st = { i: 0, a: {} }; ask(); };

  function ask() {
    var q = Q[st.i];
    var opts = q.o.map(function (o, k) {
      var on = q.multi ? (st.a[q.id] || []).indexOf(k) >= 0 : st.a[q.id] === k;
      return '<button class="opt ' + (on ? 'on' : '') + '" data-k="' + k + '">' + esc(o) + '</button>';
    }).join('');
    root.innerHTML = '<div class="qprog"><span>' + (st.i + 1) + ' / ' + Q.length + ' · ' + AXIS[q.axis] + '</span><div class="bar"><i style="width:' + (st.i / Q.length) * 100 + '%"></i></div>' + (st.i ? '<button class="btn xs ghost" id="back">이전</button>' : '') + '</div>' +
      '<h2>' + esc(q.t) + '</h2><div class="opts">' + opts + '</div>' +
      (q.multi ? '<div class="row" style="justify-content:center;margin-top:18px"><button class="btn" id="next">' + ((st.a.flags || []).length ? '결과 보기' : '해당 없음, 결과 보기') + '</button></div><p class="muted center" style="font-size:13px;margin-top:10px">여러 개를 고를 수 있어요. 고른 답은 이 기기 밖으로 보내지 않아요.</p>' : '');
    TM.$$('.opt', root).forEach(function (b) {
      b.onclick = function () {
        var k = +b.dataset.k;
        if (q.multi) {
          var arr = st.a[q.id] || (st.a[q.id] = []), at = arr.indexOf(k);
          if (at >= 0) arr.splice(at, 1); else arr.push(k);
          b.classList.toggle('on'); $('#next').textContent = arr.length ? '결과 보기' : '해당 없음, 결과 보기';
          return;
        }
        st.a[q.id] = k; b.classList.add('on');
        setTimeout(function () { st.i++; ask(); }, 180);
      };
    });
    var bk = $('#back'); if (bk) bk.onclick = function () { st.i--; ask(); };
    var nx = $('#next'); if (nx) nx.onclick = finish;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function score() {
    var v = function (k) { return st.a[k] || 0; };
    return { T: (v('q1') + v('q2')) / 6, R: (v('q3') + v('q4') + v('q5')) / 9, M: (v('q6') + v('q7')) / 6, C: (v('q8') + v('q9')) / 6, D: (v('q10') + v('q11')) / 6 };
  }
  function pick(s, flags) {
    var best = 'OK', bv = 0.34;
    ['D', 'T', 'R', 'M', 'C'].forEach(function (k) { if (s[k] > bv + 0.001) { bv = s[k]; best = k; } });
    if (flags.indexOf(1) >= 0 || s.D >= 0.67) best = 'D';
    return KEY[best];
  }
  function finish() {
    var s = score(), flags = st.a.flags || [];
    var key = pick(s, flags);
    var res = { key: key, s: s, sit: st.a.sit || 0, flags: flags, caf: st.a.q12 || 0 };
    try { localStorage.setItem('tm_sleep_test', JSON.stringify(res)); } catch (e) {}
    TM.track('test_done', key);
    root.innerHTML = '<div class="center" style="padding:60px 0"><div style="width:110px;margin:0 auto">' + TM.mong('sky', 'sleep', 'bob') + '</div><p class="muted" style="margin-top:14px">나의 구름을 찾는 중…</p></div>';
    setTimeout(function () {
      showResult(res, false);
      TM.ready.then(function (d) { if (d.user) TM.api('/api/rest/activity', { body: { type: 'test', value: key } }).catch(function () {}); });
    }, 1200);
  }
  function level(x) { return x < 0.34 ? ['안정', 'var(--ok)'] : x < 0.67 ? ['살펴볼 만해요', 'var(--gold)'] : ['먼저 손댈 곳', 'var(--accent-d)']; }

  function showResult(res, isShared) {
    var key = res.key, t = types[key], m = types[t.match];
    var url = location.origin + '/test/r/' + key + '/';
    if (!isShared) history.replaceState(null, '', '/test/r/' + key + '/');
    var html = (isShared ? '<p class="center muted" style="margin-bottom:12px">친구가 공유한 결과예요</p>' : '') +
      '<div class="result-card c-' + t.color + '"><div class="big">' + t.emoji + '</div><p style="font-weight:700;margin-top:14px">' + (isShared ? '이 사람의 잠 유형은' : '나의 잠 유형은') + '</p><h2>' + esc(t.name) + '</h2><p style="font-size:17px;font-weight:600">' + esc(t.short) + '</p></div>' +
      '<div class="card" style="margin-top:16px"><p class="prose">' + esc(t.desc) + '</p></div>';
    if (res.s) {
      var axes = [['잘 시간', res.s.T], ['리듬', res.s.R], ['잠들기', res.s.M], ['이어 자기', res.s.C], ['낮 컨디션', res.s.D]];
      html += '<div class="card" style="margin-top:16px"><h3>다섯 방향으로 본 내 잠</h3><div class="axes">' + axes.map(function (x) {
        var lv = level(x[1]);
        return '<div class="axis"><span>' + x[0] + '</span><div class="bar"><i style="width:' + Math.max(6, Math.round(x[1] * 100)) + '%;background:' + lv[1] + '"></i></div><b style="color:' + lv[1] + '">' + lv[0] + '</b></div>';
      }).join('') + '</div><p class="muted" style="font-size:13px;margin-top:8px">막대가 길수록 먼저 살펴볼 곳이에요. 질환이 있다는 뜻은 아니에요.</p></div>';
    }
    html += '<div class="grid g2" style="margin-top:16px"><div class="card" style="background:var(--brand-tt)"><span class="eyebrow">이번 주 첫 실험</span><p style="margin-top:6px">' + esc(t.first) + '</p></div>' +
      '<div class="card"><span class="eyebrow">일지에 꼭 적을 것</span><p style="margin-top:6px">' + esc(t.record) + '</p></div></div>' +
      '<div class="grid g2" style="margin-top:16px"><div class="card"><h3>이런 습관이 잘 맞아요</h3><ul style="margin:10px 0 0;padding-left:20px;color:var(--ink2)">' + t.good.map(function (g) { return '<li style="margin:6px 0">' + esc(g) + '</li>'; }).join('') + '</ul></div>' +
      '<div class="card"><h3>이것만 조심해요</h3><p style="margin-top:10px;color:var(--ink2)">' + esc(t.care) + '</p><p style="margin-top:14px;font-size:14px"><b>잘 맞는 잠 메이트</b> ' + m.emoji + ' ' + esc(m.name) + '<br><span class="muted">' + esc(t.matchWhy) + '</span></p></div></div>';
    if (!isShared && res.caf >= 2 && key !== 'cotton') html += '<div class="notice-box" style="margin-top:16px">마지막 카페인이 오후 3시 이후라면 그 잔을 점심 무렵으로 옮겨 보는 것도 좋은 첫 실험이에요. <a href="/tools/#caffeine" style="text-decoration:underline;font-weight:700">카페인 잔량 계산하기</a></div>';
    var sit = SIT[res.sit];
    if (sit && !isShared) html += '<div class="card" style="margin-top:16px;border-color:transparent;background:var(--sun)"><h3>' + esc(sit.t) + '</h3><p style="margin-top:8px;color:var(--ink2)">' + esc(sit.d) + '</p><div class="row" style="margin-top:12px"><a class="btn sm" href="' + sit.link[1] + '">' + esc(sit.link[0]) + '</a>' + (sit.tool ? '<a class="btn sm ghost" href="' + sit.tool[1] + '">' + esc(sit.tool[0]) + '</a>' : '') + '</div></div>';
    if (res.flags && res.flags.length && !isShared) html += '<div class="notice-box warn" style="margin-top:16px"><b>기록을 다 채우기 전에 진료를 먼저 권해요</b><ul style="margin:8px 0 0;padding-left:18px">' + res.flags.map(function (f) { return '<li style="margin:4px 0">' + esc(FLAG[f]) + '</li>'; }).join('') + '</ul><a href="/library/#where" style="text-decoration:underline;font-weight:700;display:inline-block;margin-top:6px">증상별 상담 진료과 보기</a></div>';
    html += '<div class="card" style="margin-top:16px;display:flex;gap:14px;align-items:center;flex-wrap:wrap"><div style="flex:1;min-width:200px"><b>추천 프로그램</b><p class="muted" style="font-size:14px">' + esc(t.name) + '에게 잘 맞는 ' + esc(CAT[t.cls] || '') + ' 프로그램을 모았어요.</p></div><a class="btn sm" href="/programs/?category=' + t.cls + '" data-track="test:to-class">보러 가기</a></div>' +
      '<div class="card" style="margin-top:12px"><b>어울리는 잠 이야기</b><div class="medlist" id="t-med" style="margin-top:10px"></div></div>' +
      '<div class="row" style="justify-content:center;margin-top:24px">' + (isShared ? '<a class="btn" href="/test/" data-track="test:shared-start">나도 해 보기</a>' : '<a class="btn" href="/diary/?from=test" data-track="test:to-diary">이 결과로 14일 일지 시작</a><button class="btn soft" id="share">결과 공유하기</button><a class="btn ghost" href="/test/">다시 하기</a>') + '</div>' +
      '<div class="center" style="margin-top:20px;font-size:28px">' + Object.keys(types).map(function (k) { return '<a href="/test/r/' + k + '/" title="' + esc(types[k].name) + '" style="opacity:' + (k === key ? 1 : 0.35) + ';margin:0 4px">' + types[k].emoji + '</a>'; }).join('') + '</div>' +
      '<p class="muted center" style="font-size:13px;margin-top:14px">이 테스트는 생활 습관을 돌아보기 위한 도구이며 의학적 진단이 아니에요.</p>';
    root.innerHTML = html;
    TM.data('meditations').then(function (md) { var el = $('#t-med'); if (!el) return; el.innerHTML = (MED[key] || []).map(function (id) { var x = md.items.filter(function (i) { return i.id === id; })[0]; return x ? TM.medCard(x) : ''; }).join(''); });
    var s = $('#share'); if (s) s.onclick = function () { TM.share('나의 잠 유형은 ' + t.name, t.emoji + ' ' + t.short + ' 나는 어떤 구름일까?', url); };
    if (!isShared) TM.confetti();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
})();
