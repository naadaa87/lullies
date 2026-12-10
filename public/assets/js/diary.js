/* 룰리즈 도우미: 이전 오늘잠 스크립트가 쓰던 store/toast/shareLink를 룰리즈 공용 함수로 연결 */
window.store = window.store || {
  get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
};
window.toast = function (m) { TM.toast(m); };
window.shareLink = function (title, text, url) { TM.share(title, text, url); };
// 룰리즈 — 14일 수면일지 (기록은 이 브라우저에만 저장)
(function () {
  var app = document.getElementById('diaryApp');
  if (!app) return;
  var KEY = 'os_diary';
  var DAYS = ['일', '월', '화', '수', '목', '금', '토'];
  var CHANGES = [
    '오후 커피를 점심 무렵으로 옮기기',
    '밤 업무 채팅을 끝내는 시각 정하기',
    '출근길 일부를 바깥에서 걷기(아침 빛)',
    '쉬는 날에도 평소 기상 시각에서 1시간 안에 일어나기',
    '휴대전화를 손 닿지 않는 곳에서 충전하기',
    '낮잠은 이른 오후 20분 이내로 하기',
    '저녁 식사를 조금 앞당기기',
    '베개 높이에서 빛이 새는 곳 가리기',
    '저녁에 걱정과 다음 행동 한 가지 적기'
  ];
  var REASONS = ['화장실', '통증·불편', '소리', '더위·추위', '걱정·생각', '아이·가족', '잘 모르겠음'];

  var data = store.get(KEY, null);
  var params = new URLSearchParams(location.search);

  // ---------- 날짜·시간 도우미 ----------
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function parseYmd(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(s, n) { var d = parseYmd(s); d.setDate(d.getDate() + n); return ymd(d); }
  function dayIndex(s) { return Math.round((parseYmd(s) - parseYmd(data.start)) / 864e5); }
  function label(s) { var d = parseYmd(s); return (d.getMonth() + 1) + '/' + d.getDate() + ' (' + DAYS[d.getDay()] + ')'; }
  function t2m(t) { if (!t) return null; var p = t.split(':'); return (+p[0]) * 60 + (+p[1]); }
  function m2t(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function dur(m) { if (m == null || isNaN(m)) return '-'; m = Math.round(m); var h = Math.floor(m / 60), r = m % 60; return h ? (h + '시간' + (r ? ' ' + r + '분' : '')) : (r + '분'); }
  function short(m) { if (m == null) return '+'; m = Math.round(m); return Math.floor(m / 60) + ':' + pad(m % 60); }
  function num(v) { var n = parseFloat(v); return isNaN(n) ? 0 : n; }
  function avg(a) { return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function save() { store.set(KEY, data); }

  // ---------- 하루 계산 ----------
  // 순서대로 시간을 이어 붙여 자정을 넘는 잠과 낮잠을 모두 처리합니다.
  function compute(e) {
    if (!e || !e.tryAt || !e.finalWake) return null;
    var seq = [], base = null;
    function push(v) { if (v == null) return null; if (base == null) { base = v; } else { while (v < base) v += 1440; base = v; } return v; }
    var inBed = push(t2m(e.inBed));
    var tryAt = push(t2m(e.tryAt));
    var wake = push(t2m(e.finalWake));
    var outBed = push(t2m(e.outBed));
    var lat = num(e.latency), waso = num(e.waso);
    var opp = wake - tryAt;
    var actual = Math.max(0, opp - lat - waso);
    var bed = (inBed != null && outBed != null) ? outBed - inBed : null;
    var onset = tryAt + lat;
    var mid = onset + (wake - onset) / 2;
    return { opp: opp, actual: actual, bed: bed, eff: bed ? actual / bed : null, lat: lat, waso: waso,
      onset: onset, wake: wake, mid: mid % 1440, rel: function (m) { return (((m - 1080) % 1440) + 1440) % 1440; } };
  }

  // ---------- 화면 ----------
  function render() {
    if (!data) return renderSetup();
    var todayIdx = dayIndex(ymd(new Date()));
    var entries = data.entries || {};
    var filled = Object.keys(entries).filter(function (k) { var i = dayIndex(k); return i >= 0 && i < 14; });
    var html = '';
    if (data.demo) {
      html += '<div class="callout dawn"><p class="mb-0"><b>예시 데이터로 보고 있습니다.</b> 실제로 시작하려면 아래 "모두 지우기"를 누른 뒤 시작일을 정하세요.</p></div>';
    }
    var testRes = store.get('tm_sleep_test', null);
    if (testRes && params.get('from') === 'test') {
      html += '<div class="callout mt-16"><p class="mb-0">테스트 결과를 바탕으로 시작합니다. <a class="link" href="/test/r/' + (testRes.key || 'cotton') + '/">결과 다시 보기</a></p></div>';
    }
    var dayNow = Math.min(Math.max(todayIdx + 1, 0), 14);
    html += '<div class="flex between mt-24"><div><span class="eyebrow">' + label(data.start) + ' 시작</span><h2 class="h-lg">' +
      (todayIdx < 0 ? '아직 시작 전입니다' : todayIdx >= 14 ? '14일을 마쳤습니다' : (todayIdx + 1) + '일째') +
      '</h2><p class="muted mt-8 mb-0">기록한 날 ' + filled.length + ' / 14일 · 날짜는 잠을 마치고 일어난 날 기준입니다.</p></div>';
    var targetIdx = Math.min(Math.max(todayIdx, 0), 13);
    html += '<button class="btn" type="button" data-open="' + addDays(data.start, targetIdx) + '">' + (todayIdx >= 0 && todayIdx < 14 ? '오늘 기록하기' : '기록 열기') + '</button></div>';
    html += '<div class="progress mt-16"><i style="width:' + Math.round(filled.length / 14 * 100) + '%"></i></div>';

    // 주별 칸
    [0, 1].forEach(function (w) {
      html += '<h3 class="h-md mt-32" style="margin-bottom:12px">' + (w + 1) + '주차 <span class="muted" style="font-size:15px;font-weight:500">' + (w === 0 ? '평소대로 지낸 일주일' : '한 가지를 바꿔 본 일주일') + '</span></h3><div class="day-grid">';
      for (var i = w * 7; i < w * 7 + 7; i++) {
        var d = addDays(data.start, i), e = entries[d], c = compute(e);
        var cls = 'day' + (e ? ' done' : '') + (i === todayIdx ? ' today' : '') + (e && e.work === 'off' ? ' off' : '');
        html += '<button type="button" class="' + cls + '" data-open="' + d + '" aria-label="' + (i + 1) + '일째 ' + label(d) + (e ? ' 기록 있음' : ' 기록 없음') + '">' +
          '<span class="d">' + (i + 1) + '일 · ' + label(d) + '</span><span class="h">' + (c ? short(c.actual) : (e ? '…' : '+')) + '</span>' +
          '<span class="s">' + (e ? (e.work === 'off' ? '휴일' : '근무일') + (e.sleepy != null && e.sleepy !== '' ? ' · 졸림 ' + e.sleepy : '') : '기록하기') + '</span></button>';
      }
      html += '</div>';
      if (w === 0) html += changeBox(filled.length, todayIdx);
    });

    // 위험 신호
    var flagged = filled.filter(function (k) { return entries[k].flagApnea || entries[k].flagDrive; });
    if (flagged.length) {
      html += '<div class="callout warn mt-24"><h3>기록을 다 채우기 전에 진료를 권합니다</h3><p>숨 멎음이나 운전·대화 중 졸음을 기록한 날이 ' + flagged.length + '일 있습니다. 졸린 상태에서는 운전과 위험한 작업을 피하고, 이 일지를 가지고 진료를 받아 보세요.</p><a class="link" href="/library/#where">증상별 상담 진료과 보기</a></div>';
    }

    // 요약·그래프·리포트
    if (filled.length) {
      html += summaryHtml();
      html += timelineHtml();
    }
    html += reportHtml(filled.length);
    html += dataTools();
    app.innerHTML = html;
    bind();
  }

  function changeBox(n, todayIdx) {
    var ready = n >= 5 || todayIdx >= 6;
    var opts = CHANGES.map(function (c) { return '<option' + (data.change === c ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('');
    var custom = data.change && CHANGES.indexOf(data.change) < 0;
    return '<div class="card ' + (ready ? 'soft' : '') + ' mt-24"><span class="num">7일째에 고르는 한 가지</span>' +
      '<h3>둘째 주에 바꿀 일은 하나만 고릅니다</h3>' +
      '<p class="muted">' + (ready ? '첫 주 기록이 쌓였습니다. 아래 요약을 보고 가장 해볼 만한 것 하나를 고르세요.' : '첫 주는 평소대로 지내며 기록만 합니다. 5일 이상 기록하면 이곳에서 고르면 됩니다.') + '</p>' +
      '<div class="row"><div class="field"><label for="changeSel">바꿀 한 가지</label><select id="changeSel"><option value="">고르세요</option>' + opts + '<option value="__custom"' + (custom ? ' selected' : '') + '>직접 적기</option></select></div>' +
      '<div class="field' + (custom ? '' : ' hide') + '" id="customWrap"><label for="changeCustom">직접 적기</label><input type="text" id="changeCustom" value="' + (custom ? esc(data.change) : '') + '" placeholder="예: 밤 11시에 노트북 닫기"></div></div>' +
      (data.change ? '<p class="mt-16 mb-0">이번 주의 한 가지: <b>' + esc(data.change) + '</b></p>' : '') + '</div>';
  }

  function weekStats(w) {
    var rows = [];
    for (var i = w * 7; i < w * 7 + 7; i++) {
      var d = addDays(data.start, i), e = (data.entries || {})[d], c = compute(e);
      if (e) rows.push({ e: e, c: c });
    }
    var cs = rows.filter(function (r) { return r.c; });
    var work = cs.filter(function (r) { return r.e.work !== 'off'; });
    var off = cs.filter(function (r) { return r.e.work === 'off'; });
    var sleepy = rows.filter(function (r) { return r.e.sleepy !== '' && r.e.sleepy != null; }).map(function (r) { return +r.e.sleepy; });
    var rel = function (m) { return (((m - 1080) % 1440) + 1440) % 1440; };
    var midW = avg(work.map(function (r) { return rel(r.c.mid); }));
    var midO = avg(off.map(function (r) { return rel(r.c.mid); }));
    return {
      n: rows.length,
      actual: avg(cs.map(function (r) { return r.c.actual; })),
      lat: avg(cs.map(function (r) { return r.c.lat; })),
      waso: avg(cs.map(function (r) { return r.c.waso; })),
      oppWork: avg(work.map(function (r) { return r.c.opp; })),
      struggle: cs.filter(function (r) { return r.c.lat >= 30 || r.c.waso >= 30; }).length,
      sleepy: avg(sleepy),
      sleepy3: sleepy.filter(function (x) { return x >= 3; }).length,
      midW: midW, midO: midO,
      sj: (midW != null && midO != null) ? Math.abs(midO - midW) : null
    };
  }

  function summaryHtml() {
    var a = weekStats(0), b = weekStats(1);
    var cur = b.n ? b : a;
    var wk = b.n ? '2주차' : '1주차';
    return '<h3 class="h-md mt-48" style="margin-bottom:12px">' + wk + ' 요약</h3><div class="summary-cards">' +
      '<div class="card"><span>평균 실제 수면</span><b>' + dur(cur.actual) + '</b></div>' +
      '<div class="card"><span>잠들기까지(평균)</span><b>' + dur(cur.lat) + '</b></div>' +
      '<div class="card"><span>밤중에 깨어 있던 시간</span><b>' + dur(cur.waso) + '</b></div>' +
      '<div class="card"><span>낮 졸림(0~3, 평균)</span><b>' + (cur.sleepy == null ? '-' : cur.sleepy.toFixed(1)) + '</b></div></div>' +
      '<p class="src mt-8">실제 수면 = (마지막으로 깬 시각 − 잠을 청한 시각) − 잠들기까지 걸린 시간 − 중간에 깬 총시간. 낮잠은 따로 적습니다.</p>';
  }

  function timelineHtml() {
    var rows = '';
    for (var i = 0; i < 14; i++) {
      var d = addDays(data.start, i), e = (data.entries || {})[d], c = compute(e);
      if (!c) continue;
      var rel = function (m) { return (((m - 1080) % 1440) + 1440) % 1440; };
      var s = rel(c.onset), len = c.wake - c.onset, end = Math.min(1440, s + len);
      var tryRel = rel(c.onset - c.lat);
      rows += '<div class="tl-row"><span>' + (i + 1) + '일 ' + (e.work === 'off' ? '휴' : '') + '</span><div class="tl-track" title="' + m2t(c.onset) + ' ~ ' + m2t(c.wake) + '">' +
        (c.lat ? '<span class="tl-bar" style="left:' + (tryRel / 14.4) + '%;width:' + (c.lat / 14.4) + '%;opacity:.25"></span>' : '') +
        '<span class="tl-bar" style="left:' + (s / 14.4) + '%;width:' + ((end - s) / 14.4) + '%"></span>' +
        '<span class="tl-wake" style="left:calc(' + (end / 14.4) + '% - 3px);width:6px"></span></div></div>';
    }
    if (!rows) return '';
    return '<h3 class="h-md mt-48" style="margin-bottom:6px">잠든 시간대 한눈에 보기</h3><p class="muted">진한 막대는 잠든 뒤 마지막으로 깰 때까지, 옅은 부분은 잠들기까지 걸린 시간입니다. 주황 표시는 마지막으로 깬 시각입니다.</p>' +
      '<div class="card"><div class="timeline">' + rows +
      '<div class="tl-axis"><span></span><div class="ticks"><span>18시</span><span>자정</span><span>6시</span><span>정오</span><span>18시</span></div></div></div></div>';
  }

  function hints(a, b) {
    var all = { n: a.n + b.n };
    var out = [];
    var opp = avg([a.oppWork, b.oppWork].filter(function (x) { return x != null; }));
    if (opp != null && opp < 420) out.push(['근무일에 잠을 청할 수 있던 시간부터 짧았습니다.', '하루 일정에서 가장 자주 잠을 밀어낸 일을 찾아보세요. 옮길 수 있는 일 한 가지와 도와줄 사람을 적습니다.']);
    if (a.struggle + b.struggle >= 3) out.push(['충분히 누웠지만 깨어 있던 날이 여러 번 있었습니다.', '깨어 있던 시간대와 낮의 불편을 함께 적어 두세요. 이런 밤이 주 3회 이상, 3개월 넘게 이어진다면 진료에서 불면 인지행동치료(CBT-I)를 상담할 수 있습니다.']);
    if (a.sleepy3 + b.sleepy3 >= 2) out.push(['뜻하지 않게 졸았던 날이 여러 번 있었습니다.', '졸린 상태에서는 운전과 위험한 작업을 피하세요. 잘 기회가 충분했는데도 졸음이 반복되면 이 일지를 의료진에게 보여 주세요.']);
    if (a.sj != null && a.sj >= 120) out.push(['근무일과 쉬는 날의 수면 중간 시각이 ' + dur(a.sj) + ' 차이 납니다.', '쉬는 날에도 기상 시각을 평소에서 1시간 안으로 맞추고 아침 빛을 받아 보세요. 평일에 부족했던 잠을 채우는 영향도 섞여 있으니 서둘러 체질로 결론 내리지 않습니다.']);
    if (a.n >= 4 && b.n >= 4 && a.actual != null && b.actual != null && Math.abs(b.actual - a.actual) < 15 && Math.abs((b.lat || 0) - (a.lat || 0)) < 10) {
      out.push(['두 주의 차이가 분명하지 않습니다.', '효과가 있었다고 서둘러 결론 내릴 필요가 없습니다. 날씨, 업무, 통증처럼 함께 바뀐 일을 떠올리며 반복된 사실만 추려 보세요.']);
    }
    if (!out.length && all.n >= 7) out.push(['큰 흔들림이 보이지 않습니다.', '지금 리듬이 내 기준선입니다. 컨디션이 달라지면 이 기록과 비교해 보세요.']);
    return out;
  }

  function reportHtml(n) {
    var a = weekStats(0), b = weekStats(1);
    var s = data.sentences || {};
    var struggle = a.struggle + b.struggle;
    var perWeek = (a.n + b.n) ? (struggle / ((a.n + b.n) / 7)) : 0;
    var defS2 = '이 변화는 ____ 무렵 시작했고, 2주 기록 가운데 ' + struggle + '일(일주일에 ' + perWeek.toFixed(1) + '번쯤) 잠들거나 다시 잠들기까지 30분 넘게 걸렸습니다.';
    var html = '<div id="report" class="mt-48" style="scroll-margin-top:90px">';
    html += '<span class="eyebrow">14일 리포트</span><h2 class="h-lg">두 주의 차이와 상담 전 네 문장</h2>';
    if (n < 3) {
      html += '<p class="lead mt-16">3일 이상 기록하면 이곳에 리포트가 만들어집니다.</p></div>';
      return html;
    }
    var row = function (t, x, y) { return '<tr><th scope="row">' + t + '</th><td>' + x + '</td><td>' + y + '</td></tr>'; };
    html += '<div class="table-wrap mt-24"><table><thead><tr><th>항목</th><th>1주차</th><th>2주차' + (data.change ? ' · ' + esc(data.change) : '') + '</th></tr></thead><tbody>' +
      row('기록한 날', a.n + '일', b.n + '일') +
      row('평균 실제 수면', dur(a.actual), dur(b.actual)) +
      row('잠들기까지(평균)', dur(a.lat), dur(b.lat)) +
      row('밤중에 깨어 있던 시간(평균)', dur(a.waso), dur(b.waso)) +
      row('30분 넘게 깨어 있던 밤', a.struggle + '일', b.struggle + '일') +
      row('근무일 수면 기회(평균)', dur(a.oppWork), dur(b.oppWork)) +
      row('낮 졸림 평균(0~3)', a.sleepy == null ? '-' : a.sleepy.toFixed(1), b.sleepy == null ? '-' : b.sleepy.toFixed(1)) +
      row('수면 중간 시각 근무일 / 휴일', (a.midW != null ? m2t(a.midW + 1080) : '-') + ' / ' + (a.midO != null ? m2t(a.midO + 1080) : '-'), (b.midW != null ? m2t(b.midW + 1080) : '-') + ' / ' + (b.midO != null ? m2t(b.midO + 1080) : '-')) +
      '</tbody></table></div>';
    var hs = hints(a, b);
    if (hs.length) {
      html += '<h3 class="h-md mt-32" style="margin-bottom:12px">기록에서 보이는 일과 다음에 해볼 일</h3><div class="grid g2">';
      hs.forEach(function (h) { html += '<div class="card"><h3>' + h[0] + '</h3><p class="muted mb-0">' + h[1] + '</p></div>'; });
      html += '</div>';
    }
    html += '<h3 class="h-md mt-32" style="margin-bottom:8px">상담 전에 완성하는 네 문장</h3><p class="muted">진료실에서는 시간이 짧습니다. 빈칸을 채워 두면 내 잠을 정확하게 설명할 수 있습니다. 입력한 내용은 이 기기에만 저장됩니다.</p>' +
      '<div class="sentence-box">' +
      sent('s1', '1. 내가 잠 때문에 가장 힘든 순간은', s.s1, '예: 오전 회의 때 졸음을 참기 힘든 순간입니다.') +
      sent('s2', '2. 언제부터, 얼마나 자주', s.s2 != null ? s.s2 : defS2, '') +
      sent('s3', '3. 곁에서 관찰한 일이나 최근 바뀐 근무·약·건강 상태는', s.s3, '예: 배우자가 코골이 사이에 숨이 멈춘다고 했습니다. 지난달부터 야간 근무가 늘었습니다.') +
      sent('s4', '4. 진료에서 가장 알고 싶은 것은', s.s4, '예: 수면무호흡 검사가 필요한지 알고 싶습니다.') +
      '</div><div class="flex mt-16 no-print"><button class="btn" type="button" id="printBtn">리포트 인쇄·PDF 저장</button><button class="btn btn-ghost" type="button" id="copyBtn">네 문장 복사</button></div>';
    html += '</div>';
    return html;
  }
  function sent(id, lab, val, ph) {
    return '<div class="field" style="margin-bottom:14px"><label for="' + id + '">' + lab + '</label><textarea id="' + id + '" data-sent="' + id + '" placeholder="' + esc(ph) + '">' + esc(val || '') + '</textarea></div>';
  }

  function dataTools() {
    return '<div class="card mt-48 no-print"><h3>내 기록 관리</h3><p class="muted">기록은 이 브라우저에만 있습니다. 브라우저 기록을 지우거나 다른 기기로 옮기면 보이지 않으니, 가끔 백업 파일을 받아 두세요.</p>' +
      '<div class="flex"><button class="btn btn-ghost btn-sm" type="button" id="exportBtn">백업 파일 받기</button>' +
      '<label class="btn btn-ghost btn-sm" for="importFile" style="cursor:pointer">백업 불러오기</label><input type="file" id="importFile" accept="application/json" class="hide">' +
      '<button class="btn btn-ghost btn-sm" type="button" id="resetBtn" style="color:var(--warn)">모두 지우기</button></div></div>';
  }

  function renderSetup() {
    var today = ymd(new Date());
    app.innerHTML =
      '<div class="split"><div><span class="eyebrow">시작하기</span><h2 class="h-lg">시작일만 정하면 됩니다</h2>' +
      '<p class="lead mt-16">오늘 아침부터 적어도 되고, 다음 주 월요일부터 시작해도 됩니다. 날짜는 잠을 마치고 일어난 날로 적고, 교대근무자는 밤낮과 관계없이 그날의 주된 잠을 적습니다.</p>' +
      '<div class="form mt-24"><div class="row"><div class="field"><label for="startDate">시작일</label><input type="date" id="startDate" value="' + today + '"></div>' +
      '<div class="field"><label for="sitSel">지금 내 상황</label><select id="sitSel"><option value="">특별히 해당 없음</option><option>교대·야간 근무</option><option>밤에 아이·가족 돌봄</option><option>수험생·수험생 가족</option><option>갱년기 증상</option><option>60세 이상</option></select></div></div>' +
      '<div class="flex"><button class="btn" type="button" id="startBtn">14일 일지 시작</button><button class="btn btn-ghost" type="button" id="demoBtn">예시 기록으로 둘러보기</button></div></div></div>' +
      '<div class="card soft"><h3>이렇게 적습니다</h3><ul class="check"><li>아침: 잠을 청한 시각, 잠들기까지 걸린 시간, 중간에 깬 시간, 마지막으로 깬 시각</li><li>저녁: 낮잠, 마지막 카페인, 술·약·운동, 낮 졸림(0~3)</li><li>밤중에 시계를 볼 필요는 없습니다. 아침에 대략 떠올려 적으면 됩니다.</li><li>밤새 아이를 돌봤거나 여행한 날도 그 사정을 그대로 남깁니다.</li></ul>' +
      '<p class="src mb-0">낮 졸림은 나만의 비교용 표시입니다. 0은 또렷함, 1은 조금 졸림, 2는 깨어 있으려 애씀, 3은 뜻하지 않게 졸았음입니다. 진단 점수가 아닙니다.</p></div></div>';
    document.getElementById('startBtn').onclick = function () {
      data = { start: document.getElementById('startDate').value || today, sit: document.getElementById('sitSel').value, entries: {}, sentences: {}, change: '' };
      save(); render(); toast('14일 일지를 시작했어요.'); try { TM.track('diary_start'); } catch (x) {}
    };
    document.getElementById('demoBtn').onclick = function () { data = demo(); save(); render(); };
  }

  function demo() {
    var start = addDays(ymd(new Date()), -13);
    var d = { start: start, sit: '', entries: {}, sentences: {}, change: '오후 커피를 점심 무렵으로 옮기기', demo: true };
    var base = [
      ['work', '23:20', '23:40', 40, 1, 20, '06:40', '06:55', 2, '16:00 커피 1잔'],
      ['work', '00:10', '00:20', 35, 2, 30, '06:40', '07:00', 2, '15:30 커피 1잔'],
      ['work', '23:30', '23:50', 25, 1, 15, '06:40', '06:50', 1, '16:30 커피 1잔'],
      ['work', '00:30', '00:40', 45, 1, 20, '06:40', '07:00', 3, '17:00 커피 1잔'],
      ['work', '23:40', '00:00', 30, 1, 10, '06:40', '06:55', 2, '15:00 커피 1잔'],
      ['off', '01:30', '01:40', 20, 0, 0, '09:30', '10:00', 1, '13:00 커피 1잔'],
      ['off', '01:00', '01:10', 25, 1, 10, '09:00', '09:40', 1, '14:00 커피 1잔'],
      ['work', '23:30', '23:40', 20, 1, 10, '06:40', '06:50', 1, '12:30 커피 1잔'],
      ['work', '23:20', '23:30', 15, 1, 10, '06:40', '06:55', 1, '12:40 커피 1잔'],
      ['work', '23:40', '23:50', 20, 0, 0, '06:40', '06:50', 1, '12:30 커피 1잔'],
      ['work', '23:10', '23:30', 15, 1, 15, '06:40', '06:55', 0, '13:00 커피 1잔'],
      ['work', '23:30', '23:40', 25, 1, 10, '06:40', '06:50', 1, '12:30 커피 1잔'],
      ['off', '00:30', '00:40', 15, 0, 0, '08:10', '08:30', 1, '12:00 커피 1잔'],
      ['off', '00:00', '00:10', 20, 1, 10, '07:50', '08:10', 1, '13:00 커피 1잔']
    ];
    base.forEach(function (b, i) {
      d.entries[addDays(start, i)] = { work: b[0], inBed: b[1], tryAt: b[2], latency: b[3], wakes: b[4], waso: b[5], finalWake: b[6], outBed: b[7], sleepy: b[8], caffeine: b[9], reasons: b[4] ? ['화장실'] : [], memo: '' };
    });
    return d;
  }

  // ---------- 기록 창 ----------
  var dlg = document.getElementById('entryDlg');
  var form = document.getElementById('entryForm');
  var current = null;
  function openEntry(date) {
    current = date;
    var e = (data.entries || {})[date] || {};
    document.getElementById('dlgTitle').textContent = (dayIndex(date) + 1) + '일째 · ' + label(date);
    form.reset();
    ['inBed', 'tryAt', 'latency', 'wakes', 'waso', 'finalWake', 'outBed', 'napTime', 'napMin', 'caffeine', 'notes', 'memo'].forEach(function (k) {
      if (form.elements[k]) form.elements[k].value = e[k] != null ? e[k] : '';
    });
    form.querySelectorAll('input[name=work]').forEach(function (r) { r.checked = (e.work || 'work') === r.value; });
    form.querySelectorAll('input[name=sleepy]').forEach(function (r) { r.checked = String(e.sleepy) === r.value; });
    form.querySelectorAll('input[name=reasons]').forEach(function (r) { r.checked = (e.reasons || []).indexOf(r.value) > -1; });
    form.elements.flagApnea.checked = !!e.flagApnea;
    form.elements.flagDrive.checked = !!e.flagDrive;
    document.getElementById('delEntry').classList.toggle('hide', !data.entries[date]);
    updatePreview();
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
  }
  function readForm() {
    var e = {};
    ['inBed', 'tryAt', 'latency', 'wakes', 'waso', 'finalWake', 'outBed', 'napTime', 'napMin', 'caffeine', 'notes', 'memo'].forEach(function (k) { e[k] = form.elements[k].value; });
    var w = form.querySelector('input[name=work]:checked'); e.work = w ? w.value : 'work';
    var s = form.querySelector('input[name=sleepy]:checked'); e.sleepy = s ? s.value : '';
    e.reasons = Array.prototype.slice.call(form.querySelectorAll('input[name=reasons]:checked')).map(function (x) { return x.value; });
    e.flagApnea = form.elements.flagApnea.checked;
    e.flagDrive = form.elements.flagDrive.checked;
    return e;
  }
  function updatePreview() {
    var c = compute(readForm());
    var p = document.getElementById('preview');
    p.innerHTML = c ? ('실제로 잔 시간은 약 <b>' + dur(c.actual) + '</b>입니다. (잠을 청한 뒤 마지막으로 깰 때까지 ' + dur(c.opp) + ')') : '잠을 청한 시각과 마지막으로 깬 시각을 적으면 실제로 잔 시간을 계산해 드립니다.';
  }
  if (form) {
    form.addEventListener('input', updatePreview);
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      if (data.demo) { delete data.demo; }
      data.entries = data.entries || {};
      data.entries[current] = readForm();
      save(); dlg.close ? dlg.close() : dlg.removeAttribute('open'); render(); toast('기록을 저장했어요.'); try { TM.track('diary_save'); } catch (x) {}
    });
    document.getElementById('cancelEntry').onclick = function () { dlg.close ? dlg.close() : dlg.removeAttribute('open'); };
    document.getElementById('closeEntry').onclick = function () { dlg.close ? dlg.close() : dlg.removeAttribute('open'); };
    document.getElementById('delEntry').onclick = function () {
      if (!confirm('이 날의 기록을 지울까요?')) return;
      delete data.entries[current]; save(); dlg.close(); render();
    };
  }

  function bind() {
    app.querySelectorAll('[data-open]').forEach(function (b) { b.onclick = function () { openEntry(b.getAttribute('data-open')); }; });
    var sel = document.getElementById('changeSel');
    if (sel) sel.onchange = function () {
      var cw = document.getElementById('customWrap');
      if (sel.value === '__custom') { cw.classList.remove('hide'); document.getElementById('changeCustom').focus(); return; }
      data.change = sel.value; save(); render(); if (sel.value) toast('둘째 주의 한 가지를 정했습니다.');
    };
    var cc = document.getElementById('changeCustom');
    if (cc) cc.onchange = function () { data.change = cc.value.trim(); save(); render(); };
    app.querySelectorAll('[data-sent]').forEach(function (t) {
      t.oninput = function () { data.sentences = data.sentences || {}; data.sentences[t.getAttribute('data-sent')] = t.value; save(); };
    });
    var pb = document.getElementById('printBtn');
    if (pb) pb.onclick = function () { document.body.classList.add('print-report'); window.print(); setTimeout(function () { document.body.classList.remove('print-report'); }, 500); };
    var cb = document.getElementById('copyBtn');
    if (cb) cb.onclick = function () {
      var txt = ['s1', 's2', 's3', 's4'].map(function (k, i) { var v = document.getElementById(k).value.trim(); return (i + 1) + '. ' + (v || '(빈칸)'); }).join('\n');
      if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast('네 문장을 복사했습니다.'); }); else prompt('복사하세요', txt);
    };
    var ex = document.getElementById('exportBtn');
    if (ex) ex.onclick = function () {
      var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'todaysleep-diary-' + ymd(new Date()) + '.json'; a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
    };
    var im = document.getElementById('importFile');
    if (im) im.onchange = function () {
      var f = im.files[0]; if (!f) return;
      var r = new FileReader();
      r.onload = function () { try { var d = JSON.parse(r.result); if (!d.start) throw 0; data = d; save(); render(); toast('백업을 불러왔습니다.'); } catch (e) { alert('룰리즈 수면일지 백업 파일이 아닌 것 같아요.'); } };
      r.readAsText(f);
    };
    var rs = document.getElementById('resetBtn');
    if (rs) rs.onclick = function () { if (confirm('이 기기에 저장된 일지와 네 문장을 모두 지웁니다. 계속할까요?')) { store.del(KEY); data = null; render(); } };
  }

  render();
  if (location.hash === '#report') setTimeout(function () { var r = document.getElementById('report'); if (r) r.scrollIntoView(); }, 50);
})();
