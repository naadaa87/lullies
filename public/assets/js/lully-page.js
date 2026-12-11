/* 룰리와 친구들 페이지: 표정 모음, 관심 굿즈 고르기 */
(function () {
  var $ = TM.$;
  var faces = [['sleep', '쿨쿨'], ['smile', '방긋'], ['happy', '신나'], ['wow', '어머'], ['worry', '걱정돼'], ['wink', '찡긋']];
  var box = $('#faces');
  if (box && window.LULLY) box.innerHTML = faces.map(function (f) { return '<figure>' + LULLY.lully({ mood: f[0], z: false }) + '<figcaption>' + f[1] + '</figcaption></figure>'; }).join('');
  var picks = $('#g-picks'), hid = $('#g-items');
  if (picks && hid) {
    var qs = new URLSearchParams(location.search).get('item');
    TM.$$('input', picks).forEach(function (c) { if (qs && c.value === qs) c.checked = true; });
    var sync = function () { hid.value = TM.$$('input:checked', picks).map(function (c) { return c.value; }).join(', '); };
    picks.addEventListener('change', sync); sync();
  }
  TM.$$('.lp-good').forEach(function (g) {
    var name = g.querySelector('b').textContent;
    g.insertAdjacentHTML('beforeend', '<a class="lp-want" href="#form" data-want="' + TM.esc(name) + '">알림 받고 싶어요</a>');
  });
  document.addEventListener('click', function (e) {
    var w = e.target.closest('[data-want]'); if (!w || !picks) return;
    var key = w.getAttribute('data-want');
    TM.$$('input', picks).forEach(function (c) { if (key.indexOf(c.value) === 0 || c.value.indexOf(key.replace('룰리 ', '')) >= 0 || key.indexOf(c.value.split('·')[0]) >= 0) c.checked = true; });
    hid.value = TM.$$('input:checked', picks).map(function (c) { return c.value; }).join(', ');
    TM.track('goods_want', key);
  });
})();
