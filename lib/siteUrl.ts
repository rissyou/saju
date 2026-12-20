/**
 * 사이트 절대 주소 (canonical, sitemap, OG에 사용).
 * 1) SITE_URL 환경변수 (예: https://내도메인.com) — 도메인을 연결하면 설정
 * 2) Vercel이 자동으로 넣어 주는 VERCEL_PROJECT_PRODUCTION_URL
 * 3) 로컬 개발 주소
 */
export function siteUrl(): string {
  const explicit = process.env.SITE_URL?.trim();
  if (explicit) return explicit.replace(/\/+$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercel) return `https://${vercel}`;
  return "http://localhost:3000";
}
