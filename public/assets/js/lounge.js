(function () {
  var $ = TM.$, esc = TM.esc;
  Promise.all([TM.api('/api/lounge/summary'), TM.data('lounge')]).then(function (r) {
    var d = r[0], L = r[1], c = d.counts;
    if (d.wall) { $('#season-title').textContent = d.wall.title; $('#season-desc').textContent = d.wall.desc; }
    $('#lstats').innerHTML = '<div class="stat"><small>오늘 보낸 편지</small><b>' + TM.num(c.lettersToday) + '통</b></div><div class="stat"><small>별빛 메모</small><b>' + TM.num(c.postits) + '장</b></div><div class="stat"><small>뽑은 꿈 양</small><b>' + TM.num(c.pulls) + '개</b></div><div class="stat"><small>잠 궁합 테스트</small><b>' + TM.num(c.pairs) + '쌍</b></div>';
    $('#rooms').innerHTML = TM.ROOMS.map(function (x) { return TM.roomCard(x, c); }).join('');
    $('#postits').innerHTML = d.postits.length ? d.postits.map(function (p) { return TM.postit(p); }).join('') : '<div class="empty" style="grid-column:1/-1"><b>첫 응원을 붙여 주세요</b><a class="btn sm" href="/village/wall/" style="margin-top:10px">응원 남기기</a></div>';
    $('#arts').innerHTML = d.arts.length ? d.arts.map(function (a) { return TM.frame(a, L.art.palettes); }).join('') : '<div class="empty" style="grid-column:1/-1"><b>아직 걸린 작품이 없어요</b>오늘 아침 하늘로 첫 밤하늘을 그려 걸어 보세요.<br><a class="btn sm" href="/village/gallery/" style="margin-top:10px">밤하늘 그림 만들기</a></div>';
    $('#withs').innerHTML = d.withs.length ? d.withs.map(function (w) { return '<a class="card" href="/community/post/?id=' + w.id + '" style="display:block"><span class="tag brand">' + esc((w.emoji || '🎐') + ' ' + (w.class_title || '프로그램')) + '</span><h3 style="font-size:16px;margin:8px 0 4px">' + esc(w.title) + '</h3><p class="muted" style="font-size:14px">' + esc(w.snippet) + '</p></a>'; }).join('') : '<div class="empty" style="grid-column:1/-1"><b>첫 후기를 기다리고 있어요</b>프로그램에 다녀오면 후기를 남겨 주세요.</div>';
  }).catch(function () { $('#rooms').innerHTML = TM.ROOMS.map(function (x) { return TM.roomCard(x); }).join(''); });
})();
