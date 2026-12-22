# 공개 초대장 템플릿의 사진과 배경음악

홈 쇼케이스와 템플릿에 새로 쓰는 모든 미디어는 `teambred.official@gmail.com` 계정으로 **Google Drive에 올리고 링크로 불러옵니다.** 원본과 변환본 모두 Git에서 제외합니다.

## 업로드와 공개 범위

- [팀 공개 폴더](https://drive.google.com/drive/folders/1sDysC5qitHrpbARhPuoiGHoZqiQfhsij) 안에 컬렉션별 폴더를 만듭니다. [이번 컬렉션 이미지](https://drive.google.com/drive/folders/1-Diz9IgEgenHgizbT7JlyRUfB70EF87I)와 [내장 배경음악](https://drive.google.com/drive/folders/1T7Nya9WcgfhE1WcAsIW9U0Kez_Y0AcUt)은 별도 폴더에서 관리합니다.
- 링크가 있는 모든 사용자가 볼 수 있으므로 공개용 파일만 올립니다. 고객 개인 사진과 직접 등록한 음원은 각 초대장의 기존 저장 위치와 접근 권한을 유지합니다.
- 로그아웃 상태에서 원본 파일을 내려받아 업로드 전과 SHA-256이 같은지 확인합니다. 링크를 교체할 때는 기존 초대장이 참조할 수 있는 파일을 삭제하지 않습니다.

## 사진

- 본문 사진은 `shared/data/showcaseImages.ts`의 `SHOWCASE_PHOTOS`에 `https://lh3.googleusercontent.com/d/<FILE_ID>` 형식으로 등록합니다.
  ```ts
  image: SHOWCASE_PHOTOS.classicNewspaper
  ```
- 표지는 `public/templates/json/*.v1.json`의 사진 슬롯 `src`에 같은 형식의 주소를 넣습니다. 기본 주소에서 해상도가 낮아지는 표지는 주소 끝에 `=s0`을 붙여 원래 크기를 유지합니다. 편집기와 쇼케이스에서 사진과 자르기 영역을 확인합니다.
- 앱의 `components/atoms/image/Image.tsx`가 `googleusercontent.com` 주소를 직접 요청(unoptimized)하므로
  Next 이미지 최적화 서버를 거치지 않습니다.

`shared/data/buildShowcaseInvitation.test.ts`는 기존 로컬 파일과 공개 Drive 주소 형식을 검사합니다. 배포 전에는 실제 링크로 본문과 표지 렌더링도 확인합니다.

## 내장 배경음악

- `components/organisms/bgm/data/bgmList.ts`의 `libraryTracks`에 Drive 파일 ID를 `fileId`로 등록합니다. 곡을 교체할 때는 새 Drive 파일 ID를 사용하고 저장된 초대장이 선택하는 곡의 `id`는 유지합니다.
- 브라우저에서 Drive 음원 링크를 직접 재생하면 403이 발생할 수 있어 `BGM_LIST`는 `/api/drive/guestBgm?fileId=<FILE_ID>`를 사용합니다. 서버가 Drive 원본에서 요청한 구간을 받아 전송합니다. 공개 캐시는 등록된 내장곡에만 적용합니다.
- 재생 버튼을 누를 때 음원을 요청합니다. 캐시에 없는 데이터는 Vercel을 통해 전송됩니다.
- 로그아웃 상태에서 응답 유형이 `audio/mpeg`인지, `Range: bytes=64000-64511` 요청에 `206 Partial Content`와 해당 바이트가 오는지 확인합니다. 편집기와 초대장에서 재생, 일시 정지, 반복 설정을 확인합니다.

## 제작 기준

- 35mm 필름/에디토리얼 사진 느낌, 자연광 또는 따뜻한 실내 조명, 눈에 보이는 입자와 질감.
- 사람이 등장하는 컷(돌잔치 아이, 예비부부, 연사)은 초대장에서 얼굴이 먼저 보여야 하므로 **정면 또는 자연스러운 3/4 정면의 캔디드 스냅**으로 만듭니다.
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

- 포스터 JSON(`public/templates/json/*.v1.json`)의 사진 슬롯 `src`를 Drive 주소로 바꾸고,
  슬롯 프레임 좌표는 그대로 두어 기존 레이아웃이 유지됩니다.
- 현재 쇼케이스는 포스터 JSON에서 표지를 생성합니다. [템플릿 관리 방법](./usable-invitation-collection.md)에 따라 사진 슬롯을 수정하면 미리보기에도 반영됩니다.
- 위 파일들은 더 이상 참조되지 않아 `public/images/showcase/`에서 삭제했습니다.
