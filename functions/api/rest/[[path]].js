// 오늘 밤: 아침 하늘(수면 기록), 숨 고르기·소리·카드·테스트·계산기 기록, 오늘의 하늘
import { route, json, fail, readJson, clip, int, kst, addDays, hasCrisisWords } from '../../../server/util.js';
import { ready } from '../../../server/schema.js';
import { currentUser, requireUser } from '../../../server/auth.js';
import { award, rewardOf } from '../../../server/game.js';
import { logChallengeDay } from '../../../server/challenge.js';
import MED from '../../../public/assets/data/meditations.json';

const MED_LEN = Object.fromEntries(MED.items.map((m) => [m.id, m.min * 60]));

export const WEATHERS = { sunny: 5, partly: 4, fog: 3, cloudy: 3, rain: 2, storm: 1 };
const TAGS = ['푹 잤어요', '개운해요', '꿈을 꿨어요', '뒤척였어요', '일찍 깼어요', '늦게 잤어요', '낮잠 잤어요', '몸이 무거워요', '설레요', '걱정돼요', '평온해요', '고마워요'];
const TYPES = ['scatter', 'sunset', 'puffy', 'feather', 'fog', 'cotton'];
const TOOLS = ['caffeine', 'jetlag', 'bedtime', 'shift', 'travel', 'debt'];
const hhmm = (v) => (/^([01]\d|2[0-3]):[0-5]\d$/.test(String(v || '')) ? String(v) : null);
const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };
// 잠자리에 든 시각과 일어난 시각으로 실제 잔 시간(분)을 어림
export function sleepMinutes(bed, wake, latency = 0, waso = 0) {
  if (!bed || !wake) return null;
  let inBed = toMin(wake) - toMin(bed);
  if (inBed <= 0) inBed += 1440;
  if (inBed > 960) return null;
  return Math.max(0, inBed - latency - waso);
}

async function checkin(ctx) {
  const db = ctx.env.DB;
  const u = await requireUser(ctx);
  const b = await readJson(ctx.request);
  if (!(b.weather in WEATHERS)) return fail('weather_required');
  const energy = int(b.energy, 3, 1, 5);
  const tags = Array.isArray(b.tags) ? b.tags.filter((t) => TAGS.includes(t)).slice(0, 5) : [];
  const memo = clip(b.memo, 140);
  const bed = hhmm(b.bed), wake = hhmm(b.wake), caffeine = hhmm(b.caffeine);
  const latency = b.latency === '' || b.latency == null ? null : int(b.latency, 0, 0, 300);
  const wakes = b.wakes === '' || b.wakes == null ? null : int(b.wakes, 0, 0, 20);
  const waso = int(b.waso, 0, 0, 300);
  const nap = b.nap === '' || b.nap == null ? null : int(b.nap, 0, 0, 300);
  const sleepMin = sleepMinutes(bed, wake, latency || 0, waso);
  const { day, hour } = kst();
  const existing = await db.prepare('SELECT id, bed, wake FROM checkins WHERE user_id = ? AND day = ?').bind(u.id, day).first();
  const vals = [b.weather, energy, JSON.stringify(tags), memo, bed, wake, latency, wakes, sleepMin, nap, caffeine];
  if (existing) {
    await db.prepare('UPDATE checkins SET weather = ?, energy = ?, tags = ?, memo = ?, bed = ?, wake = ?, latency = ?, wakes = ?, sleep_min = ?, nap_min = ?, caffeine = ? WHERE id = ?').bind(...vals, existing.id).run();
  } else {
    await db.prepare('INSERT INTO checkins (weather, energy, tags, memo, bed, wake, latency, wakes, sleep_min, nap_min, caffeine, user_id, day, created_at) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?)').bind(...vals, u.id, day, Date.now()).run();
  }
  const awards = [];
  if (bed && wake) awards.push(await award(db, u.id, 'sleeplog'));
  let streak = u.streak;
  if (!existing) {
    streak = u.last_checkin === addDays(day, -1) ? u.streak + 1 : 1;
    await db.prepare('UPDATE users SET streak = ?, best_streak = MAX(best_streak, ?), last_checkin = ? WHERE id = ?').bind(streak, streak, day, u.id).run();
    awards.push(await award(db, u.id, 'checkin'));
    if (streak % 30 === 0) awards.push(await award(db, u.id, 'streak30', { ref: day }));
    else if (streak % 7 === 0) awards.push(await award(db, u.id, 'streak7', { ref: day }));
    const wc = await db.prepare("SELECT * FROM challenges WHERE slug = 'weather-21'").first();
    if (wc) {
      const r = await logChallengeDay(db, u.id, wc);
      if (r.awards) awards.push(...r.awards);
    }
  }
  // 힘든 날이 이어지는지 확인
  const hard = await db.prepare("SELECT COUNT(*) AS n FROM checkins WHERE user_id = ? AND day >= ? AND weather IN ('storm','rain')").bind(u.id, addDays(day, -6)).first();
  const help = hasCrisisWords(memo || '') || (b.weather === 'storm' && hard.n >= 3);
  const reward = await rewardOf(db, u.id, awards);
  const wk = await db.prepare('SELECT AVG(sleep_min) AS avg, COUNT(sleep_min) AS n FROM checkins WHERE user_id = ? AND day >= ? AND sleep_min IS NOT NULL').bind(u.id, addDays(day, -6)).first();
  return json({ ok: true, day, streak, updated: !!existing, help, reward, hour, sleepMin, weekAvg: wk && wk.n ? Math.round(wk.avg) : null, weekN: wk ? wk.n : 0 });
}

