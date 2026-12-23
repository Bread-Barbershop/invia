export const TEMPLATE_MEDIA_ORIGIN = 'https://cdn.invia.co.kr';

export function templateImageUrl(filename: string) {
  return `${TEMPLATE_MEDIA_ORIGIN}/images/${filename}`;
}

// 서버 표지 렌더러에서도 사용하므로 등록한 CDN의 정규 파일 경로만 허용한다.
export function isTemplateImageUrl(source: string) {
  const prefix = templateImageUrl('');
  return (
    source.startsWith(prefix) &&
    /^[a-f0-9]{24}\.(?:jpg|png|webp)$/.test(source.slice(prefix.length))
  );
}
