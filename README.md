# 룰리즈 Lullies

잘 자고 싶은 사람들의 구름 마을. 수면 기록, 잠 준비, 잠 이야기, 수면 계산기, 커뮤니티와 오프라인 프로그램을 한곳에 모은 수면 습관 플랫폼입니다.

- 사이트: https://lullies.pages.dev
- 관리자: https://lullies.pages.dev/admin/
- 운영: 주식회사 블랭크 · spaceblank0100@gmail.com

## 주요 기능

| 영역 | 경로 | 내용 |
| --- | --- | --- |
| 오늘 밤 | `/tonight/` | 잠 준비 게이지, 아침 하늘(지난밤 수면 기록), 숨 고르기, 소리 믹서, 잠 카드 |
| 잠 이야기 | `/stories/` | 잠 이야기·바디스캔·한밤중 SOS·낮잠·아침 루틴 16편, 화면 어둡게 모드 |
| 14일 수면일지 | `/diary/` | 브라우저에만 저장되는 수면일지, 실제 수면 시간·사회적 시차 계산 |
| 수면 계산기 | `/tools/` | 카페인 잔량, 사회적 시차, 취침 시각 역산, 야간 근무 수면표, 시차 준비표 |
| 잠 유형 테스트 | `/test/` | 여섯 가지 구름 유형, 확인할 신호 안내, 공유용 결과 페이지 |
| 수면 백과 | `/library/` | 수면 백서 15장 요약, 용어, 상담 진료과, 참고 자료 |
| 구름 마을 | `/village/` | 잘 자 편지, 별빛 메모 벽, 잠꾸러기 도감, 잠 궁합 테스트, 밤하늘 갤러리 |
| 프로그램 | `/programs/` | 눕는 모임, 낮잠 라운지, 14일 잠 리셋 등 예약 신청 |
| 커뮤니티·챌린지 | `/community/`, `/challenges/` | 게시판 10개, 수면 챌린지 7개 |
| 등급·랭킹 | `/guide/`, `/ranking/` | 솜 포인트, 구름 등급 7단계, 뱃지 42종, 랭킹 5종 |
| 관리자 | `/admin/` | 방문·페이지뷰·유입·가입·예약 KPI, 수면 지표, 예약·회원·게시판 관리 |

## 구조

```
public/            정적 파일(배포 폴더)
  assets/          css, js, data(json), img
  admin/           관리자 화면
functions/api/     Cloudflare Pages Functions (API)
server/            DB 스키마·포인트·인증 공용 코드
tools/build.py     tools/pages/*.html 본문에 공통 머리·메뉴·푸터를 입혀 public/에 HTML 생성
tools/og.py        공유 미리보기 이미지와 아이콘 생성
```

페이지 문구를 고친 뒤에는 `python3 tools/build.py`를 실행해 `public/`의 HTML을 다시 만듭니다. GitHub에 올리면 Cloudflare Pages가 자동으로 다시 배포합니다.

## Cloudflare 설정

1. D1 데이터베이스 `lullies-db`를 만들고 id를 `wrangler.toml`에 적습니다. 테이블과 기본 데이터는 첫 요청 때 자동으로 만들어집니다.
2. Pages 프로젝트 `lullies`를 이 저장소와 연결합니다. 빌드 명령은 비우고, 출력 폴더는 `public`입니다.
3. Pages 프로젝트 설정 > 바인딩에서 D1 `DB` → `lullies-db`가 연결됐는지 확인합니다.
4. 환경 변수(비밀)
   - `ADMIN_PASSWORD`: 관리자 비밀번호 (직접 입력)
   - 선택: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `KAKAO_REST_KEY`, `KAKAO_CLIENT_SECRET` (관리자 > 로그인 연동 화면에서도 입력 가능)

소셜 로그인 리디렉트 주소
- 구글: `https://lullies.pages.dev/api/auth/google/callback`
- 카카오: `https://lullies.pages.dev/api/auth/kakao/callback`

## 안전 원칙

- 진단·치료를 약속하지 않습니다. 수면무호흡, 운전 중 졸음, 기분 변화 같은 신호는 진료를 먼저 안내합니다.
- 수면제·멜라토닌·보충제를 권하거나 팔지 않습니다.
- 수면 기록은 본인만 볼 수 있고, 14일 수면일지는 브라우저에만 저장됩니다.
- 위기 연락처: 자살예방상담 109, 정신건강위기상담 1577-0199, 응급 119

## 검색 노출(SEO·GEO·AEO) 관리

- 대표 주소는 https://lullies.kr 입니다. `functions/_middleware.js`가 www.lullies.kr과 lullies.pages.dev 방문을 lullies.kr로 301 이동시킵니다(lullies.kr이 응답할 때만).
- 글 추가·수정: `tools/articles.py`(꿀잠 가이드 원고)를 고친 뒤 아래 순서로 실행합니다.
  1. `python3 tools/build_seo.py` — /sleep/ 글, /stories/<id>/ 원고 페이지, 제목·설명·canonical·구조화 데이터, sitemap·rss·llms.txt·robots.txt 생성
  2. `python3 tools/update_pages.py` — 메뉴·로고·하단 탭·버전 문자열
  3. `python3 tools/build_night.py` — 야간 모드 색
- 검색엔진 소유 확인 코드(네이버·구글·빙·다음)와 IndexNow 전송은 관리자 > 설정 > 검색 등록·SEO 에서 합니다.
- 커뮤니티 글과 체험 프로그램은 `/sitemap-community.xml`이 DB에서 바로 만듭니다.
