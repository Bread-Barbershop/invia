# 웹폰트 추가하기

## 1. 폰트 파일 추가

- 배포 가능한 공개 웹폰트만 올립니다. 저작권 고지와 라이선스는 `public/font`에 유지합니다.
- [미디어 관리 방법](../../docs/showcase-photos.md)의 Cloudflare 계정과 `invia-template-media` 버킷을 사용합니다. 원본의 SHA-256 앞 24자를 소문자로 쓰고 확장자를 유지해 `fonts/<24자리>.woff2`처럼 저장합니다. WOFF2, WOFF, TTF, OTF를 지원합니다.
- `shared/fonts/fontFiles.json`에 기존 `/font/` 뒤의 경로를 키로, 새 파일 이름을 값으로 등록합니다. 같은 파일은 여러 굵기에서 같은 주소를 사용합니다. 변경 시 새 키를 발급하고 기존 객체는 보존합니다.
- `node --test infra/template-media/check-worker.mjs`로 경로와 캐시 정책을 확인합니다. Worker 변경이 있다면 기존 Pages 프로젝트에 먼저 반영합니다. `node infra/template-media/check-fonts.mjs`로 로그인 없이 모든 파일의 해시, CORS, 크기, 형식, 1년 캐시를 확인한 뒤 앱에 반영합니다.
- 예전 `/font/...` 경로는 Next.js가 CDN으로 리디렉션합니다. 앱은 CDN에 직접 요청합니다. 전역 CSS와 미리보기 CSS에 등록한 파일을 교체할 때는 CSS의 해시 주소도 함께 바꿉니다.

## 2. CUSTOM_FONTS 등록

- 파일: `shared/fonts/fonts.ts`
- `CUSTOM_FONTS` 배열에 새 폰트 정보를 추가합니다.
- `family` 값은 실제 `fontFamily` 값과 에디터 표시명으로 함께 사용되므로 최종 이름으로 정확히 작성해야 합니다.

일반체와 굵은 글꼴은 다음과 같이 등록합니다.

```ts
{
  family: 'My Font',
  url: fontSource('MyFont/MyFont-Regular.ttf'),
  weight: '400',
  style: 'normal',
},
{
  family: 'My Font',
  url: fontSource('MyFont/MyFont-Bold.ttf'),
  weight: '700',
  style: 'normal',
},
```

### 등록 방식

- 고정 weight 폰트
  - weight별 파일을 각각 등록합니다.
- variable font
  - 같은 파일 URL을 여러 weight로 반복 등록합니다.

## 3. 기본 weight 등록

- 파일: `shared/fonts/fontRegistry.ts`
- `DEFAULT_WEIGHT_BY_FAMILY`에 기본 weight를 추가합니다.
- 선택한 폰트의 기본 굵기를 정하는 용도입니다.

예시:

```ts
const DEFAULT_WEIGHT_BY_FAMILY: Record<string, string> = {
  LINESeedKR: '400',
  Pretendard: '400',
  'My Font': '400',
};
```

## 4. fallback 확인

- 파일: `shared/fonts/fontRegistry.ts`
- 기본 fallback은 `Pretendard`입니다.
- 일반적인 신규 폰트 추가는 별도 수정 없이 `"My Font", "Pretendard", sans-serif` 형태로 동작합니다.
- 특정 fallback 정책이 필요하면 `buildFontRegistry` 또는 fallback 설정 로직을 확장합니다.

## 5. 레거시 값 매핑이 필요한지 확인

- 파일: `shared/fonts/fontRegistry.ts`
- 기존 저장 데이터가 새 폰트명을 직접 쓰지 않고 별도 토큰을 쓰는 경우 `LEGACY_FONT_TOKEN_MAP` 또는 `resolveFontFamily`를 보완해야 합니다.
- 신규 폰트를 처음 추가하는 경우에는 보통 필요하지 않습니다.

예시:

```ts
const LEGACY_FONT_TOKEN_MAP: Record<string, string> = {
  'font-myfont': 'My Font',
};
```

## 6. 에디터 노출 확인

- 폰트 선택 UI는 아래 파일들이 `FONT_REGISTRY`를 읽어 자동 생성합니다.
  - `shared/fonts/fontOptions.ts`
  - `components/molecules/text-editor/utils/textEditorOptions.ts`
- 따라서 `CUSTOM_FONTS` 등록이 올바르면 드롭다운에 자동 노출됩니다.

## 7. 템플릿/Fabric 적용 확인

- 파일: `widgets/mainPoster/hooks/useTemplate.ts`
- 템플릿 JSON 로드 시 `CUSTOM_FONTS` 기준으로 preload합니다.
- 템플릿 JSON 내부의 `fontFamily` 값은 `family`와 완전히 동일해야 합니다.

## 8. 게스트 렌더링 적용 확인

- 파일: `app/guest/[id]/components/GuestRenderer.tsx`
- 게스트 페이지는 사용 중인 폰트를 수집해서 preload합니다.
- 레지스트리 등록이 정상적이면 게스트 페이지에도 동일하게 반영됩니다.

## 체크리스트

- CDN의 원본과 로컬 파일이 같은지 확인합니다. 원본 디렉터리가 있으면 `node infra/template-media/check-fonts.mjs --local <디렉터리>`로 대조할 수 있습니다.
- 표지 서버는 필요한 글꼴만 CDN에서 받고 해시를 검사한 뒤 등록합니다. 실제 표지와 공유 카드에서 한글 줄바꿈과 글자 위치를 확인합니다. 로딩 실패 시 결과를 최장 60초만 캐시하고 다음 렌더링에서 등록을 다시 시도합니다.
- `family` 문자열이 공백/대소문자까지 포함해 정확한지 확인
- variable font가 실제 지원하는 weight만 등록했는지 확인
- 한글 폰트라면 한글 glyph가 포함되어 있는지 확인
- 폰트 파일 용량이 너무 커서 초기 로딩에 부담이 없는지 확인

## 함께 보면 좋은 파일

- `shared/fonts/fonts.ts`
- `shared/fonts/fontRegistry.ts`
- `shared/fonts/fontOptions.ts`
- `widgets/mainPoster/utils/fontLoader.ts`
- `widgets/mainPoster/hooks/useTemplate.ts`
- `shared/utils/toStyle.ts`
- `shared/hooks/useBodyFontInfo.ts`
