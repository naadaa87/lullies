// 솜 포인트, 구름 등급, 뱃지
import { kst } from './util.js';
import { getSetting } from './schema.js';

const getSettingSafe = (db, k) => getSetting(db, k).catch(() => null);

export const LEVELS = [
  { lv: 1, name: '이슬', min: 0, icon: '💧', color: '#7FB0E8' },
  { lv: 2, name: '아기구름', min: 100, icon: '🌥️', color: '#8FA9D6' },
  { lv: 3, name: '솜구름', min: 300, icon: '☁️', color: '#5B8DEF' },
  { lv: 4, name: '무지개구름', min: 700, icon: '🌈', color: '#E57AA7' },
  { lv: 5, name: '달빛구름', min: 1500, icon: '🌙', color: '#D9A21B' },
  { lv: 6, name: '별빛구름', min: 3000, icon: '✨', color: '#6B7FD6' },
  { lv: 7, name: '은하수', min: 6000, icon: '🌌', color: '#34488F' },
];
export function levelOf(points) {
  let cur = LEVELS[0];
  for (const l of LEVELS) if (points >= l.min) cur = l;
  return cur;
}
export function levelInfo(points) {
  const cur = levelOf(points);
  const next = LEVELS.find((l) => l.lv === cur.lv + 1) || null;
  const pct = next ? Math.round(((points - cur.min) / (next.min - cur.min)) * 100) : 100;
  return { ...cur, points, next: next ? { lv: next.lv, name: next.name, icon: next.icon, min: next.min, need: next.min - points } : null, pct };
}

// once: 한 번만 / daily: 하루 최대 횟수 / perRef: 같은 대상(ref)에 한 번
export const RULES = {
  signup: { pt: 100, once: true, label: '가입 환영' },
  profile: { pt: 30, once: true, label: '프로필 완성' },
  attend: { pt: 3, daily: 1, label: '오늘 방문' },
  checkin: { pt: 10, daily: 1, label: '아침 하늘 기록' },
  streak7: { pt: 50, perRef: true, label: '7일 연속 기록 보너스' },
  streak30: { pt: 300, perRef: true, label: '30일 연속 기록 보너스' },
  breath: { pt: 5, daily: 3, label: '숨 고르기 완료' },
  sound: { pt: 5, daily: 1, label: '소리 믹서 10분' },
  sleeplog: { pt: 5, daily: 1, label: '잠든 시각·깬 시각까지 기록' },
  card: { pt: 2, daily: 1, label: '잠 카드 뽑기' },
  test: { pt: 20, once: true, label: '잠 유형 테스트' },
  tool: { pt: 3, daily: 2, label: '수면 계산기 사용' },
  mission: { pt: 20, daily: 1, label: '오늘의 미션 모두 완료' },
  post: { pt: 20, daily: 3, label: '글 작성' },
  line: { pt: 10, daily: 1, label: '굿나잇 한 줄' },
  comment: { pt: 5, daily: 10, label: '댓글 작성' },
  todak_give: { pt: 1, daily: 10, label: '토닥 건네기' },
  todak_get: { pt: 2, daily: 20, label: '토닥 받기' },
  book: { pt: 30, daily: 2, label: '프로그램 예약 신청' },
  attended: { pt: 100, perRef: true, label: '프로그램 참석' },
  review: { pt: 50, perRef: true, label: '프로그램 후기' },
  ch_day: { pt: 10, daily: 6, label: '챌린지 인증' },
  ch_done: { pt: 0, perRef: true, label: '챌린지 완주' },
  invite: { pt: 100, perRef: true, label: '친구 초대' },
  invited: { pt: 50, once: true, label: '초대받아 가입' },
  meditate: { pt: 10, daily: 3, label: '잠 이야기 끝까지 듣기' },
  diary: { pt: 10, daily: 1, label: '꿈 일기' },
  letter: { pt: 10, daily: 3, label: '잘 자 편지 보내기' },
  letter_read: { pt: 5, perRef: true, label: '내 편지가 읽혔어요' },
  postit: { pt: 5, daily: 2, label: '별빛 메모' },
  capsule_dup: { pt: 3, daily: 3, label: '겹친 잠꾸러기 솜으로 바꾸기' },
  pair_make: { pt: 20, daily: 1, label: '잠 궁합 테스트 보내기' },
  pair_join: { pt: 20, daily: 1, label: '잠 궁합 테스트 답하기' },
  pair_done: { pt: 30, perRef: true, label: '잠 궁합 결과 도착' },
  art: { pt: 10, daily: 1, label: '밤하늘 그림 전시' },
  admin: { pt: 0, label: '운영자 지급' },
};

