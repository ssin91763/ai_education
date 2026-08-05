# Venture Sprint 프록시 서버

학생용 "Venture Sprint" 실습 웹앱이 Anthropic API 키를 안전하게 사용할 수 있도록
중계해주는 아주 작은 서버(Vercel Serverless Function)입니다.

## 이 폴더의 내용
- `index.html` — 학생들이 접속해서 실습할 화면 (Venture Sprint 6단계 앱)
- `api/claude.js` — 실제 프록시 로직. 학생 HTML의 요청을 받아서 Anthropic API로
  대신 전달하고, 응답을 그대로 돌려줍니다. API 키는 이 파일에 적혀있지 않고
  Vercel 환경 변수로 등록합니다.
- `package.json` — 프로젝트 정보 (특별한 설정 없음)

index.html과 api/claude.js가 같은 Vercel 프로젝트로 함께 배포되므로, 배포가 끝나면
"학생 화면"과 "프록시 서버"가 하나의 주소(예: https://your-project.vercel.app)로 동시에 열립니다.
학생들에게는 이 주소 하나만 공유하면 됩니다.

## 배포 방법 (GitHub 업로드 + Vercel 연결, 코드 작성/터미널 불필요)

1. https://github.com/signup 에서 무료 회원가입
2. 로그인 후 오른쪽 위 '+' → 'New repository' → 이름 아무거나 입력 (예: venture-sprint) →
   Public 선택 → 'Create repository'
3. 저장소 페이지의 'uploading an existing file' 링크(또는 Add file → Upload files) 클릭
4. 이 폴더 안의 index.html, package.json, README.md, api 폴더(통째로)를 드래그해서 업로드 →
   'Commit changes'
5. https://vercel.com/signup 에서 'Continue with GitHub' 클릭 → 방금 만든 GitHub 계정으로 가입
6. Vercel 대시보드에서 'Add New...' → 'Project' → 방금 만든 저장소 옆 'Import' 클릭
7. Environment Variables 섹션을 펼쳐서 두 개 등록
   - `ANTHROPIC_API_KEY` = 발급받은 Anthropic API 키
   - `CLASS_TOKEN` = `venture-sprint-class` (index.html에 이미 이 값으로 맞춰둠. 바꾸고 싶으면
     index.html 안의 CLASS_TOKEN 값도 GitHub에서 같이 수정)
8. 'Deploy' 클릭 → 완료되면 나오는 주소(예: https://venture-sprint-xxxx.vercel.app)를
   학생들에게 공유
