# 공개 초대장 템플릿의 사진과 배경음악

공개 미디어는 `teambred.official@gmail.com` 계정의 Cloudflare R2 버킷 `invia-template-media`에서 관리합니다. 저장할 때는 R2에 올리고 초대장에서는 `https://cdn.invia.co.kr`로 불러옵니다. 고객 사진과 개인 음원은 기존의 초대장별 저장 위치와 접근 권한을 유지합니다.

## 파일 등록

1. 공개할 수 있는 파일인지 확인합니다. 사진은 WebP, JPG, PNG를 지원하며 내장 음원은 MP3를 사용합니다. 공개 원본과 변환본은 각각 R2에 보관합니다. 미디어 파일과 Base64 데이터는 Git에 넣지 않습니다.
2. 파일의 SHA-256 해시 앞 24자리를 소문자로 쓰고 확장자를 붙입니다. 예를 들어 PowerShell에서 `(Get-FileHash -Algorithm SHA256 -LiteralPath './photo.webp').Hash.Substring(0, 24).ToLowerInvariant()`로 이름을 구합니다.
3. 버킷의 `images/<24자리>.webp`, `images/<24자리>.jpg`, `images/<24자리>.png` 또는 `audio/<24자리>.mp3`에 올립니다. 같은 내용은 한 번만 올립니다. 캐시 수명이 1년이므로 교체할 때는 새 키를 사용합니다. 저장된 초대장이 쓰는 이전 파일을 덮어쓰거나 지우지 않습니다.
4. 로그인하지 않은 상태에서 CDN 주소의 응답이 200인지, 파일의 SHA-256이 로컬 원본과 일치하는지 확인합니다. 파일 유형, CORS 헤더와 편집기에서 이미지가 잘리는 위치도 확인합니다.

## 앱에 연결하기

