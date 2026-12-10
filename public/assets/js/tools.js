/* 룰리즈 도우미: 이전 오늘잠 스크립트가 쓰던 store/toast/shareLink를 룰리즈 공용 함수로 연결 */
window.store = window.store || {
  get: function (k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } },
  set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del: function (k) { try { localStorage.removeItem(k); } catch (e) {} }
};
window.toast = function (m) { TM.toast(m); };
window.shareLink = function (title, text, url) { TM.share(title, text, url); };
// 룰리즈 — 수면 계산기
(function () {
  function $(id) { return document.getElementById(id); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function t2m(t) { if (!t) return null; var p = t.split(':'); return (+p[0]) * 60 + (+p[1]); }
  function m2t(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }
  function m2k(m) { m = ((Math.round(m) % 1440) + 1440) % 1440; var h = Math.floor(m / 60), mi = m % 60; var ap = h < 12 ? '오전' : '오후'; var hh = h % 12 === 0 ? 12 : h % 12; if (h === 0) { ap = '밤'; } if (h === 12) { ap = '낮'; } return ap + ' ' + hh + '시' + (mi ? ' ' + mi + '분' : ''); }
  function dur(m) { m = Math.round(Math.abs(m)); var h = Math.floor(m / 60), r = m % 60; return h ? h + '시간' + (r ? ' ' + r + '분' : '') : r + '분'; }

  // 탭
  var tabs = document.querySelectorAll('.tabs button');
  var used = {};
  function useTool(id) {
    if (used[id]) return; used[id] = true;
    try { TM.track('tool_use', id); } catch (x) {}
    TM.ready.then(function (d) { if (d.user) TM.api('/api/rest/activity', { body: { type: 'tool', value: id } }).catch(function () {}); });
  }
  document.addEventListener('change', function (e) { var p = e.target.closest && e.target.closest('.panel'); if (p) useTool(p.id.replace('p-', '')); });
  function show(id) {
    tabs.forEach(function (b) { b.setAttribute('aria-selected', b.dataset.t === id ? 'true' : 'false'); });
    document.querySelectorAll('.panel').forEach(function (p) { p.hidden = p.id !== 'p-' + id; });
  }
  tabs.forEach(function (b) { b.addEventListener('click', function () { show(b.dataset.t); history.replaceState(null, '', '#' + b.dataset.t); }); });
  var h = (location.hash || '').replace('#', '');
  show(['caffeine', 'jetlag', 'bedtime', 'shift', 'travel'].indexOf(h) > -1 ? h : 'caffeine');

  // 1. 카페인
  function caffeine() {
    var mg = parseFloat($('cfMg').value) || 0;
    var at = t2m($('cfAt').value), bed = t2m($('cfBed').value);
    var hl = parseFloat(document.querySelector('input[name=cfHl]:checked').value);
    if (at == null || bed == null) return;
    var gap = bed - at; if (gap < 0) gap += 1440;
    var left = mg * Math.pow(0.5, gap / 60 / hl);
    $('cfOut').innerHTML = '<span class="muted">' + m2k(bed) + '에 몸에 남아 있는 양(추정)</span><div class="big">약 ' + Math.round(left) + 'mg</div>' +
      '<p class="mt-8 mb-0">' + m2k(at) + '에 ' + mg + 'mg을 마셨다면 ' + dur(gap) + ' 뒤에는 처음 양의 ' + Math.round(left / mg * 100 || 0) + '%가 남는다고 계산됩니다.</p>';
    // 곡선
    var W = 560, H = 160, pts = [];
    for (var i = 0; i <= 24; i++) { var x = i / 24 * W, y = H - 10 - (Math.pow(0.5, i / hl)) * (H - 30); pts.push(x.toFixed(1) + ',' + y.toFixed(1)); }
    var bx = Math.min(gap / 60, 24) / 24 * W;
    var by = H - 10 - Math.pow(0.5, gap / 60 / hl) * (H - 30);
    $('cfChart').innerHTML = '<svg viewBox="0 0 ' + W + ' ' + (H + 24) + '" role="img" aria-label="시간에 따라 줄어드는 카페인 양"><line x1="0" y1="' + (H - 10) + '" x2="' + W + '" y2="' + (H - 10) + '" stroke="#E8E6DF"/>' +
      '<polyline points="' + pts.join(' ') + '" fill="none" stroke="#3D49CC" stroke-width="3"/>' +
      '<line x1="' + bx + '" y1="10" x2="' + bx + '" y2="' + (H - 10) + '" stroke="#E28B2E" stroke-dasharray="4 4"/><circle cx="' + bx + '" cy="' + by + '" r="6" fill="#E28B2E"/>' +
      '<text x="0" y="' + (H + 14) + '" font-size="12" fill="#7B8095">마신 시각</text><text x="' + (W / 2) + '" y="' + (H + 14) + '" font-size="12" fill="#7B8095" text-anchor="middle">12시간 뒤</text><text x="' + W + '" y="' + (H + 14) + '" font-size="12" fill="#7B8095" text-anchor="end">24시간 뒤</text>' +
      '<text x="' + Math.min(bx + 8, W - 60) + '" y="' + Math.max(by - 10, 20) + '" font-size="12" fill="#9A5A14" font-weight="700">잠자리</text></svg>';
  }
  ['cfMg', 'cfAt', 'cfBed'].forEach(function (id) { $(id).addEventListener('input', caffeine); });
  document.querySelectorAll('input[name=cfHl]').forEach(function (r) { r.addEventListener('change', caffeine); });
  document.querySelectorAll('[data-mg]').forEach(function (b) { b.addEventListener('click', function () { $('cfMg').value = b.dataset.mg; caffeine(); }); });
  caffeine();

  // 2. 사회적 시차
  function midpoint(s, e) { var a = t2m(s), b = t2m(e); if (a == null || b == null) return null; if (b <= a) b += 1440; return (a + (b - a) / 2) % 1440; }
  function jetlag() {
    var w = midpoint($('jwS').value, $('jwE').value), f = midpoint($('jfS').value, $('jfE').value);
    if (w == null || f == null) return;
    var rel = function (m) { return ((m - 1080) % 1440 + 1440) % 1440; };
    var diff = rel(f) - rel(w);
    var msg;
    if (Math.abs(diff) < 60) msg = '평일과 쉬는 날의 리듬이 비슷한 편입니다.';
    else if (Math.abs(diff) < 120) msg = '조금 차이가 납니다. 쉬는 날 기상 시각을 평소에 조금 더 가깝게 맞춰 보세요.';
    else msg = '차이가 큰 편입니다. 다만 평일에 부족했던 잠을 쉬는 날 보충하는 영향도 섞여 있으니, 이 숫자만으로 타고난 저녁형이라고 판단하지는 마세요.';
    $('jOut').innerHTML = '<span class="muted">근무일 수면 중간 시각 ' + m2t(w) + ' · 쉬는 날 ' + m2t(f) + '</span><div class="big">' + (diff === 0 ? '차이 없음' : dur(diff) + ' 차이') + '</div><p class="mt-8 mb-0">' + msg + '</p>';
  }
  ['jwS', 'jwE', 'jfS', 'jfE'].forEach(function (id) { $(id).addEventListener('input', jetlag); });
  jetlag();

  // 3. 취침 역산
  var AGE = {
    '6-12': [9, 12, '6~12세 권장 9~12시간'],
    '13-17': [8, 10, '13~17세 권장 8~10시간'],
    '18-60': [7, 9, '18~60세 권장 7시간 이상'],
    '61-64': [7, 9, '61~64세 권장 7~9시간'],
    '65+': [7, 8, '65세 이상 권장 7~8시간']
  };
  function bedtime() {
    var wake = t2m($('btWake').value), age = $('btAge').value, lat = parseFloat($('btLat').value) || 0;
    if (wake == null) return;
    var a = AGE[age];
    var need = parseFloat($('btNeed').value) || a[0];
    var sleepBy = wake - need * 60;
    var lieDown = sleepBy - lat;
    $('btOut').innerHTML = '<span class="muted">' + a[2] + ' · 목표 ' + need + '시간</span><div class="big">' + m2k(sleepBy) + '에는 잠들어 있어야 합니다</div>' +
      '<p class="mt-8 mb-0">평소 잠들기까지 ' + lat + '분쯤 걸린다면 <b>' + m2k(lieDown) + '</b>에는 불을 끄고 누워야 합니다. ' +
      (age === '13-17' ? '학원이나 숙제가 이 시각을 넘긴다면, 저녁 일정부터 가족이 함께 다시 살펴보세요.' : '이 시각 전에 끝내기 어려운 일이 있다면 무엇을 옮길 수 있을지 적어 보세요.') + '</p>';
  }
  $('btAge').addEventListener('change', function () { $('btNeed').value = AGE[$('btAge').value][0]; bedtime(); });
  ['btWake', 'btLat', 'btNeed'].forEach(function (id) { $(id).addEventListener('input', bedtime); });
  bedtime();

  // 4. 야간 근무 수면표
  function shift() {
    var s = t2m($('shS').value), e = t2m($('shE').value), c = parseFloat($('shC').value) || 0, need = parseFloat($('shN').value) || 8;
    if (s == null || e == null) return;
    var home = e + c, sleepS = home + 30, sleepE = sleepS + need * 60;
    var nextStart = s + 1440;
    var gapBeforeWork = (nextStart - sleepE);
    var rows = [
      [m2t(s) + '~근무 전반', '작업 공간을 밝게 합니다. 커피가 필요하다면 근무 앞부분에 마십니다.'],
      [m2t(e) + ' 퇴근', '퇴근할 때 졸리면 직접 운전하지 않습니다. 대중교통이나 다른 사람이 운전하는 차를 이용합니다.'],
      [m2t(sleepS) + '~' + m2t(sleepE), '방을 어둡고 조용하게 하고 ' + need + '시간의 수면 기회를 확보합니다. 택배와 집안일은 깬 뒤로 옮기고 가족에게 이 시간을 알려 둡니다.'],
      ['다음 근무 전', gapBeforeWork > 90 ? '낮 수면이 짧았다면 근무 전에 짧은 낮잠을 고려합니다. 깬 직후의 멍함이 가신 뒤 운전하거나 위험한 작업을 시작합니다.' : '수면이 끝나고 근무까지 시간이 빠듯합니다. 근무 일정이나 통근 방법을 조정할 수 있는지 살펴보세요.']
    ];
    $('shOut').innerHTML = '<div class="table-wrap"><table><thead><tr><th>시간</th><th>근무자와 가족이 합의할 일</th></tr></thead><tbody>' +
      rows.map(function (r) { return '<tr><td style="white-space:nowrap;font-weight:700">' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table></div>';
  }
  ['shS', 'shE', 'shC', 'shN'].forEach(function (id) { $(id).addEventListener('input', shift); });
  shift();

  // 5. 시차 준비표
  function travel() {
    var diff = parseFloat($('trDiff').value) || 0; // 현지가 서울보다 빠르면 +, 느리면 -
    var bed = t2m($('trBed').value), wake = t2m($('trWake').value), days = parseInt($('trDays').value, 10) || 3;
    if (bed == null || wake == null) return;
    var dir = diff > 0 ? -1 : 1; // 동쪽(빠름) → 앞당김, 서쪽(느림) → 늦춤
    var step = Math.min(60, Math.abs(diff) * 60 / days);
    if (diff === 0) { $('trOut').innerHTML = '<p class="mb-0">서울과 같은 시간대라면 따로 준비할 일이 없습니다.</p>'; return; }
    var rows = '';
    for (var i = days; i >= 1; i--) {
      var k = days - i + 1;
      rows += '<tr><td style="font-weight:700">출발 ' + i + '일 전</td><td>' + m2t(bed + dir * step * k) + '</td><td>' + m2t(wake + dir * step * k) + '</td></tr>';
    }
    var shifted = Math.round(step * days);
    var remain = Math.max(0, Math.abs(diff) * 60 - shifted);
    $('trOut').innerHTML = '<p>' + (diff > 0 ? '동쪽(현지 시각이 서울보다 빠름)으로 가므로 취침과 기상을 조금씩 <b>앞당깁니다</b>.' : '서쪽(현지 시각이 서울보다 느림)으로 가므로 취침과 기상을 조금씩 <b>늦춥니다</b>.') +
      ' 하루에 ' + Math.round(step) + '분씩 옮기는 계획입니다.</p>' +
      '<div class="table-wrap"><table><thead><tr><th>날짜</th><th>잠자리에 들 시각</th><th>일어날 시각</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      '<p class="mt-16 mb-0">출발 전 ' + dur(shifted) + '을 옮기고, 남은 ' + dur(remain) + '은 현지에서 맞춥니다. 도착하면 현지 시각에 맞춰 식사하고, 낮에 버티기 어려우면 이른 시간에 20분 안팎으로만 눈을 붙이세요. 이틀 남짓의 짧은 출장이라면 집의 리듬을 일부 유지하는 방법도 있습니다.</p>';
  }
  ['trDiff', 'trBed', 'trWake', 'trDays'].forEach(function (id) { $(id).addEventListener('input', travel); });
  travel();
})();
