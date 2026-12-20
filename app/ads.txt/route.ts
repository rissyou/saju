import { adsTxt } from "@/lib/ads";

/** 애드센스 승인·수익 지급에 필요한 /ads.txt. 게시자 ID가 없으면 404 */
export function GET() {
  const body = adsTxt();
  if (!body) return new Response("Not Found", { status: 404 });
  return new Response(body, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
