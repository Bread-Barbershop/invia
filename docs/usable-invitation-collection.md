# 초대장 템플릿과 쇼케이스

## 디자인 등록

`shared/data/showcaseInvitations.ts`의 `SHOWCASE_INVITATIONS`와 여기에 포함된 카테고리별 컬렉션에서 디자인을 관리합니다. 한 디자인에 고유한 `id`, 이름, 행사 정보, `sections`, `poster.filename`, `poster.fontFamilies`, `bgmId`를 함께 지정합니다. 기존 링크가 유지되도록 공개한 ID는 바꾸지 않습니다.

예를 들어 클래식 모먼트의 ID는 `showcase-0`이고 `poster.filename`은 `wedding_10`입니다. 표지의 문구, 사진, 도형, 글자별 스타일을 수정할 때는 `public/templates/json/wedding_10.v1.json`을 수정합니다. 글꼴을 바꿨다면 디자인의 글꼴 목록도 확인합니다.

- 홈 카드, 갤러리, 편집기의 템플릿 선택 목록은 같은 디자인 목록에서 만듭니다. 홈 캐러셀은 표시 순서를 섞을 수 있습니다.
- `/showcase/showcase-0/poster`는 편집용 Fabric JSON으로 미리보기 이미지를 만듭니다. 새 디자인을 등록할 때 홈 이미지 목록을 따로 작성하거나 WebP 썸네일을 수동으로 만들 필요가 없습니다.
- `/showcase/showcase-0/cover`는 같은 표지로 공유용 JPEG 카드를 만듭니다.
- `/editor?template=showcase-0`은 새 문서에 표지를 불러오면서 편집 객체와 교체 슬롯에 새 ID를 부여합니다. 편집기에서 사용하는 `background-layer` 같은 식별자는 유지합니다.

## 예시 날짜

한국 시간으로 열람한 날에서 30일 뒤를 행사일로 사용합니다. 예를 들어 2026년 12월 18일에 열면 2027년 1월 17일이 표시됩니다. 날짜가 바뀐 뒤 다시 열면 새 행사일로 계산합니다. 이미 저장한 초대장과 복구한 초안은 저장된 날짜를 유지합니다.

날짜를 포함한 새 문구를 추가할 때는 `shared/data/showcaseSchedule.ts`의 본문 날짜 처리와 `shared/data/invitationTemplates/schedulePoster.ts`의 표지 날짜 처리를 확인합니다. 전시 종료일과 참석 회신 마감일은 행사일과의 간격을 유지합니다. 연말을 넘기는 일정과 영문 월 이름이 긴 날짜도 확인합니다.

## 본문 블록

`sections`에 블록을 읽을 순서대로 작성합니다. 카탈로그는 여기서 포함 블록을 표시하고 `buildShowcaseInvitation`은 같은 목록을 쇼케이스와 새 편집 문서에 사용합니다.

본문은 기존 네이티브 블록과 편집기에서 선택할 수 있는 기본·종이·라운드·테두리 카드 스타일로 구성합니다. `bulkData.sectionStyle`에 초대장 기본 스타일을 저장하고 새로 추가한 블록에도 적용합니다. 일괄 편집에서 기본 스타일을 바꾸고 상세 편집의 카드 디자인에서 `props.sectionStyle`로 개별 지정하거나 초대장 스타일을 다시 따를 수 있습니다. 공용 `InvitationChapter`가 편집기, 별도 미리보기, 템플릿 미리보기와 공개 화면에 같은 설정을 적용합니다. 구형 저장 데이터의 `props.collectionStyle`은 호환용으로 읽습니다. 새 템플릿은 공통 카드 설정을 사용합니다. 제목·본문 글꼴, 색상, 일정, 사진, 문구도 공용 빌더를 사용합니다. 템플릿 예시의 이름·일정·장소는 사용자가 변경할 수 있는 샘플입니다.

## 검증

`shared/data/invitationTemplates/index.test.ts`에서 등록된 디자인과 원본 파일의 연결, 글꼴, 편집 객체, 저장 후 복원 결과를 확인합니다. 화면에서는 동일한 디자인의 홈 카드, 갤러리, 쇼케이스, 새 편집 문서에서 표지와 달력, 카운트다운이 같은 날짜를 가리키는지 확인합니다.