export const MISSIONS = [
  { id: 'checkin', title: '아침 하늘 남기기', link: '/tonight/#checkin', icon: '🌤️' },
  { id: 'rest', title: '잠 이야기나 숨 고르기 한 번', link: '/stories/', icon: '🌙', actions: ['breath', 'meditate'] },
  { id: 'todak_give', title: '누군가에게 토닥 건네기', link: '/community/', icon: '🤲' },
];

export const BADGES = [
  { id: 'early', group: '특별', icon: '⭐', name: '처음부터 함께', desc: '오픈 후 석 달 안에 룰리즈에 왔어요', stat: 'early', min: 1 },
  { id: 'first_checkin', group: '수면 기록', icon: '🌤️', name: '첫 아침 하늘', desc: '지난밤 잠을 처음 기록했어요', stat: 'checkins', min: 1 },
  { id: 'streak_7', group: '수면 기록', icon: '📅', name: '일주일 리듬', desc: '7일 연속으로 아침 하늘을 남겼어요', stat: 'best_streak', min: 7 },
  { id: 'streak_30', group: '수면 기록', icon: '🗓️', name: '한 달 리듬', desc: '30일 연속으로 아침 하늘을 남겼어요', stat: 'best_streak', min: 30 },
  { id: 'checkin_100', group: '수면 기록', icon: '🌈', name: '백 번의 아침', desc: '아침 하늘을 100번 남겼어요', stat: 'checkins', min: 100 },
  { id: 'good_7', group: '수면 기록', icon: '🛌', name: '꿀잠 일주일', desc: '7시간 넘게 잔 밤을 7번 기록했어요', stat: 'good_nights', min: 7 },
  { id: 'good_30', group: '수면 기록', icon: '🍯', name: '꿀잠 장인', desc: '7시간 넘게 잔 밤을 30번 기록했어요', stat: 'good_nights', min: 30 },
  { id: 'early_10', group: '수면 기록', icon: '🕛', name: '자정 전 잠꾸러기', desc: '자정 전에 잠자리에 든 밤을 10번 기록했어요', stat: 'early_nights', min: 10 },
  { id: 'sunny_10', group: '수면 기록', icon: '☀️', name: '개운한 열 번의 아침', desc: '개운한 아침을 10번 기록했어요', stat: 'sunny_mornings', min: 10 },
  { id: 'first_breath', group: '잠 준비', icon: '🫧', name: '첫 숨 고르기', desc: '숨 고르기를 처음 끝까지 해냈어요', stat: 'breaths', min: 1 },
  { id: 'breath_50', group: '잠 준비', icon: '🌬️', name: '숨의 장인', desc: '숨 고르기를 50번 마쳤어요', stat: 'breaths', min: 50 },
  { id: 'dawn', group: '잠 준비', icon: '🌅', name: '새벽의 숨', desc: '오전 5~7시에 숨 고르기를 마쳤어요', stat: 'dawn_breaths', min: 1 },
  { id: 'night', group: '잠 준비', icon: '🌧️', name: '빗소리 친구', desc: '밤 11시 이후에 소리 믹서를 10분 들었어요', stat: 'night_sounds', min: 1 },
  { id: 'cards_30', group: '잠 준비', icon: '🃏', name: '카드 수집가', desc: '잠 카드를 30번 뽑았어요', stat: 'cards', min: 30 },
  { id: 'rest_type', group: '잠 준비', icon: '🧭', name: '나의 구름 찾기', desc: '잠 유형 테스트로 나의 구름을 찾았어요', stat: 'tests', min: 1 },
  { id: 'tools_10', group: '잠 준비', icon: '🧮', name: '잠 계산 박사', desc: '수면 계산기를 10번 써 봤어요', stat: 'tools', min: 10 },
  { id: 'first_meditate', group: '잠 이야기', icon: '🌙', name: '첫 잠 이야기', desc: '잠 이야기를 처음 끝까지 들었어요', stat: 'meditates', min: 1 },
  { id: 'meditate_10', group: '잠 이야기', icon: '📚', name: '열 밤의 이야기', desc: '잠 이야기를 10번 끝까지 들었어요', stat: 'meditates', min: 10 },
  { id: 'meditate_60', group: '잠 이야기', icon: '⏳', name: '한 시간의 이야기', desc: '잠 이야기를 들은 시간이 모두 60분을 넘었어요', stat: 'med_minutes', min: 60 },
  { id: 'meditate_night', group: '잠 이야기', icon: '🦉', name: '한밤의 청취자', desc: '밤 11시 이후에 잠 이야기를 끝까지 들었어요', stat: 'night_meditates', min: 1 },
  { id: 'first_post', group: '커뮤니티', icon: '✏️', name: '첫 이야기', desc: '커뮤니티에 첫 글을 썼어요', stat: 'posts', min: 1 },
  { id: 'post_20', group: '커뮤니티', icon: '📖', name: '밤의 이야기꾼', desc: '글을 20개 썼어요', stat: 'posts', min: 20 },
  { id: 'first_comment', group: '커뮤니티', icon: '💬', name: '첫 댓글', desc: '처음으로 댓글을 남겼어요', stat: 'comments', min: 1 },
  { id: 'todak_give_100', group: '커뮤니티', icon: '🤲', name: '다정한 손', desc: '토닥을 100번 건넸어요', stat: 'todak_given', min: 100 },
  { id: 'todak_get_50', group: '커뮤니티', icon: '🩵', name: '모두의 위로', desc: '토닥을 50번 받았어요', stat: 'todak_received', min: 50 },
  { id: 'hot_post', group: '커뮤니티', icon: '🔥', name: '모두가 공감한 밤', desc: '글 하나에 토닥이 20개 모였어요', stat: 'max_post_todak', min: 20 },
  { id: 'first_booking', group: '프로그램', icon: '🎟️', name: '첫 예약', desc: '프로그램을 처음 예약했어요', stat: 'bookings', min: 1 },
  { id: 'first_attend', group: '프로그램', icon: '👣', name: '첫 걸음', desc: '프로그램에 처음 참석했어요', stat: 'attended', min: 1 },
  { id: 'attend_5', group: '프로그램', icon: '🎐', name: '단골 잠꾸러기', desc: '프로그램에 5번 참석했어요', stat: 'attended', min: 5 },
  { id: 'reviewer', group: '프로그램', icon: '📝', name: '후기 작가', desc: '프로그램 후기를 남겼어요', stat: 'reviews', min: 1 },
  { id: 'challenge_1', group: '챌린지', icon: '🏁', name: '첫 완주', desc: '챌린지를 처음 완주했어요', stat: 'ch_done', min: 1 },
  { id: 'challenge_3', group: '챌린지', icon: '🏅', name: '완주 메이트', desc: '챌린지를 3개 완주했어요', stat: 'ch_done', min: 3 },
  { id: 'first_letter', group: '구름 마을', icon: '💌', name: '잘 자 우체부', desc: '잘 자 편지를 처음 보냈어요', stat: 'letters', min: 1 },
  { id: 'letter_10', group: '구름 마을', icon: '📮', name: '편지 부자', desc: '잘 자 편지를 10통 보냈어요', stat: 'letters', min: 10 },
  { id: 'first_postit', group: '구름 마을', icon: '⭐', name: '별 하나', desc: '별빛 메모 벽에 메모를 처음 띄웠어요', stat: 'postits', min: 1 },
  { id: 'capsule_12', group: '구름 마을', icon: '🐑', name: '잠꾸러기 친구 12', desc: '잠꾸러기 도감을 12종 채웠어요', stat: 'capsule_kinds', min: 12 },
  { id: 'capsule_all', group: '구름 마을', icon: '🦄', name: '도감 완성', desc: '잠꾸러기 36종을 모두 모았어요', stat: 'capsule_kinds', min: 36 },
  { id: 'pair_1', group: '구름 마을', icon: '👫', name: '잠 궁합 확인', desc: '잠 궁합 테스트 결과를 처음 받았어요', stat: 'pairs_done', min: 1 },
  { id: 'first_art', group: '구름 마을', icon: '🖼️', name: '첫 밤하늘', desc: '밤하늘 그림을 갤러리에 처음 걸었어요', stat: 'arts', min: 1 },
  { id: 'inviter_3', group: '특별', icon: '💌', name: '초대장 배달부', desc: '친구 3명을 룰리즈에 초대했어요', stat: 'invites', min: 3 },
  { id: 'level_5', group: '특별', icon: '🌙', name: '달빛이 되었어요', desc: '달빛구름 등급이 되었어요', stat: 'level', min: 5 },
  { id: 'level_7', group: '특별', icon: '🌌', name: '은하수가 되었어요', desc: '가장 높은 은하수 등급이 되었어요', stat: 'level', min: 7 },
];

