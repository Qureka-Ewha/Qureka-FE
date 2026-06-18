# Qureka - Frontend

Qureka 서비스의 프론트엔드 애플리케이션으로, 자기주도 학습을 하는 대학생을 위한 강의자료 기반 개인 맞춤형 소크라테스식 질문 생성 AI 튜터링 서비스입니다.
프론트엔드는 멀티모달 파일(PDF, 이미지, 음성) 업로드 처리, 소크라테스식 AI 실시간 채팅 인터페이스, 그리고 학습 사고 경로 리포트의 시각화 역할을 담당합니다.

- **시연 영상**: https://youtu.be/MqKK-fWk_9g

---

## 🛠 기술 스택

- **Framework**: React (Vite)
- **Language**: JavaScript
- **Networking**: Axios
- **Routing**: React Router
- **Data Visualization**: react-d3-tree
- **Authentication**: jwt-decode
- **Styling**: [사용하신 CSS 도구 작성 - 예: CSS Modules, Styled-components 등]

---

## 📐 시스템 내 프론트엔드 역할

Qureka 시스템은 다음과 같은 아키텍처로 구성됩니다.

- **Frontend (React)**
  사용자의 멀티모달 학습 자료 업로드 및 텍스트 직접 검수 UI 제공, AI 튜터와의 실시간 소크라테스식 채팅 인터페이스 렌더링, 대화 종료 후 핵심 개념 트리(마인드맵) 및 이해도 타임라인 시각화를 담당합니다.
- **Backend (FastAPI)**
  사용자 인증(JWT) 및 강의/세션 관리, 멀티모달 데이터 전처리(PyMuPDF, Whisper) 및 의미 단위 분할(Chunking), pgvector 데이터베이스 연동 역할을 담당합니다.
- **AI Engine (Gemini API & pgvector)**
  RAG 기반의 실시간 문맥 유사도 검색을 수행하며, 단순 정답 제시를 금지하고 역질문을 유도하는 소크라테스식 프롬프트 처리를 담당합니다.

프론트엔드는 백엔드의 REST API와 비동기 통신하여 업로드된 파일의 처리 상태를 관리하고, 학습 리포트 데이터를 전달받아 화면에 출력합니다.

---

## 📂 디렉터리 구조

~~~text
📦 Qureka-FE
 ┣━ 📂 public                  # 정적 제공 로고/아이콘
 ┃  ┗━ 📜 vite.svg             
 ┣━ 📂 src
 ┃  ┣━ 📂 assets               # 앱 내부에서 사용되는 이미지 등 정적 자원
 ┃  ┃  ┣━ 📜 logo.png
 ┃  ┃  ┗━ 📜 react.svg
 ┃  ┣━ 📂 components           # 공통 및 기능별 분리된 UI 컴포넌트
 ┃  ┃  ┗━ 📜 ReportChart.jsx   # 리포트 차트 렌더링 컴포넌트
 ┃  ┣━ 📂 context              # 전역 상태 관리 (Context API)
 ┃  ┃  ┗━ 📜 ModalContext.jsx  # 모달 팝업 상태 관리 컨텍스트
 ┃  ┣━ 📂 pages                # 라우팅되는 페이지 단위 컴포넌트
 ┃  ┃  ┣━ 📜 ChatPage.jsx      # AI 튜터 실시간 채팅 페이지
 ┃  ┃  ┣━ 📜 Dashboard.jsx     # 학습 리포트 시각화 대시보드 페이지
 ┃  ┃  ┣━ 📜 LoginPage.jsx     # 사용자 로그인 페이지
 ┃  ┃  ┣━ 📜 MyPage.jsx        # 사용자 정보 관리 마이페이지
 ┃  ┃  ┗━ 📜 SignupPage.jsx    # 회원가입 페이지
 ┃  ┣━ 📜 App.css              # 메인 앱 컴포넌트 스타일링
 ┃  ┣━ 📜 App.jsx              # 메인 애플리케이션 및 라우터 설정
 ┃  ┣━ 📜 api.js               # 백엔드 API 통신(Axios) 모듈
 ┃  ┣━ 📜 index.css            # 전역 글로벌 스타일링
 ┃  ┗━ 📜 main.jsx             # React 앱 진입점 (Entry Point)
 ┣━ 📜 .gitignore              
 ┣━ 📜 README.md               
 ┣━ 📜 eslint.config.js        # 코드 린팅(ESLint) 설정
 ┣━ 📜 package-lock.json       
 ┣━ 📜 package.json            # NPM 스크립트 및 패키지 목록
 ┗━ 📜 vite.config.js          # Vite 빌드 도구 환경 설정
~~~

---

## 🚀 실행 방법

### 1. 실행 환경
- Node.js 18 이상
- npm
- 백엔드(Qureka-BE) 서버 및 로컬 Docker(pgvector) 데이터베이스 실행 필요

### 2. 환경 변수 설정
프로젝트 루트 디렉터리에 `.env` 파일을 생성하고 아래 내용을 입력합니다.
Vite 환경에서는 환경 변수명이 반드시 `VITE_` prefix로 시작해야 합니다.

~~~env
VITE_API_BASE_URL=http://127.0.0.1:8000
~~~

### 3. 의존성 설치
~~~bash
npm install
~~~

### 4. 로컬 실행
~~~bash
npm run dev
~~~

### 5. 빌드
~~~bash
npm run build
~~~

---

## 🧪 테스트 방법

자동화된 테스트 코드는 포함되어 있지 않으며, 다음 시나리오 기반으로 핵심 기능을 검증합니다.

1. **파일 전처리 및 검수**: 대용량 PDF 문서 및 손필기 이미지 업로드 후, 추출된 텍스트가 검수 모달에 정상 표출되는지 확인
2. **채팅 세션 관리**: 사이드바를 통한 과거 대화 이력 복원 및 삭제 기능 정상 작동 여부 (백엔드 연동)
3. **AI 상호작용**: AI 튜터의 소크라테스식 질문 흐름 및 답변 지연 시간 검증
4. **리포트 렌더링**: 대화 종료 후 `react-d3-tree` 기반의 핵심 개념 마인드맵과 타임라인 시각화 렌더링 확인

---

## 🔗 백엔드 연동

프론트엔드는 배포된(혹은 로컬의) 백엔드 서버와 연동됩니다.
- **REST API 통신**: Axios
- **인증 방식**: JWT 토큰 (Authorization: Bearer Token) 기반 API 호출
- 백엔드 실행 방법 및 API 명세는 백엔드 저장소의 README를 참고하십시오.

---

## 📚 사용한 오픈소스

- [React](https://reactjs.org/)
- [Vite](https://vitejs.dev/)
- [Axios](https://axios-http.com/)
- [React Router](https://reactrouter.com/)
- [react-d3-tree](https://bkrem.github.io/react-d3-tree/)
- [jwt-decode](https://github.com/auth0/jwt-decode)