async function todayCheckin(ctx) {
  const u = await currentUser(ctx);
  if (!u || u.status !== 'active') return json({ ok: true, item: null });
  const row = await ctx.env.DB.prepare('SELECT day, weather, energy, tags, memo, bed, wake, latency, wakes, sleep_min, nap_min, caffeine FROM checkins WHERE user_id = ? AND day = ?').bind(u.id, kst().day).first();
  return json({ ok: true, item: row ? { ...row, tags: JSON.parse(row.tags || '[]') } : null, streak: u.streak });
}

async function activity(ctx) {
  const db = ctx.env.DB;
  const u = await requireUser(ctx);
  const b = await readJson(ctx.request);
  const { day, hour } = kst();
  const type = b.type;
  let value = null, action = null;
  if (type === 'breath') {
    const sec = int(b.value, 0, 0, 3600);
    if (sec < 50) return fail('too_short');
    value = String(sec); action = 'breath';
  } else if (type === 'sound') {
    const sec = int(b.value, 0, 0, 7200);
    if (sec < 600) return fail('too_short');
    value = String(sec); action = 'sound';
  } else if (type === 'card') {
    value = String(int(b.value, 0, 0, 999)); action = 'card';
  } else if (type === 'test') {
    if (!TYPES.includes(b.value)) return fail('bad_type');
    value = b.value; action = 'test';
    await db.prepare('UPDATE users SET rest_type = ? WHERE id = ?').bind(value, u.id).run();
  } else if (type === 'tool') {
    if (!TOOLS.includes(b.value)) return fail('bad_type');
    value = b.value; action = 'tool';
  } else if (type === 'meditate') {
    // value: 잠 이야기 id 또는 'timer', sec: 실제로 들은 시간(초)
    const id = String(b.value || '');
    const sec = int(b.sec, 0, 0, 7200);
    const full = id === 'timer' ? 0 : MED_LEN[id];
    if (id !== 'timer' && !full) return fail('bad_type');
    const need = id === 'timer' ? 120 : Math.min(full * 0.6, 240);
    if (sec < need) return fail('too_short');
    value = `${id}|${sec}`; action = 'meditate';
  } else return fail('bad_type');
  // 같은 종류는 잠깐 사이에 두 번 기록하지 않음
  const recent = await db.prepare('SELECT 1 FROM activities WHERE user_id = ? AND type = ? AND created_at > ?').bind(u.id, type, Date.now() - (type === 'card' || type === 'tool' ? 2000 : 45000)).first();
  if (recent) return json({ ok: true, reward: null });
  await db.prepare('INSERT INTO activities (user_id, type, value, day, hour, created_at) VALUES (?,?,?,?,?,?)').bind(u.id, type, value, day, hour, Date.now()).run();
  const awards = [await award(db, u.id, action)];
  if (type === 'meditate') {
    const ch = await db.prepare("SELECT * FROM challenges WHERE slug = 'meditate-7' AND status = 'open'").first();
    if (ch) { const r = await logChallengeDay(db, u.id, ch); if (r.awards) awards.push(...r.awards); }
  }
  const reward = await rewardOf(db, u.id, awards);
  return json({ ok: true, reward });
}

async function pulse(ctx) {
  const db = ctx.env.DB;
  const { day } = kst();
  const r = await db.batch([
    db.prepare('SELECT weather, COUNT(*) AS n FROM checkins WHERE day = ? GROUP BY weather').bind(day),
    db.prepare("SELECT type, COUNT(*) AS n, COUNT(DISTINCT user_id) AS u FROM activities WHERE day = ? GROUP BY type").bind(day),
    db.prepare("SELECT COUNT(DISTINCT user_id) AS n FROM points_ledger WHERE day = ? AND action != 'attend'").bind(day),
    db.prepare('SELECT AVG(sleep_min) AS avg, COUNT(sleep_min) AS n FROM checkins WHERE day = ? AND sleep_min IS NOT NULL').bind(day),
  ]);
  const sl = r[3].results[0] || {};
  const weather = r[0].results;
  const total = weather.reduce((s, w) => s + w.n, 0);
  const acts = Object.fromEntries(r[1].results.map((a) => [a.type, a.n]));
  return json({ ok: true, day, checkins: total, weather: total >= 5 ? weather : null, breaths: acts.breath || 0, meditates: acts.meditate || 0, sounds: acts.sound || 0, cards: acts.card || 0, active: r[2].results[0].n, avgSleep: sl.n >= 5 ? Math.round(sl.avg) : null });
}

const withDb = (fn) => async (ctx, p) => { await ready(ctx.env); return fn(ctx, p); };

export const onRequest = (ctx) => route(ctx, [
  ['POST', 'checkin', withDb(checkin)],
  ['GET', 'checkin', withDb(todayCheckin)],
  ['POST', 'activity', withDb(activity)],
  ['GET', 'pulse', withDb(pulse)],
]);
