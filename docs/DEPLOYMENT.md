# 배포 및 운영

## 현재 운영 환경

Mac mini·Caddy 자체 서버에서 **Cloudflare Workers Static Assets**로 이전했습니다. Pages가 아니라 Workers의 정적 파일 호스팅을 사용합니다.

| 항목 | 설정 |
| --- | --- |
| 대표 주소 | https://dahamcare.kr/ |
| 추가 주소 | https://www.dahamcare.kr/ |
| Cloudflare 기본 주소 | https://dahamweb.wuchan9129.workers.dev/ |
| Cloudflare 프로젝트 | `dahamweb` / Production |
| 연결 저장소 | `staypleur/DahamWeb` |
| 운영 브랜치 | `main` |
| 배포 폴더 | `dist/` |
| Build command | 비워둠 (별도 빌드 없음) |
| Deploy command | `npx wrangler deploy --assets ./dist --name dahamweb --compatibility-date 2025-09-09` |
| Preview builds | 최초 설정 시 비활성화 안내. 이후 변경 시 대시보드에서 확인 |

홈페이지 제공에 Mac mini 전원이나 집 인터넷 연결이 필요하지 않습니다. Cloudflare 계정의 Git 연동으로 배포하며 별도의 화면 배포 GitHub Actions 파일은 없습니다. 대시보드 설정과 GitHub 앱 연결이 유지되어야 합니다.

## 이전 및 확인 기록

아래 내용은 대화에서 사용자가 직접 수행하고 화면 또는 결과로 확인한 범위입니다.

1. GitHub의 `DahamWeb` 저장소를 Cloudflare에 연결하고 배포 성공(초록색 체크)을 확인했습니다.
2. `workers.dev` 기본 주소에서 디자인과 로고가 정상 표시됨을 확인했습니다.
3. Hosting.kr의 도메인 네임서버를 Cloudflare의 아래 두 주소로 변경하고 활성화 화면을 확인했습니다.
   - `bristol.ns.cloudflare.com`
   - `carl.ns.cloudflare.com`
4. 기존 집 공인 IP를 가리키던 A 레코드를 각각 삭제한 뒤 `dahamcare.kr`과 `www.dahamcare.kr`을 Workers Custom Domain으로 연결했습니다. Google 소유권 확인용 TXT 레코드는 보존했습니다.
5. Mac mini 서버를 끈 상태에서도 대표 주소가 정상 표시됨을 사용자가 확인했습니다. `www` 주소도 정상 표시됨을 확인했습니다.
6. 공유기의 홈페이지용 포트포워딩 두 항목(외부 80 → 내부 8080, 외부 443 → 내부 8443)을 사용자가 모두 OFF로 변경했습니다.

도메인 등록·갱신은 Hosting.kr에서 유지하고 DNS 레코드는 Cloudflare에서 관리합니다. 현재 Workers 연결에 이전 집 공인 IP나 포트포워딩은 필요하지 않습니다.

## 변경 반영

1. 로컬에서 `python scripts/check_site.py`로 파일과 내부 링크를 검사합니다.
2. `python -m http.server 4173 --directory dist`로 화면과 인터랙션을 확인합니다.
3. 검토한 변경을 GitHub `main`에 올립니다.
4. Cloudflare `dahamweb`의 Deployments/Builds에서 배포 성공 여부와 반영 커밋을 확인합니다. 업로드만으로 배포 성공을 단정하지 않습니다.
5. 운영 주소에서 디자인·이미지·상담 링크·지도·블로그 표시를 확인합니다.

이제 화면 수정에 Mac mini에서의 `git pull`은 필요하지 않습니다. 빌드 실패 시 마지막 정상 배포와 실패 로그를 확인하고, 문제 커밋을 되돌리거나 수정해 다시 배포합니다.

블로그 소식은 기존 GitHub Actions 수집기와 GitHub Raw 조회 방식을 유지합니다. 블로그 데이터 변경 커밋도 Cloudflare의 빌드 조건에 따라 배포를 유발할 수 있으므로 실행 횟수와 최근 배포 상태를 확인합니다.

## 이전 자체 서버 설정 정리

- Mac mini 자체 서버는 더 이상 공개 홈페이지 운영에 필요하지 않습니다.
- 홈페이지용 공유기 포트포워딩 두 항목은 OFF 완료로 사용자 확인을 받았습니다.
- 갤럭시북의 hosts에 추가했던 내부 IP 매핑은 삭제하도록 안내했습니다. **삭제 완료 여부는 아직 사용자에게 확인받지 않았습니다.** 관리자 권한으로 해당 줄을 삭제하고 DNS 캐시를 비우면 됩니다. 기존 파일의 다른 항목은 유지합니다.
- 정리 후 집 안과 외부 모두 `https://dahamcare.kr/`을 사용합니다. 이전 내부 확인용 `:8443` 주소는 사용하지 않습니다.

## 검색엔진과 운영 확인

