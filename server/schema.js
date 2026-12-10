// D1 테이블 정의와 첫 실행 시 기본 데이터
import { kst, addDays, today } from './util.js';

export const SCHEMA_VERSION = '4';

const DDL = [
  `CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT)`,
  `CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    email TEXT UNIQUE, pw_hash TEXT, pw_salt TEXT,
    provider TEXT NOT NULL DEFAULT 'email', provider_id TEXT,
    nickname TEXT UNIQUE, bio TEXT, avatar TEXT DEFAULT '☁️|sky',
    role TEXT NOT NULL DEFAULT 'member', status TEXT NOT NULL DEFAULT 'active',
    points INTEGER NOT NULL DEFAULT 0, level INTEGER NOT NULL DEFAULT 1,
    streak INTEGER NOT NULL DEFAULT 0, best_streak INTEGER NOT NULL DEFAULT 0, last_checkin TEXT,
    rank_public INTEGER NOT NULL DEFAULT 1, marketing INTEGER NOT NULL DEFAULT 0,
    rest_type TEXT, ref_code TEXT UNIQUE, referred_by INTEGER,
    fail_count INTEGER NOT NULL DEFAULT 0, locked_until INTEGER,
    signup_channel TEXT, created_at INTEGER NOT NULL, last_seen INTEGER,
    UNIQUE(provider, provider_id))`,
  `CREATE TABLE IF NOT EXISTS sessions (token_hash TEXT PRIMARY KEY, user_id INTEGER NOT NULL, kind TEXT NOT NULL DEFAULT 'user', created_at INTEGER, expires_at INTEGER)`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_user ON sessions(user_id)`,
  `CREATE TABLE IF NOT EXISTS oauth_states (state TEXT PRIMARY KEY, provider TEXT, next TEXT, ref TEXT, created_at INTEGER)`,
  `CREATE TABLE IF NOT EXISTS points_ledger (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, action TEXT NOT NULL, points INTEGER NOT NULL, ref TEXT, label TEXT, day TEXT NOT NULL, created_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_ledger_user ON points_ledger(user_id, action, day)`,
  `CREATE INDEX IF NOT EXISTS idx_ledger_time ON points_ledger(created_at)`,
  `CREATE TABLE IF NOT EXISTS badges_earned (user_id INTEGER NOT NULL, badge_id TEXT NOT NULL, created_at INTEGER NOT NULL, PRIMARY KEY(user_id, badge_id))`,
  `CREATE TABLE IF NOT EXISTS notifications (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, kind TEXT, text TEXT, link TEXT, is_read INTEGER NOT NULL DEFAULT 0, created_at INTEGER)`,
  `CREATE INDEX IF NOT EXISTS idx_notif_user ON notifications(user_id, is_read)`,
  `CREATE TABLE IF NOT EXISTS checkins (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, day TEXT NOT NULL, weather TEXT NOT NULL, energy INTEGER, tags TEXT, memo TEXT, created_at INTEGER,
    bed TEXT, wake TEXT, latency INTEGER, wakes INTEGER, sleep_min INTEGER, nap_min INTEGER, caffeine TEXT, UNIQUE(user_id, day))`,
  `CREATE INDEX IF NOT EXISTS idx_checkins_day ON checkins(day)`,
  `CREATE TABLE IF NOT EXISTS activities (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, type TEXT NOT NULL, value TEXT, day TEXT NOT NULL, hour INTEGER, created_at INTEGER)`,
  `CREATE INDEX IF NOT EXISTS idx_act_user ON activities(user_id, type)`,
  `CREATE INDEX IF NOT EXISTS idx_act_day ON activities(day, type)`,
  `CREATE TABLE IF NOT EXISTS classes (
    id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, category TEXT, title TEXT NOT NULL, summary TEXT, description TEXT,
    leader TEXT, leader_intro TEXT, area TEXT, place TEXT, address TEXT, price INTEGER NOT NULL DEFAULT 0, capacity INTEGER NOT NULL DEFAULT 10,
    duration INTEGER NOT NULL DEFAULT 90, emoji TEXT, color TEXT, includes TEXT, notice TEXT, lang TEXT DEFAULT 'ko', first_ok INTEGER NOT NULL DEFAULT 1,
    recur TEXT, status TEXT NOT NULL DEFAULT 'open', sort INTEGER NOT NULL DEFAULT 0, created_at INTEGER,
    unit TEXT NOT NULL DEFAULT 'person', team_size INTEGER NOT NULL DEFAULT 1)`,
  `CREATE TABLE IF NOT EXISTS class_sessions (id INTEGER PRIMARY KEY AUTOINCREMENT, class_id INTEGER NOT NULL, starts_at TEXT NOT NULL, capacity INTEGER, status TEXT NOT NULL DEFAULT 'open', UNIQUE(class_id, starts_at))`,
  `CREATE INDEX IF NOT EXISTS idx_sessions_time ON class_sessions(starts_at)`,
  `CREATE TABLE IF NOT EXISTS bookings (
    id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, class_id INTEGER NOT NULL, session_id INTEGER NOT NULL,
    people INTEGER NOT NULL DEFAULT 1, name TEXT, phone TEXT, memo TEXT, status TEXT NOT NULL DEFAULT 'requested', admin_memo TEXT,
    channel TEXT, created_at INTEGER NOT NULL, updated_at INTEGER)`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_session ON bookings(session_id, status)`,
  `CREATE INDEX IF NOT EXISTS idx_bookings_user ON bookings(user_id)`,
  `CREATE TABLE IF NOT EXISTS posts (
    id INTEGER PRIMARY KEY AUTOINCREMENT, board TEXT NOT NULL, user_id INTEGER NOT NULL, title TEXT, body TEXT NOT NULL, class_id INTEGER,
    todak_count INTEGER NOT NULL DEFAULT 0, comment_count INTEGER NOT NULL DEFAULT 0, views INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'visible', pinned INTEGER NOT NULL DEFAULT 0, flagged INTEGER NOT NULL DEFAULT 0,
    created_at INTEGER NOT NULL, updated_at INTEGER, anon INTEGER NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS idx_posts_board ON posts(board, status, created_at)`,
  `CREATE INDEX IF NOT EXISTS idx_posts_user ON posts(user_id)`,
  `CREATE TABLE IF NOT EXISTS comments (id INTEGER PRIMARY KEY AUTOINCREMENT, post_id INTEGER NOT NULL, user_id INTEGER NOT NULL, body TEXT NOT NULL, status TEXT NOT NULL DEFAULT 'visible', flagged INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL, anon INTEGER NOT NULL DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS idx_comments_post ON comments(post_id)`,
  `CREATE TABLE IF NOT EXISTS todaks (post_id INTEGER NOT NULL, user_id INTEGER NOT NULL, created_at INTEGER, PRIMARY KEY(post_id, user_id))`,
  `CREATE INDEX IF NOT EXISTS idx_todaks_user ON todaks(user_id, created_at)`,
  `CREATE TABLE IF NOT EXISTS reports (id INTEGER PRIMARY KEY AUTOINCREMENT, target_type TEXT, target_id INTEGER, user_id INTEGER, reason TEXT, status TEXT NOT NULL DEFAULT 'open', created_at INTEGER)`,
  `CREATE TABLE IF NOT EXISTS challenges (id INTEGER PRIMARY KEY AUTOINCREMENT, slug TEXT UNIQUE, title TEXT, summary TEXT, how TEXT, days INTEGER, points INTEGER, emoji TEXT, color TEXT, status TEXT NOT NULL DEFAULT 'open', sort INTEGER DEFAULT 0)`,
  `CREATE TABLE IF NOT EXISTS challenge_joins (user_id INTEGER NOT NULL, challenge_id INTEGER NOT NULL, joined_at INTEGER, days_done INTEGER NOT NULL DEFAULT 0, last_day TEXT, completed_at INTEGER, PRIMARY KEY(user_id, challenge_id))`,
  `CREATE TABLE IF NOT EXISTS challenge_logs (user_id INTEGER NOT NULL, challenge_id INTEGER NOT NULL, day TEXT NOT NULL, created_at INTEGER, PRIMARY KEY(user_id, challenge_id, day))`,
  `CREATE TABLE IF NOT EXISTS forms (id INTEGER PRIMARY KEY AUTOINCREMENT, kind TEXT NOT NULL, user_id INTEGER, name TEXT, org TEXT, phone TEXT, email TEXT, payload TEXT, status TEXT NOT NULL DEFAULT 'new', memo TEXT, channel TEXT, created_at INTEGER NOT NULL, updated_at INTEGER)`,
  `CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT, ts INTEGER NOT NULL, day TEXT NOT NULL, hour INTEGER, dow INTEGER,
    vid TEXT, sid TEXT, user_id INTEGER, type TEXT NOT NULL, path TEXT, label TEXT, ref_host TEXT, channel TEXT,
    utm_source TEXT, utm_medium TEXT, utm_campaign TEXT, device TEXT, lang TEXT, country TEXT,
    value INTEGER, scroll INTEGER, landing INTEGER DEFAULT 0, new_visitor INTEGER DEFAULT 0)`,
  `CREATE INDEX IF NOT EXISTS idx_events_day ON events(day, type)`,
  `CREATE INDEX IF NOT EXISTS idx_events_sid ON events(sid)`,
  // v4: 구름 마을
  `CREATE TABLE IF NOT EXISTS letters (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT UNIQUE NOT NULL, user_id INTEGER NOT NULL, to_name TEXT, from_name TEXT, flowers TEXT, wrap TEXT, message TEXT,
    opens INTEGER NOT NULL DEFAULT 0, first_open INTEGER, status TEXT NOT NULL DEFAULT 'visible', created_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_letters_user ON letters(user_id, created_at)`,
  `CREATE TABLE IF NOT EXISTS postits (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, text TEXT NOT NULL, color TEXT, anon INTEGER NOT NULL DEFAULT 1,
    hearts INTEGER NOT NULL DEFAULT 0, theme TEXT, status TEXT NOT NULL DEFAULT 'visible', created_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_postits ON postits(status, theme, id)`,
  `CREATE TABLE IF NOT EXISTS postit_hearts (postit_id INTEGER NOT NULL, user_id INTEGER NOT NULL, created_at INTEGER, PRIMARY KEY(postit_id, user_id))`,
  `CREATE TABLE IF NOT EXISTS capsules (user_id INTEGER NOT NULL, item TEXT NOT NULL, count INTEGER NOT NULL DEFAULT 1, first_at INTEGER, PRIMARY KEY(user_id, item))`,
  `CREATE TABLE IF NOT EXISTS capsule_pulls (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, item TEXT NOT NULL, dup INTEGER NOT NULL DEFAULT 0, day TEXT NOT NULL, created_at INTEGER NOT NULL)`,
  `CREATE INDEX IF NOT EXISTS idx_pulls_user ON capsule_pulls(user_id, day)`,
  `CREATE TABLE IF NOT EXISTS pairs (id INTEGER PRIMARY KEY AUTOINCREMENT, code TEXT UNIQUE NOT NULL, user_id INTEGER, a_name TEXT, rel TEXT, a_answers TEXT, a_values TEXT,
    b_name TEXT, b_user_id INTEGER, b_guess TEXT, b_answers TEXT, b_values TEXT, ip_hash TEXT, created_at INTEGER NOT NULL, done_at INTEGER)`,
  `CREATE INDEX IF NOT EXISTS idx_pairs_user ON pairs(user_id)`,
  `CREATE TABLE IF NOT EXISTS arts (id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL, title TEXT, params TEXT NOT NULL, hearts INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'visible', created_at INTEGER NOT NULL)`,
  `CREATE TABLE IF NOT EXISTS art_hearts (art_id INTEGER NOT NULL, user_id INTEGER NOT NULL, created_at INTEGER, PRIMARY KEY(art_id, user_id))`,
];

// 이미 운영 중인 DB에 새 열을 더함 (이미 있으면 건너뜀)
const ALTERS = [
  "ALTER TABLE checkins ADD COLUMN bed TEXT", "ALTER TABLE checkins ADD COLUMN wake TEXT", "ALTER TABLE checkins ADD COLUMN latency INTEGER",
  "ALTER TABLE checkins ADD COLUMN wakes INTEGER", "ALTER TABLE checkins ADD COLUMN sleep_min INTEGER", "ALTER TABLE checkins ADD COLUMN nap_min INTEGER", "ALTER TABLE checkins ADD COLUMN caffeine TEXT",
  "ALTER TABLE posts ADD COLUMN anon INTEGER NOT NULL DEFAULT 0",
  "ALTER TABLE comments ADD COLUMN anon INTEGER NOT NULL DEFAULT 0",
  "ALTER TABLE classes ADD COLUMN unit TEXT NOT NULL DEFAULT 'person'",
  "ALTER TABLE classes ADD COLUMN team_size INTEGER NOT NULL DEFAULT 1",
];

const DUO = [
  { kind: 'duo', category: 'sound', title: '둘이 눕는 사운드 배스', emoji: '👫', color: 'lilac', price: 50000, unit: 'team', team_size: 2, capacity: 8, duration: 80,
    area: '홍대', place: '쏘플파티룸 (지점은 확정 후 안내)', summary: '연인, 친구, 가족과 한 매트에 나란히 누워 듣는 80분. 끝나면 둘의 잠 궁합 카드를 드려요.',
    description: '두 사람이 한 매트를 나눠 쓰는 프라이빗 구성이에요. 처음 15분은 둘이 숨을 맞추고, 45분은 싱잉볼과 빗소리 속에서 쉬고, 마지막 20분은 질문 카드로 서로의 잠버릇과 꿀잠 조건을 이야기해요. 끝나면 잠 궁합 카드를 인쇄해 드려요.',
    includes: '2인 매트, 담요, 눈베개, 질문 카드, 잠 궁합 카드 인쇄', notice: '2인 1팀 가격이에요. 예약할 때 팀 수를 골라 주세요.', recur: { dows: [5], time: '20:00' }, sort: 0 },
  { kind: 'duo', category: 'talk', title: '같이 자는 두 사람의 잠 대화', emoji: '🛏️', color: 'peach', price: 60000, unit: 'team', team_size: 2, capacity: 6, duration: 90,
    area: '신촌', place: '레스텔 신촌', summary: '빛, 소리, 온도, 잠드는 시각. 서로 다른 밤을 한 방에서 맞춰 가는 2인 워크숍.',
    description: '함께 자는 두 사람이 서로의 잠 습관을 확인하고, 침실의 빛과 소리, 이불과 온도, 잠드는 시각을 어떻게 맞출지 같이 정해 봐요. 진행자는 질문과 정리만 돕고 판단하지 않아요. 코골이나 숨 멎음이 걱정되면 상담할 수 있는 곳을 안내해 드려요.',
    includes: '2인 워크북, 침실 점검표, 따뜻한 무카페인 차', notice: '2인 1팀 가격이에요. 부부, 연인, 가족, 룸메이트 모두 좋아요.', recur: { dows: [6], time: '14:00' }, sort: 0 },
];

const CLASSES = [
  { kind: 'program', category: 'reset', title: '14일 잠 리셋', emoji: '🗓️', color: 'sky', price: 89000, capacity: 20, duration: 90,
    area: '온라인+오프라인', place: '첫 모임 레스텔 신촌, 이후 온라인', summary: '첫 주는 평소대로 기록하고, 둘째 주는 한 가지만 바꿔요. 코치가 14일 일지를 함께 읽어 드려요.',
    description: '1일차 오프라인 킥오프에서 수면일지 쓰는 법과 내 잠 유형을 확인해요. 1주차는 평소대로 지내며 기록에 익숙해지고, 7일차에 코치가 일지를 읽고 바꿔 볼 한 가지를 함께 정해요. 2주차는 그 한 가지만 실험하고, 14일차에 전후를 비교한 리포트를 받아요. 의료 행위가 아니며, 진료가 필요해 보이면 상담할 곳을 안내해 드려요.',
    includes: '킥오프 모임, 14일 일지 코멘트 2회, 전후 비교 리포트, 기수 단톡방', notice: '기수는 8명 이상 모이면 열려요. 교대근무, 육아, 수험생 가족 트랙을 함께 운영해요.', recur: null, sort: 1, oneoff: 'program' },
  { kind: 'oneday', category: 'sound', title: '눕는 모임: 싱잉볼 사운드 배스', emoji: '🎐', color: 'mint', price: 35000, capacity: 15, duration: 90,
    area: '건대입구', place: '메가스팟 건대', summary: '매트에 누워 듣기만 하면 되는 90분. 퇴근 후 몸의 긴장을 소리로 풀어요.',
    description: '처음 10분은 호흡으로 몸을 내려놓고, 60분은 싱잉볼과 공, 빗소리 속에서 쉬고, 마지막 20분은 따뜻한 무카페인 차와 함께 오늘 밤 잠들기 루틴을 하나씩 가져가요. 잠들어도 괜찮아요. 그게 이 모임의 목적이에요.',
    includes: '매트, 담요, 눈베개, 무카페인 차', notice: '편한 옷차림으로 오세요. 시작 10분 전부터 입장할 수 있어요.', recur: { dows: [3], time: '19:30' }, sort: 2 },
  { kind: 'oneday', category: 'nap', title: '점심 20분 낮잠 라운지', emoji: '😴', color: 'sun', price: 9900, capacity: 12, duration: 40,
    area: '홍대', place: '쏘플파티룸 홍대 (낮 시간 라운지)', summary: '점심시간 40분, 어둡고 조용한 방에서 20분 낮잠을 자고 개운하게 돌아가요.',
    description: '입장해서 5분은 자리를 잡고, 20분은 암막과 백색소음 속에서 낮잠을 자고, 마지막 10분은 조명을 천천히 밝히며 물 한 잔과 스트레칭으로 깨어나요. 깊이 잠들지 않도록 시간을 지켜 드려요.',
    includes: '리클라이너 또는 매트, 담요, 안대, 귀마개, 물', notice: '깨우는 시간은 정확히 지켜요. 다음 일정이 있다면 알려 주세요.', recur: { dows: [1, 2, 3, 4, 5], time: '12:20' }, sort: 3 },
  { kind: 'oneday', category: 'reset', title: '잠이 오는 저녁 설계 클래스', emoji: '🌆', color: 'peach', price: 28000, capacity: 12, duration: 90,
    area: '신촌', place: '레스텔 신촌', summary: '아침 빛, 마지막 커피, 업무 마감 시각, 침실 조명. 내 저녁을 거꾸로 계산해 보는 시간.',
    description: '다음 출근일 기상 시각에서 거꾸로 계산해 나만의 저녁 시간표를 만들어요. 카페인 잔량 계산, 침실의 빛과 소리 점검표, 잠들기 전 10분 힘 빼기를 함께 해 보고, 14일 수면일지 쓰는 법도 알려 드려요.',
    includes: '저녁 시간표 워크시트, 침실 점검표, 14일 수면일지', notice: '평소 기상 시각과 마지막 커피 시각을 기억해 오면 좋아요.', recur: { dows: [2], time: '19:30' }, sort: 4 },
  { kind: 'oneday', category: 'body', title: '요가 니드라, 누워서 하는 휴식', emoji: '🧘', color: 'lilac', price: 30000, capacity: 12, duration: 75,
    area: '신촌', place: '레스텔 신촌', summary: '움직임은 거의 없어요. 안내 목소리를 따라 몸 구석구석의 힘을 빼는 시간.',
    description: '가벼운 스트레칭 15분 뒤, 누운 채로 몸의 각 부분을 차례로 느끼는 안내를 따라가요. 집에서 혼자 할 수 있도록 10분 버전 음성을 룰리즈 잠 이야기로 이어서 들을 수 있어요.',
    includes: '매트, 담요, 눈베개', notice: '운동복이 아니어도 괜찮아요.', recur: { dows: [4], time: '20:00' }, sort: 5 },
  { kind: 'oneday', category: 'family', title: '아이 잠 루틴 부모 클래스', emoji: '🧸', color: 'rose', price: 25000, capacity: 12, duration: 90,
    area: '홍대', place: '쏘플파티룸 (지점은 확정 후 안내)', summary: '저녁의 끝을 알려 주는 순서 만들기. 보호자도 잘 수 있는 밤을 함께 설계해요.',
    description: '연령별로 달라지는 아이의 잠을 이해하고, 목욕, 책, 불 끄기처럼 매일 같은 순서로 저녁을 닫는 루틴을 만들어요. 돌 전 아기의 안전한 잠자리 원칙과, 보호자끼리 쉬는 시간을 나누는 교대표도 함께 써 봐요. 아이의 코골이나 숨 멎음이 걱정되면 소아청소년과 상담을 안내해 드려요.',
    includes: '루틴 카드, 보호자 교대표, 아이와 듣는 잠 이야기', notice: '아이와 함께 와도 돼요. 놀이 공간이 있어요.', recur: { dows: [6], time: '10:30' }, sort: 6 },
  { kind: 'online', category: 'reset', title: '교대근무자 수면 설계 모임', emoji: '🌃', color: 'night', price: 0, capacity: 30, duration: 50,
    area: '온라인', place: '줌 (신청 후 링크 안내)', summary: '야간 근무 뒤 아침에 자야 하는 사람들끼리, 연속 근무일의 잠 시간표를 함께 짜요.',
    description: '근무표를 보며 주된 수면 시각, 퇴근길 빛 가리기, 쉬는 날 리듬 되돌리기를 정해요. 퇴근길 졸음운전 예방 수칙도 함께 확인해요. 오픈 기간에는 무료예요.',
    includes: '연속 야간 근무 수면표 템플릿', notice: '카메라는 꺼도 괜찮아요. 근무 끝나고 편하게 들어오세요.', recur: { dows: [2], time: '10:30' }, sort: 7 },
  { kind: 'meetup', category: 'body', title: '아침빛 산책 크루', emoji: '🌅', color: 'sage', price: 0, capacity: 15, duration: 50,
    area: '성수', place: '서울숲 (모이는 곳은 신청 후 안내)', summary: '주말 아침, 평일 기상 시각에 맞춰 만나 40분 걷고 따뜻한 음료를 마셔요.',
    description: '쉬는 날에도 기상 시각을 지키기 위한 모임이에요. 휴대폰은 넣어 두고 아침 빛을 받으며 천천히 걸어요. 비가 오면 실내 스트레칭으로 바뀌어요.',
    includes: '따뜻한 음료', notice: '편한 신발을 신고 오세요.', recur: { dows: [0], time: '08:00' }, sort: 8 },
  { kind: 'open', category: 'sound', title: '룰리즈 파자마 나이트', emoji: '🌙', color: 'lilac', price: 15000, capacity: 80, duration: 90,
    area: '건대입구', place: '메가스팟 건대 홀', summary: '한 달에 한 번, 파자마 입고 다 같이 눕고 듣고 쉬는 밤.',
    description: '처음 오는 사람도 부담 없이 경험할 수 있는 큰 모임이에요. 짧은 호흡, 사운드 배스, 잠 이야기 낭독으로 구성되고, 파자마 드레스코드는 자유예요. 친구와 함께 오면 더 좋아요.',
    includes: '매트, 담요, 무카페인 차', notice: '매트가 부족할 수 있어 요가 매트가 있으면 가져와 주세요.', recur: null, sort: 9, oneoff: 'lastFri' },
  { kind: 'program', category: 'talk', title: '잠 고민 4주 소모임', emoji: '🌱', color: 'mint', price: 120000, capacity: 10, duration: 100,
    area: '신촌', place: '레스텔 신촌', summary: '같은 고민을 가진 사람들과 4주 동안 매주 만나 기록하고, 나누고, 한 가지씩 바꿔 봐요.',
    description: '1주차 내 잠의 네 방향 읽기, 2주차 아침 빛과 기상 시각, 3주차 누운 뒤의 생각 다루기, 4주차 나만의 저녁 시간표. 매주 100분 모임과 주중 기록 과제로 진행해요. 치료 프로그램이 아니며, 불면이 3개월 넘게 이어지거나 낮 생활이 힘들면 수면 전문 진료를 안내해 드려요.',
    includes: '4회 모임, 워크북, 14일 수면일지, 기수 단톡방', notice: '첫 모임 시작일 기준으로 4주 연속 진행돼요.', recur: null, sort: 10, oneoff: 'program' },
  { kind: 'oneday', category: 'sound', title: 'Sleep Sound Bath (English)', emoji: '🌏', color: 'sky', price: 35000, capacity: 12, duration: 90,
    area: '신촌', place: 'RESTEL Sinchon', summary: 'An English-language sound bath for people living in or visiting Seoul.',
    description: 'Lie down, breathe, and drift off to singing bowls and soft rain. We finish with caffeine-free Korean tea and a few easy tips for a better night in Seoul.',
    includes: 'Mat, blanket, eye pillow, tea', notice: 'Hosted in English. Korean speakers are welcome too.', lang: 'en', recur: { dows: [6], time: '18:00' }, sort: 11 },
  { kind: 'retreat', category: 'reset', title: '1박 2일 수면 리트릿', emoji: '🏕️', color: 'sage', price: 190000, capacity: 16, duration: 1440,
    area: '경기 근교', place: '장소 확정 후 안내', summary: '해 질 녘 산책, 저녁 사운드 배스, 휴대폰 없는 밤, 아침 빛 걷기로 리듬을 되찾는 하루.',
    description: '오후에 함께 출발해 해 질 녘 숲길을 걷고, 가벼운 저녁 뒤 사운드 배스와 잠 이야기로 밤을 열어요. 휴대폰은 맡겨 두고 자고, 아침에는 같은 시각에 일어나 빛을 받으며 걸어요. 일정이 확정되면 알림 신청자에게 먼저 안내해요.',
    includes: '이동, 숙박, 저녁·아침, 프로그램', notice: '오픈 알림을 신청하면 가장 먼저 소식을 받을 수 있어요.', recur: null, sort: 12, status: 'soon' },
];

const CHALLENGES = [
  { slug: 'wake-same', title: '같은 시각에 일어나기 14일', emoji: '⏰', color: 'sky', days: 14, points: 250, summary: '쉬는 날에도 평소 기상 시각에서 1시간 안에 일어나요.', how: '일어나서 커튼을 열고 인증 버튼을 눌러요. 리듬은 기상 시각에서 시작돼요.' },
  { slug: 'weather-21', title: '아침 하늘 21일', emoji: '🌤️', color: 'mint', days: 21, points: 300, summary: '3주 동안 매일 아침, 지난밤 잠을 기록해요.', how: '오늘 밤 메뉴에서 아침 하늘을 기록하면 자동으로 인증돼요.' },
  { slug: 'morning-light', title: '아침 빛 10분', emoji: '☀️', color: 'sun', days: 7, points: 120, summary: '일어나서 2시간 안에 바깥 빛을 10분 받아요.', how: '출근길 한 정거장 걷기, 창가 커피도 좋아요. 받고 나서 인증해요.' },
  { slug: 'phone-down', title: '잠들기 30분 전 폰 내려놓기', emoji: '📵', color: 'lilac', days: 7, points: 150, summary: '잠들기 30분 전에는 휴대폰을 손 닿지 않는 곳에 둬요.', how: '휴대폰은 침대에서 먼 곳에서 충전하고, 다음 날 아침에 인증해요.' },
  { slug: 'caffeine-noon', title: '커피는 점심까지', emoji: '☕', color: 'peach', days: 7, points: 120, summary: '마지막 카페인을 오후 2시 전으로 옮겨요.', how: '수면 계산기의 카페인 잔량 계산으로 내 마지막 잔 시각을 정해 보세요.' },
  { slug: 'worry-note', title: '저녁 걱정 노트', emoji: '📝', color: 'rose', days: 5, points: 100, summary: '저녁에 걱정 하나와 다음 행동 하나를 적고 잠자리에 들어요.', how: '종이에 적고 접어 두면 끝. 적은 내용은 올리지 않아도 돼요.' },
  { slug: 'meditate-7', title: '잠 이야기 7일', emoji: '🌙', color: 'lilac', days: 7, points: 150, summary: '매일 밤 잠 이야기 하나를 끝까지 들어요.', how: '잠 이야기를 끝까지 들으면 자동으로 인증돼요. 듣다 잠들어도 괜찮아요.' },
];

function lastFridays(fromDay, months = 3) {
  const out = [];
  let d = new Date(fromDay + 'T00:00:00Z');
  for (let m = 0; m < months; m++) {
    const y = d.getUTCFullYear(), mo = d.getUTCMonth();
    const last = new Date(Date.UTC(y, mo + 1, 0));
    while (last.getUTCDay() !== 5) last.setUTCDate(last.getUTCDate() - 1);
    const s = last.toISOString().slice(0, 10);
    if (s >= fromDay) out.push(s);
    d = new Date(Date.UTC(y, mo + 1, 1));
  }
  return out;
}

let readyPromise = null;
export function ready(env) {
  if (!env.DB) throw new Error('DB binding missing');
  if (!readyPromise) readyPromise = init(env.DB).catch((e) => { readyPromise = null; throw e; });
  return readyPromise;
}

async function init(db) {
  try {
    const row = await db.prepare("SELECT value FROM settings WHERE key = 'schema_version'").first();
    if (row && JSON.parse(row.value) === SCHEMA_VERSION) return;
  } catch { /* 처음 실행 */ }
  await db.batch(DDL.map((s) => db.prepare(s)));
  for (const a of ALTERS) { try { await db.prepare(a).run(); } catch { /* 이미 있음 */ } }
  await seed(db);
  await seedV4(db);
  await db.prepare("INSERT INTO settings (key, value) VALUES ('schema_version', ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value")
    .bind(JSON.stringify(SCHEMA_VERSION)).run();
}

async function insertClass(db, c, now) {
  const r = await db.prepare(`INSERT INTO classes (kind, category, title, summary, description, leader, leader_intro, area, place, price, capacity, duration, emoji, color, includes, notice, lang, recur, status, sort, created_at, unit, team_size)
    VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`).bind(
    c.kind, c.category, c.title, c.summary, c.description, '룰리즈 진행팀', '진행자는 프로그램 확정 안내와 함께 소개해 드립니다.',
    c.area, c.place, c.price, c.capacity, c.duration, c.emoji, c.color, c.includes, c.notice, c.lang || 'ko',
    c.recur ? JSON.stringify(c.recur) : null, c.status || 'open', c.sort, now, c.unit || 'person', c.team_size || 1).run();
  return r.meta.last_row_id;
}

// v4에서 새로 생긴 기본 데이터 (기존 DB에도 한 번만 추가)
async function seedV4(db) {
  const now = Date.now();
  for (const c of DUO) {
    const has = await db.prepare('SELECT 1 FROM classes WHERE title = ?').bind(c.title).first();
    if (!has) await insertClass(db, c, now);
  }
  for (const [i, c] of CHALLENGES.entries()) {
    await db.prepare('INSERT OR IGNORE INTO challenges (slug, title, summary, how, days, points, emoji, color, sort) VALUES (?,?,?,?,?,?,?,?,?)')
      .bind(c.slug, c.title, c.summary, c.how, c.days, c.points, c.emoji, c.color, i).run();
  }
  const wall = await db.prepare("SELECT 1 FROM settings WHERE key = 'wall'").first();
  if (!wall) await db.prepare("INSERT INTO settings (key, value) VALUES ('wall', ?)").bind(JSON.stringify({ id: '2026-winter', title: '잠 못 드는 누군가에게', desc: '오늘 밤 쉽게 잠들지 못하는 누군가에게 짧은 굿나잇 한마디를 남겨 주세요. 별빛 메모는 이름 없이 붙어요.' })).run();
  await fillRecurring(db, true);
}

async function seed(db) {
  const now = Date.now();
  const hasClass = await db.prepare('SELECT COUNT(*) AS n FROM classes').first();
  if (!hasClass.n) {
    const t = today();
    for (const c of CLASSES) {
      const id = await insertClass(db, c, now);
      let dates = [];
      if (c.oneoff === 'lastFri') dates = lastFridays(t).map((d) => d + 'T19:30');
      if (c.oneoff === 'program') {
        let d = addDays(t, 7);
        while (new Date(d + 'T00:00:00Z').getUTCDay() !== 1) d = addDays(d, 1);
        dates = [d + 'T19:30', addDays(d, 35) + 'T19:30'];
      }
      for (const s of dates) await db.prepare('INSERT OR IGNORE INTO class_sessions (class_id, starts_at) VALUES (?, ?)').bind(id, s).run();
    }
  }
  const hasCh = await db.prepare('SELECT COUNT(*) AS n FROM challenges').first();
  if (!hasCh.n) {
    let i = 0;
    for (const c of CHALLENGES) {
      await db.prepare('INSERT OR IGNORE INTO challenges (slug, title, summary, how, days, points, emoji, color, sort) VALUES (?,?,?,?,?,?,?,?,?)')
        .bind(c.slug, c.title, c.summary, c.how, c.days, c.points, c.emoji, c.color, i++).run();
    }
  }
  // 운영 계정(공지 작성자)
  let official = await db.prepare("SELECT id FROM users WHERE provider = 'system' AND provider_id = 'official'").first();
  if (!official) {
    const r = await db.prepare(`INSERT INTO users (provider, provider_id, nickname, bio, avatar, role, status, rank_public, created_at)
      VALUES ('system','official','룰리즈','룰리즈 운영팀이에요. 오늘 밤도 포근하게.','☁️|sky','admin','active',0,?)`).bind(now).run();
    official = { id: r.meta.last_row_id };
    const notices = [
      ['룰리즈에 오신 것을 환영해요', '룰리즈는 잘 자고 싶은 사람들이 모여 서로의 밤을 돌보는 곳이에요.\n\n이곳에서 할 수 있는 일\n· 아침마다 지난밤 잠을 아침 하늘로 기록하고 흐름 보기\n· 잠 이야기와 소리 믹서로 잠들기 전 10분 준비하기\n· 14일 수면일지와 수면 계산기로 내 잠의 기준선 만들기\n· 눕는 모임, 낮잠 라운지, 14일 잠 리셋 프로그램 예약하기\n· 챌린지와 커뮤니티에서 함께 꿀잠 습관 만들기\n\n활동할 때마다 솜이 쌓이고, 솜이 모이면 구름 등급이 올라가요. 이슬에서 시작해 은하수까지 가 보세요.'],
      ['커뮤니티 이용 약속', '1. 여기서 들은 이야기는 밖으로 가져가지 않아요.\n2. 조언보다 먼저 들어 주세요. 토닥 하나로도 충분할 때가 많아요.\n3. 진단하거나 약을 권하지 않아요. 수면제, 보충제의 이름과 용량은 의사·약사와 상의해 주세요.\n4. 광고, 포교, 투자 권유, 개인 연락처 요구는 금지예요. 신고가 쌓이면 글이 가려져요.\n5. 힘든 마음이 오래 이어지거나 위급하다고 느끼면 109(자살예방상담), 1577-0199(정신건강위기상담), 119로 바로 연락해 주세요.'],
      ['수면 기록은 이렇게 보관돼요', '아침 하늘 기록(잠든 시각, 일어난 시각, 깬 횟수, 메모)은 나만 볼 수 있어요. 랭킹과 통계에는 기록한 날 수만 쓰이고, 시각과 메모는 쓰이지 않아요.\n\n14일 수면일지는 지금 쓰는 브라우저에만 저장되고 서버로 보내지 않아요. 기기를 바꾸면 일지 화면의 내보내기 기능으로 옮겨 주세요.\n\n마이페이지 > 설정에서 언제든 기록을 지우거나 탈퇴할 수 있어요.'],
    ];
    for (const [title, body] of notices) {
      await db.prepare("INSERT INTO posts (board, user_id, title, body, pinned, created_at) VALUES ('notice', ?, ?, ?, 1, ?)").bind(official.id, title, body, now).run();
    }
  }
  const open = await db.prepare("SELECT value FROM settings WHERE key = 'open_day'").first();
  if (!open) await db.prepare("INSERT INTO settings (key, value) VALUES ('open_day', ?)").bind(JSON.stringify(today())).run();
}

// 반복 일정이 있는 프로그램의 앞으로 4주 회차를 채움 (한 isolate당 30분에 한 번)
let lastFill = 0;
export async function fillRecurring(db, force = false) {
  if (!force && Date.now() - lastFill < 30 * 60e3) return;
  lastFill = Date.now();
  const rows = (await db.prepare("SELECT id, recur FROM classes WHERE recur IS NOT NULL AND status = 'open'").all()).results;
  const t = today();
  const stmts = [];
  for (const c of rows) {
    let r; try { r = JSON.parse(c.recur); } catch { continue; }
    if (!r || !Array.isArray(r.dows) || !/^\d{2}:\d{2}$/.test(r.time || '')) continue;
    for (let i = 1; i <= 28; i++) {
      const d = addDays(t, i);
      if (r.dows.includes(new Date(d + 'T00:00:00Z').getUTCDay())) {
        stmts.push(db.prepare('INSERT OR IGNORE INTO class_sessions (class_id, starts_at) VALUES (?, ?)').bind(c.id, `${d}T${r.time}`));
      }
    }
  }
  if (stmts.length) await db.batch(stmts);
}

export async function getSetting(db, key, fallback = null) {
  const row = await db.prepare('SELECT value FROM settings WHERE key = ?').bind(key).first();
  if (!row) return fallback;
  try { return JSON.parse(row.value); } catch { return fallback; }
}
export async function setSetting(db, key, value) {
  await db.prepare('INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value').bind(key, JSON.stringify(value)).run();
}
export { kst };
