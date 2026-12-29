# 다이어리

일기와 가계부를 적는 개인용 웹 앱입니다. Google 계정으로 로그인하면 폰과 PC에서 같은 내용을 이어서 쓰고, Firebase Firestore에 자동으로 저장됩니다.

- 주소: https://hwarang-gym.github.io/my-diary/

## 구성

- `index.html` — 앱 화면과 동작 (한 파일)
- `sw.js` — 서비스 워커 (앱 껍데기 오프라인 캐시, HTML은 네트워크 우선)
- `manifest.json`, `assets/icon-*.png` — 앱 아이콘·홈 화면 설치 정보
- `firestore.rules` — Firestore 보안 규칙 (로그인한 본인 계정만 읽고 쓰기)
- `보안규칙-붙여넣기.txt` — Firebase 콘솔에 붙여넣을 규칙 원문

## 홈 화면 설치 (PWA)

- 크롬(안드로이드)에서 서비스 워커와 manifest 조건을 갖춰, 열면 "홈 화면에 설치" 제안이 뜹니다.
- 로그인 후 화면에 「홈 화면에 다이어리 설치」 안내가 나타나면 눌러서 설치합니다. 닫으면 이 기기에서는 다시 보이지 않습니다.
- 이미 홈 화면에서 앱처럼 열고 있으면(`display-mode: standalone`) 안내는 나오지 않습니다.
- `sw.js`는 HTML·아이콘·manifest만 캐시하고, Firebase SDK·로그인·Firestore 통신은 캐시하지 않습니다.
- 앱을 새로 배포하면 index.html은 네트워크 우선이라 다음에 열 때 바로 새 화면이 나옵니다.

## 저장 방식

- 브라우저 `localStorage`에 키별로 즉시 저장합니다 (`diary_entry_*`, `ledger_entry_*`, `ledger_categories`, `ledger_recurring`, `ledger_recurring_skipped`).
- 가계부의 `자동이체`는 `ledger_recurring` 한 키에 규칙을 저장하고, 이번 달 실행일이 지난 활성 규칙을 `ledger_entry_auto_*`(가계부)와 `diary_entry_auto_*`(달력 메모) 키로 한 번씩 자동 기록합니다(이미 키가 있으면 건너뛰어 중복 0건, 사용자가 지운 자동 키는 `ledger_recurring_skipped`에 남겨 재생성하지 않음).
- 로그인한 계정의 Firestore `users/{uid}/kv/{key}` 문서에 같은 키 이름 그대로 미러링합니다 (`{ v: 값, updatedAt }`).
- 로그인 직후: Firestore에 있는 값을 우선해 내려받고, 로컬에만 있는 키는 Firestore로 올립니다. (단, 오프라인 캐시에서 온 첫 스냅샷은 로컬을 덮지 않으며, 아직 Firestore에 올라가지 못한 로컬 쓰기가 있는 키는 로컬 값이 이깁니다.)
- 로그인 후: 저장·수정·삭제할 때마다 Firestore에 쓰고, 다른 기기의 변경은 실시간으로 받아 반영합니다.
- 오프라인 캐시: Firestore 오프라인 영속성(IndexedDB)을 켜서, 인터넷이 안 될 때 고친 내용은 기기에 쌓아 두었다가 연결되면 자동으로 올립니다. 그동안 헤더 아래에 「오프라인 · 연결되면 자동으로 저장돼요」 줄이 보이고, 다시 연결되면 잠시 「다시 연결됐어요 · 저장한 내용을 올리는 중」이 보입니다.

## 처음 한 번 설정 (Firebase 콘솔)

1. Firebase 콘솔 → 프로젝트 `my-diary-d1794` → Firestore Database → 규칙 탭
2. `firestore.rules`(또는 `보안규칙-붙여넣기.txt`) 내용을 붙여넣고 **게시**
3. 앱 주소를 열고 「Google로 로그인」을 눌러 로그인