- Google Search Console 소유권 확인, 네이버 HTML 태그 소유권 확인, 양쪽 사이트맵 제출 및 홈페이지 재수집 요청 기록이 있습니다.
- 도메인이 그대로이므로 새 사이트로 재등록할 필요는 없습니다. 배포 후 `/robots.txt`, `/sitemap.xml`과 홈페이지 메타데이터 접근 여부를 확인합니다.
- 검색등록과 재수집 요청은 검색 결과 노출 순위를 보장하지 않습니다.
- Hosting.kr 도메인 만료일과 갱신, Cloudflare 계정·GitHub 연동, HTTPS 및 배포 상태를 주기적으로 확인합니다.
- 도메인 변경 시 canonical·구조화 데이터·robots.txt·sitemap.xml을 함께 수정합니다.
- 저장소 변경 시 `dist/script.js`의 GitHub Raw 경로와 블로그 갱신 설정을 확인합니다.

## 이전 배포 및 오류 수정 기록

- 최초 Sites 게시와 Mac mini·Caddy 자체 호스팅 기록은 Git 이력에 남아 있습니다. `.openai/hosting.json`은 기존 Sites 연결 파일이며 현재 Cloudflare 운영에는 사용하지 않습니다.
- 사용자 요청으로 검색 제목·검색 설명·첫 화면을 수원·화성 방문요양 중심으로 정리하고 지역별 서비스 안내를 추가했습니다. 센터 소재지는 화성시 봉담읍으로 유지합니다.
- 글자만 보이는 현상을 점검하던 중 `style.css` 시작 부분의 Google Fonts `@import` 주소가 줄바꿈으로 손상된 것을 확인했습니다. 잘못된 문법을 제거하고 HTML의 별도 글꼴 링크로 옮겼으며 CSS 주소에 캐시 구분 값을 추가했습니다. 수정본 적용 후 디자인이 복구됐음을 사용자가 확인했습니다.
- 집 안에서 공인 주소로 접속한 요청은 시간 초과됐지만, 내부 주소 및 외부 핫스팟의 CSS 응답은 200으로 확인했습니다. 자체 서버 운영 당시 내부 접속 우회는 현재 Cloudflare 이전으로 더 이상 필요하지 않습니다.

## 후속 개선

- hosts 내부 IP 매핑 삭제 완료 확인
- 실제 화면 캡처와 측정 조건을 포함한 성능·접근성 결과 기록
- 게시 동의된 센터 사진과 운영시간·서비스 가능 일정 확인

## 방문요양 계산기와 방문 통계

- 계산기는 dist/cost.js의 2027년(기본) 및 2026년 일반 주간 수가를 사용한다. 연도 변경 시 고시 제13조 및 제17~19조를 확인해 수가, 한도, 시간 조건과 화면의 기준 연도 및 출처를 함께 갱신한다. 3등급 180분 20회 15%는 2027년 177,570원, 2026년 171,060원이다. 2027년 수가와 한도는 [보건복지부 2026년 10월 30일 발표 자료](https://carefor.co.kr/ct_att/contents_article/0/202611/46945/EK7Q4S4Iuz.pdf#page=9) 9쪽과 11쪽을 참조한다.
- Cloudflare 대시보드에서 dahamcare.kr 도메인의 Analytics & Logs에서 트래픽을 확인한다. Workers 요청 수에는 이미지 등도 포함된다.
- 일별 보고서는 프로젝트 루트에서 `python3 scripts/traffic.py`로 조회한다. 기본적으로 DAHAM_ANALYTICS_TOKEN 환경 변수 또는 이 Mac의 Wrangler 인증을 사용한다. 로그인이 만료되면 `npx wrangler@4.177.0 login --scopes account:read zone:read`로 다시 승인한다. 별도 도메인 전용 Zone Read, Analytics Read 토큰은 `python3 scripts/traffic.py --prompt`로 입력한다. 토큰은 저장소나 dist에 넣지 않는다.
- Cloudflare GraphQL httpRequests1dGroups 사용이 가능한 계정에서 최근 완료된 UTC 7일의 도메인 전체 통계를 표시한다. 고유 IP는 실제 사람 수와 다르며 봇과 공유 IP의 영향을 받는다. 일별 고유 IP의 합은 주간 순방문자 수가 아니다. 기본 보고서에는 Web Analytics 및 행동 집계를 포함하지 않는다.

### 홈페이지 행동 통계

`python3 scripts/traffic.py --actions`로 한국 시간 기준 오늘 포함 최근 7일을 조회한다. 2026년 12월 27일 배포 이후부터 집계하며 첫날과 오늘은 부분 집계다. 대표 도메인과 www에서 전화·톡톡·길찾기는 링크 클릭마다, 계산기는 페이지를 연 뒤 입력값을 처음 변경했을 때 한 번 기록한다.

브라우저는 동작별 정적 파일(/metrics/*.txt)을 쿠키·참조 주소·입력값 없이 요청한다. Cloudflare GraphQL httpRequestsAdaptiveGroups에서 응답 200인 GET 요청 수를 조회한다. 표본 추정, 직접 요청, 차단 및 네트워크 실패에 따라 오차가 생길 수 있다. GPC와 DNT 사용자는 제외한다. 고유 사용자 수나 실제 통화·상담 완료 건수가 아니다. Web Analytics 대시보드와는 별도다.
