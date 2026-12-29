# 다이어리

일기와 가계부를 적는 개인용 웹 앱입니다. Google 계정으로 로그인하면 폰과 PC에서 같은 내용을 이어서 쓰고, Firebase Firestore에 자동으로 저장됩니다.

- 주소: https://hwarang-gym.github.io/my-diary/

## 구성

- `index.html` — 앱 화면과 동작 (한 파일)
- `manifest.json`, `assets/icon-*.png` — 앱 아이콘·홈 화면 설치 정보
- `firestore.rules` — Firestore 보안 규칙 (로그인한 본인 계정만 읽고 쓰기)
- `보안규칙-붙여넣기.txt` — Firebase 콘솔에 붙여넣을 규칙 원문

## 저장 방식

- 브라우저 `localStorage`에 키별로 즉시 저장합니다 (`diary_entry_*`, `ledger_entry_*`, `ledger_categories`).
- 로그인한 계정의 Firestore `users/{uid}/kv/{key}` 문서에 같은 키 이름 그대로 미러링합니다 (`{ v: 값, updatedAt }`).
- 로그인 직후: Firestore에 있는 값을 우선해 내려받고, 로컬에만 있는 키는 Firestore로 올립니다.
- 로그인 후: 저장·수정·삭제할 때마다 Firestore에 쓰고, 다른 기기의 변경은 실시간으로 받아 반영합니다.

## 처음 한 번 설정 (Firebase 콘솔)

1. Firebase 콘솔 → 프로젝트 `my-diary-d1794` → Firestore Database → 규칙 탭
2. `firestore.rules`(또는 `보안규칙-붙여넣기.txt`) 내용을 붙여넣고 **게시**
3. 앱 주소를 열고 「Google로 로그인」을 눌러 로그인
