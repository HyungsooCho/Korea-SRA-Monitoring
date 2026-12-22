# Korea SRA Horizon Monitor (PWA MVP)

Python 없이 브라우저로 사용하는 정적 웹앱입니다. 서버측 RSS 수집은 GitHub Actions의 Node.js 22로 실행합니다.

## 배포 (GitHub Pages)
1. GitHub에서 **새 저장소**를 만듭니다. 공개 저장소 사용 시 코드, 설정 및 수집 결과가 모두 공개됩니다. 내부/기밀 자료를 올리지 마세요.
2. 이 ZIP의 **내용물 전체**를 저장소 최상위에 업로드합니다 (`.github/workflows/monitor.yml` 포함). 숨김 폴더 `.github`도 반드시 포함해야 합니다.
3. 저장소 Settings > Actions > General > Workflow permissions에서 Read and write permissions를 허용합니다 (조직 정책이 허용하는 경우).
4. Actions > Collect public RSS > Run workflow로 첫 수집을 실행합니다.
5. Settings > Pages > Build and deployment > Deploy from a branch > main / (root)로 설정합니다.
6. Pages에 표시되는 HTTPS 주소를 iPhone Safari 또는 Android Chrome에서 열고 홈 화면에 추가합니다. 회사 기기에서는 승인된 사이트만 접속하세요.

## 동작
- 6시간 간격으로 RSS 피드 수집을 시도합니다. GitHub Actions 예약 실행은 지연/누락될 수 있습니다.
- `config.json`에서 RSS 피드와 18개 주제를 수정할 수 있습니다. **일반 홈페이지 URL은 RSS 피드가 아니면 수집되지 않습니다.**
- 키워드 매칭은 `collect.mjs`의 한국어/영어 별칭을 사용합니다. 오탐/누락 가능성이 있습니다.
- 수집 결과는 `data/items.json`에 최대 600건 저장합니다. 원문 링크를 제공하지만 법률 판단/AI 분석은 하지 않습니다.
- 검토 상태는 브라우저 localStorage에만 보관합니다. 개인/회사 휴대전화 사이 동기화되지 않습니다.
- RSS 제공자의 이용조건, 접근 정책을 확인하세요. 공개 데이터만 취급합니다.

## 보안 및 운영 제약
- 로그인/접근제어가 없으므로 민감한 내부 업무 내용이나 기밀정보를 등록하면 안 됩니다.
- 개인/회사 기기 모두에서 사용하려면 회사 IT의 GitHub Pages 접속 및 데이터 취급 승인이 필요할 수 있습니다.
- 이 패키지는 **배포 가능한 소스**이며, 실제 HTTPS 배포나 회사 보안 승인을 완료한 상태는 아닙니다.
- 보안 승인 후 비공개 운영이 필요하면 Microsoft Entra ID 인증과 Azure Static Web Apps + Azure Functions 등으로 이전하는 것이 적절합니다.
- GitHub Actions 스케줄은 비활성 저장소에서 중단될 수 있고 외부 RSS 제공자가 피드를 변경할 수 있습니다.