- 본문과 오프닝 사진은 `shared/data/showcaseImages.ts` 등의 데이터에 `templateImageUrl('66522777f3298964572d8483.webp')`처럼 등록합니다. Fabric 표지는 `public/templates/json/*.json`의 사진 슬롯 `src`에 [전체 이미지 주소](https://cdn.invia.co.kr/images/66522777f3298964572d8483.webp)를 넣습니다. 기존 슬롯 크기와 자르기 좌표를 확인합니다.
- 공통 이미지 컴포넌트는 CDN 사진을 직접 불러옵니다. 날짜와 글자를 합성한 미리보기 표지와 공유 카드는 앱 서버에서 생성하므로 Vercel 요청이 남습니다.
- 내장곡은 `components/organisms/bgm/data/bgmList.ts`의 `BGM_LIST`에 CDN 음원 주소를 등록합니다. 저장된 초대장에 쓰이는 `id`를 유지하고 `/api/drive/guestBgm`은 개인 음원에만 사용합니다.
- MP3는 브라우저에서 재생, 탐색과 반복을 확인합니다. [예시 음원](https://cdn.invia.co.kr/audio/9cdcf8d900c28668e29af06a.mp3)에 `Range: bytes=64000-64511` 요청을 보내면 상태 206, `audio/mpeg`, 해당 범위의 512바이트가 와야 합니다.
- 이전 로컬 파일은 `infra/template-media/legacy-images.json`과 Next.js 리디렉션으로 연결합니다. 저장된 본문, 표지, 공유 이미지에서는 `shared/utils/media/legacyTemplatePhotos.json`에 등록된 공개 Drive 사진만 CDN으로 변환합니다. 이전 저장본을 계속 열 수 있도록 두 목록을 유지합니다.
- 표지를 편집하거나 초대장을 복제할 때는 `readSavedPoster`가 Fabric 이미지의 `src`를 변환합니다. 원본 초대장은 다시 저장할 때만 변경됩니다. 개인 사진, 음원, 초대장별 표지 썸네일은 기존 Drive 저장 위치와 권한을 유지합니다.

## Cloudflare 설정

- 가비아의 `cdn` CNAME은 `invia-cdn.pages.dev.`를 가리킵니다. Cloudflare Pages 프로젝트 `invia-cdn`의 맞춤 도메인은 `cdn.invia.co.kr`입니다. 네임서버는 가비아에 유지합니다. [외부 DNS 연결 안내](https://developers.cloudflare.com/pages/configuration/custom-domains/)
- Pages 운영 환경에 `MEDIA`라는 R2 바인딩으로 `invia-template-media`를 연결합니다. `r2.dev` 공개 주소는 꺼 둡니다. 서버 코드를 변경할 때만 `infra/template-media/worker.mjs`를 `_worker.js`로 복사하고 빈 `index.html`과 함께 ZIP 최상위에 담아 Pages에 직접 배포합니다. 바인딩을 바꾸면 재배포가 필요합니다. 파일 추가만 할 때는 R2 업로드로 충분합니다.
- Pages Functions 요청은 [Workers 무료 플랜의 계정 전체 일일 한도](https://developers.cloudflare.com/pages/functions/pricing/)를 공유합니다. 캐시된 파일도 함수 호출이 발생할 수 있습니다. [R2 저장 공간과 작업량](https://developers.cloudflare.com/r2/pricing/)은 별도로 확인합니다.

## 제작 기준

- 35mm 필름/에디토리얼 사진 느낌, 자연광 또는 따뜻한 실내 조명, 눈에 보이는 입자와 질감.
- 한국인이 등장하는 컷(돌잔치 아이, 예비부부, 연사)은 초대장에서 얼굴이 먼저 보여야 하므로 **정면 또는 자연스러운 3/4 정면의 캔디드 스냅**으로 만듭니다.
  뒷모습·완전 측면·손만 나오는 컷은 쓰지 않습니다. 다만 스튜디오 초상처럼 대칭이 맞고 피부가 번들거리면 AI 느낌이 나므로,
  자연광·캔디드 프레이밍·필름 입자로 정면을 유지합니다.
- 사람 사진은 생성 후 전부 육안으로 확인하고, 어색한 손·과한 피부 보정·번진 글자가 보이면 다시 생성합니다.
- 글자·로고·워터마크가 들어가지 않게 생성합니다.

## 교체한 기존 에셋

아래 파일은 AI 생성 느낌(과장된 광택, 완벽한 대칭, 부자연스러운 인물)이 뚜렷해 새 사진으로 바꾸고,
더 이상 참조되지 않는 파일은 저장소에서 삭제했습니다.

| 기존 파일 | 문제 | 대체 |
| --- | --- | --- |
| `public/images/showcase/conference-speaker.webp` | AI 생성 정장 인물 초상(피부 보정) | 세미나별 무대·실루엣·손 사진 |
| `public/images/showcase/first-cake.webp` | 검은 배경에 분리된 제품컷 | 필름 느낌의 첫돌 케이크 |
| `public/images/showcase/conference-hall.webp` | 합성 느낌의 대형 홀 | 세미나별 실제 같은 공간 사진 |

돌잔치 7종(`hanbok`, `orchard`, `sea`, `moon`, `portrait`, `dino`, `post`)과 `clay`, `prism`, `citrus`,
`cinema`, `flowers`, `camp` 사진은 본문과 **템플릿 표지(포스터·썸네일)에서 모두** 새 사진으로 교체했습니다.

- 포스터 JSON(`public/templates/json/*.v1.json`)의 사진 슬롯 `src`를 CDN 주소로 바꾸고,
  슬롯 프레임 좌표는 그대로 두어 기존 레이아웃이 유지됩니다.
- 현재 쇼케이스는 포스터 JSON에서 표지를 생성합니다. [템플릿 관리 방법](./usable-invitation-collection.md)에 따라 사진 슬롯을 수정하면 미리보기에도 반영됩니다.
- 위 파일들은 더 이상 참조되지 않아 `public/images/showcase/`에서 삭제했습니다.
