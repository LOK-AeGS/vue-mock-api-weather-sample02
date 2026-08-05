# Vue 3 상품·게시글·날씨 API 실습 프로젝트

로컬 Node.js Mock API와 GitHub Pages용 브라우저 Mock API를 모두 지원하는 Vue 3 실습 프로젝트입니다. 상품·게시글 CRUD와 현재 날씨 조회를 한 화면에서 테스트할 수 있습니다.

## 실행 방식

| 환경 | API 실행 방식 | 데이터 저장 | 날씨 |
|---|---|---|---|
| 로컬 개발 | Node.js 서버(`localhost:3001`) | 서버 메모리 | OpenWeather 서버 프록시 |
| GitHub Pages | Axios 브라우저 Adapter | 브라우저 `localStorage` | Open-Meteo 직접 호출, 실패 시 데모 데이터 |

GitHub Pages는 정적 파일만 제공하므로 `server.js`를 실행할 수 없습니다. Pages 빌드에서는 `src/api/staticMockAdapter.js`가 같은 API 경로와 응답 형식을 브라우저 안에서 구현합니다. 따라서 기존 Vue 컴포넌트와 API 모듈을 바꾸지 않고도 상품·게시글 CRUD, 초기화, 상태 확인, 날씨 화면을 테스트할 수 있습니다.

## 로컬 실행

현재 Vite 버전을 기준으로 Node.js `20.19 이상` 또는 `22.12 이상`이 필요합니다.

```bash
npm install
cp .env.example .env
```

`.env`에 OpenWeather API 키를 입력합니다.

```dotenv
VITE_API_MODE=server
VITE_API_BASE_URL=http://localhost:3001/api
OPENWEATHER_API_KEY=발급받은_API_키
```

Vue와 Node Mock API를 함께 실행합니다.

```bash
npm run dev:all
```

- Vue: `http://localhost:5173`
- Mock API: `http://localhost:3001/api`

OpenWeather 키를 브라우저용 `VITE_` 환경변수에 넣지 마세요. 로컬 모드에서는 Node 서버만 키를 읽습니다.

## GitHub Pages 배포

프로젝트에 포함된 스크립트를 실행하면 원격 저장소 설정, Pages 워크플로 생성, Pages 모드 빌드 확인, 커밋과 Push를 한 번에 진행합니다.

```bash
chmod +x vue-vite-github-pages-deploy.sh
./vue-vite-github-pages-deploy.sh GitHub아이디 저장소명 .
```

예상 실행 주소는 일반 저장소의 경우 다음과 같습니다.

```text
https://GitHub아이디.github.io/저장소명/
```

저장소명이 `GitHub아이디.github.io`인 사용자 사이트는 자동으로 `/` base 경로를 사용합니다. 그 외에는 `/저장소명/`을 사용합니다.

스크립트는 Push 전에 변경 파일과 확인 질문을 표시합니다. GitHub CLI가 로그인되어 있으면 Pages의 배포 소스를 GitHub Actions로 설정하고, 그렇지 않으면 설정 화면을 안내합니다.

### Pages 빌드만 로컬에서 확인

```bash
VITE_BASE_PATH=/저장소명/ npm run build:pages
npm run preview
```

`.env.pages`의 `VITE_API_MODE=static` 설정이 Pages 전용 Adapter를 활성화합니다. 비밀값은 포함되지 않습니다.

## 배포 스크립트만 바꾸면 되는가?

일반적인 Node Mock API 프로젝트는 배포 스크립트만 바꿔도 해결되지 않습니다. GitHub Pages에는 Node 프로세스를 실행할 기능이 없기 때문입니다. 브라우저에서 동작할 대체 API, 별도 호스팅된 백엔드, 또는 외부 Mock API 중 하나가 반드시 필요합니다.

이 프로젝트는 브라우저 Adapter까지 소스에 반영했으므로, 이후 배포에서는 제공된 스크립트 하나로 설정·검증·Push를 처리할 수 있습니다. 스크립트는 필요한 Adapter와 Pages 환경 설정이 없으면 잘못 배포하지 않고 안내와 함께 종료합니다.