export async function notify(db, userId, kind, text, link = null) {
  await db.prepare('INSERT INTO notifications (user_id, kind, text, link, created_at) VALUES (?,?,?,?,?)').bind(userId, kind, text, link, Date.now()).run();
}

// 포인트 지급. 조건에 맞지 않으면 0점.
export async function award(db, userId, action, opts = {}) {
  const rule = RULES[action];
  if (!rule || !userId) return { points: 0 };
  const pts = opts.points != null ? opts.points : rule.pt;
  const ref = opts.ref != null ? String(opts.ref) : null;
  const { day } = kst();
  if (rule.once) {
    const r = await db.prepare('SELECT 1 FROM points_ledger WHERE user_id = ? AND action = ? LIMIT 1').bind(userId, action).first();
    if (r) return { points: 0 };
  }
  if (rule.perRef && ref) {
    const r = await db.prepare('SELECT 1 FROM points_ledger WHERE user_id = ? AND action = ? AND ref = ? LIMIT 1').bind(userId, action, ref).first();
    if (r) return { points: 0 };
  }
  if (rule.daily) {
    const r = await db.prepare('SELECT COUNT(*) AS n FROM points_ledger WHERE user_id = ? AND action = ? AND day = ?').bind(userId, action, day).first();
    if (r.n >= rule.daily) return { points: 0, capped: true };
  }
  if (!pts) return { points: 0 };
  const before = await db.prepare('SELECT points FROM users WHERE id = ?').bind(userId).first();
  if (!before) return { points: 0 };
  const total = Math.max(0, before.points + pts);
  const lvBefore = levelOf(before.points), lvAfter = levelOf(total);
  await db.batch([
    db.prepare('INSERT INTO points_ledger (user_id, action, points, ref, label, day, created_at) VALUES (?,?,?,?,?,?,?)')
      .bind(userId, action, pts, ref, opts.label || rule.label, day, Date.now()),
    db.prepare('UPDATE users SET points = ?, level = ? WHERE id = ?').bind(total, lvAfter.lv, userId),
  ]);
  let levelUp = null;
  if (lvAfter.lv > lvBefore.lv) {
    levelUp = { lv: lvAfter.lv, name: lvAfter.name, icon: lvAfter.icon };
    await notify(db, userId, 'level', `${lvAfter.icon} ${lvAfter.name} 등급이 되었어요!`, '/my/');
  }
  return { points: pts, label: opts.label || rule.label, total, levelUp };
}