## Pages 모드의 데이터 특성

- 상품과 게시글은 브라우저별 `localStorage`에 저장되어 새로고침 후에도 유지됩니다.
- `Mock 데이터 초기화` 버튼으로 최초 데이터로 복원할 수 있습니다.
- 다른 사용자나 다른 기기와 데이터가 공유되지는 않습니다.
- 날씨는 키가 필요 없는 Open-Meteo를 사용합니다.
- 외부 날씨 API가 차단되거나 응답하지 않으면 화면 테스트가 중단되지 않도록 데모 날씨를 표시합니다.
- 이는 수업·평가용 Mock 구현이며 실제 로그인, 권한, 중앙 데이터베이스를 대신하지 않습니다.

## 프로젝트 구조

```text
vue-mock-api-weather-sample/
├── mock-api/                       # 로컬 Node API
├── src/
│   ├── api/
│   │   ├── http.js                 # 실행 모드에 맞는 Axios 설정
│   │   ├── staticMockAdapter.js    # Pages용 브라우저 API
│   │   ├── productApi.js
│   │   ├── postApi.js
│   │   ├── weatherApi.js
│   │   └── systemApi.js
│   ├── mock/initialData.js         # 브라우저 Mock 초기 데이터
│   ├── components/
│   ├── App.vue
│   └── main.js
├── .env.example                    # 로컬 Node 모드 예시
├── .env.pages                      # Pages 브라우저 모드 설정
├── server.js
├── vite.config.js                  # VITE_BASE_PATH 적용
└── vue-vite-github-pages-deploy.sh
```

## npm 명령

| 명령 | 역할 |
|---|---|
| `npm run dev` | Vue/Vite 서버만 실행 |
| `npm run api` | 로컬 Node Mock API만 실행 |
| `npm run dev:all` | Vue와 Node Mock API 동시 실행 |
| `npm run build` | 기본 프로덕션 빌드 |
| `npm run build:pages` | 브라우저 Mock API를 포함한 Pages 빌드 |
| `npm run preview` | 최근 빌드 결과 미리보기 |

## API 명세

로컬과 Pages 모드가 같은 경로를 사용합니다.

| 메서드 | 경로 | 설명 |
|---|---|---|
| `GET` | `/api/health` | 실행 상태와 데이터 개수 확인 |
| `POST` | `/api/reset` | 상품·게시글 초기화 |
| `GET`, `POST` | `/api/products` | 상품 목록·등록 |
| `GET`, `PATCH`, `DELETE` | `/api/products/:id` | 상품 상세·수정·삭제 |
| `GET`, `POST` | `/api/posts` | 게시글 목록·등록 |
| `GET`, `PATCH`, `DELETE` | `/api/posts/:id` | 게시글 상세·수정·삭제 |
| `GET` | `/api/weather?lat=35.158582&lon=126.804975` | 현재 날씨 조회 |

## 주요 변경 파일

| 파일 | 내용 |
|---|---|
| `src/api/staticMockAdapter.js` | Axios 요청을 가로채 상품·게시글 CRUD와 날씨 응답 처리 |
| `src/mock/initialData.js` | Pages 모드의 초기 상품·게시글 데이터 |
| `src/api/http.js` | `VITE_API_MODE`에 따라 Node API와 브라우저 Adapter 전환 |
| `.env.pages` | Pages 빌드에서 `static` 모드 활성화 |
| `vite.config.js` | 저장소별 Pages base 경로 적용 |
| `vue-vite-github-pages-deploy.sh` | Pages 빌드·워크플로·Push 통합 |

## 보안 주의사항

- `.env`는 Git에 커밋하지 않습니다.
- `VITE_`로 시작하는 값은 빌드 결과에 공개되므로 비밀 API 키를 넣지 않습니다.
- `.env.pages`에는 공개 가능한 빌드 모드 설정만 저장합니다.