async function stats(db, userId) {
  const q = (sql) => db.prepare(sql).bind(userId);
  const r = await db.batch([
    q('SELECT COUNT(*) AS v FROM checkins WHERE user_id = ?'),
    q('SELECT best_streak AS v, level AS lv, created_at AS c FROM users WHERE id = ?'),
    q("SELECT COUNT(*) AS v FROM activities WHERE user_id = ? AND type = 'breath'"),
    q("SELECT COUNT(*) AS v FROM activities WHERE user_id = ? AND type = 'breath' AND hour IN (5,6)"),
    q("SELECT COUNT(*) AS v FROM activities WHERE user_id = ? AND type = 'sound' AND (hour >= 23 OR hour < 3)"),
    q("SELECT COUNT(*) AS v FROM activities WHERE user_id = ? AND type = 'card'"),
    q("SELECT COUNT(*) AS v FROM activities WHERE user_id = ? AND type = 'test'"),
    q("SELECT COUNT(*) AS v, COALESCE(SUM(todak_count),0) AS t, COALESCE(MAX(todak_count),0) AS m, SUM(board = 'review') AS rv FROM posts WHERE user_id = ? AND status != 'deleted' AND board != 'notice'"),
    q("SELECT COUNT(*) AS v FROM comments WHERE user_id = ? AND status != 'deleted'"),
    q('SELECT COUNT(*) AS v FROM todaks WHERE user_id = ?'),
    q("SELECT COUNT(*) AS v, SUM(status = 'attended') AS a FROM bookings WHERE user_id = ? AND status != 'cancelled'"),
    q('SELECT COUNT(*) AS v FROM challenge_joins WHERE user_id = ? AND completed_at IS NOT NULL'),
    q("SELECT COUNT(*) AS v FROM users WHERE referred_by = ? AND status = 'active'"),
    q("SELECT COUNT(*) AS v, COALESCE(SUM(CAST(substr(value, instr(value,'|')+1) AS INTEGER)),0) AS s, SUM(hour >= 23 OR hour < 3) AS n FROM activities WHERE user_id = ? AND type = 'meditate'"),
    q('SELECT COUNT(*) AS v FROM letters WHERE user_id = ?'),
    q('SELECT COUNT(*) AS v FROM postits WHERE user_id = ?'),
    q('SELECT COUNT(*) AS v FROM capsules WHERE user_id = ?'),
    db.prepare('SELECT COUNT(*) AS v FROM pairs WHERE (user_id = ? OR b_user_id = ?) AND done_at IS NOT NULL').bind(userId, userId),
    q('SELECT COUNT(*) AS v FROM arts WHERE user_id = ?'),
    q("SELECT SUM(sleep_min >= 420) AS g, SUM(bed >= '20:00' AND bed <= '23:59') AS e, SUM(weather = 'sunny') AS s FROM checkins WHERE user_id = ?"),
    q("SELECT COUNT(*) AS v FROM activities WHERE user_id = ? AND type = 'tool'"),
  ]);
  const f = (i, k = 'v') => (r[i].results[0] && r[i].results[0][k]) || 0;
  const u = r[1].results[0] || {};
  const openDay = await getSettingSafe(db, 'open_day');
  const early = openDay && u.c && u.c < Date.parse(openDay + 'T00:00:00+09:00') + 92 * 864e5 ? 1 : 0;
  return {
    checkins: f(0), best_streak: u.v || 0, level: u.lv || 1, breaths: f(2), dawn_breaths: f(3), night_sounds: f(4), cards: f(5), tests: f(6),
    posts: f(7), todak_received: f(7, 't'), max_post_todak: f(7, 'm'), reviews: f(7, 'rv'), comments: f(8), todak_given: f(9),
    bookings: f(10), attended: f(10, 'a'), ch_done: f(11), invites: f(12), early,
    meditates: f(13), med_minutes: Math.floor(f(13, 's') / 60), night_meditates: f(13, 'n'), letters: f(14), postits: f(15), capsule_kinds: f(16), pairs_done: f(17), arts: f(18),
    good_nights: f(19, 'g'), early_nights: f(19, 'e'), sunny_mornings: f(19, 's'), tools: f(20),
  };
}

export async function checkBadges(db, userId) {
  if (!userId) return [];
  const have = new Set((await db.prepare('SELECT badge_id FROM badges_earned WHERE user_id = ?').bind(userId).all()).results.map((r) => r.badge_id));
  const s = await stats(db, userId);
  const fresh = BADGES.filter((b) => !have.has(b.id) && (s[b.stat] || 0) >= b.min);
  if (!fresh.length) return [];
  const now = Date.now();
  await db.batch([
    ...fresh.map((b) => db.prepare('INSERT OR IGNORE INTO badges_earned (user_id, badge_id, created_at) VALUES (?,?,?)').bind(userId, b.id, now)),
    ...fresh.map((b) => db.prepare('INSERT INTO notifications (user_id, kind, text, link, created_at) VALUES (?,?,?,?,?)').bind(userId, 'badge', `${b.icon} '${b.name}' 뱃지를 받았어요`, '/my/#badges', now)),
  ]);
  return fresh.map((b) => ({ id: b.id, icon: b.icon, name: b.name, desc: b.desc }));
}

// 여러 지급을 묶어 클라이언트에 돌려줄 보상 요약
export async function rewardOf(db, userId, awards) {
  const list = awards.filter((a) => a && a.points);
  const badges = await checkBadges(db, userId);
  const levelUp = list.map((a) => a.levelUp).filter(Boolean).pop() || null;
  const mission = await missionBonus(db, userId);
  if (mission && mission.points) list.push(mission);
  const lvl2 = mission && mission.levelUp;
  if (!list.length && !badges.length) return null;
  return { points: list.reduce((s, a) => s + a.points, 0), items: list.map((a) => ({ label: a.label, points: a.points })), levelUp: lvl2 || levelUp, badges };
}

export async function missionStatus(db, userId) {
  const { day } = kst();
  const rows = (await db.prepare("SELECT action, COUNT(*) AS n FROM points_ledger WHERE user_id = ? AND day = ? AND action IN ('checkin','breath','meditate','todak_give','mission') GROUP BY action").bind(userId, day).all()).results;
  const done = Object.fromEntries(rows.map((r) => [r.action, r.n]));
  return { missions: MISSIONS.map(({ actions, ...m }) => ({ ...m, done: (actions || [m.id]).some((a) => done[a]) })), bonus: !!done.mission };
}

async function missionBonus(db, userId) {
  const st = await missionStatus(db, userId);
  if (st.bonus || !st.missions.every((m) => m.done)) return null;
  return award(db, userId, 'mission');
}
