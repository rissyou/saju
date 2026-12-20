import type { Metadata, Viewport } from "next";
import Script from "next/script";
import Link from "next/link";
import AuthStatus from "@/components/AuthStatus";
import SiteFooter from "@/components/SiteFooter";
import { ADSENSE_CLIENT, isAdsenseConfigured } from "@/lib/ads";
import { siteUrl } from "@/lib/siteUrl";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "AI 사주 리포트 — 정확한 만세력과 맞춤 풀이",
  description: "생년월일시를 입력하면 절기·서머타임·경도 보정을 반영한 만세력과 AI 맞춤 사주 풀이를 보여 드립니다.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#faf7f0",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="antialiased">
      <body>
        {/* 모바일 기준: 최대 너비 480px, 가로 중앙 정렬 */}
        <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-paper px-4 shadow-[0_0_24px_rgba(0,0,0,0.06)]">
          <header className="flex h-14 items-center justify-between border-b border-line/70">
            <Link href="/" className="flex h-11 items-center font-serif text-[15px] font-bold text-ink">
              AI 사주 리포트
            </Link>
            <AuthStatus />
          </header>
          {children}
          <SiteFooter />
        </div>
        {isAdsenseConfigured() && (
          <Script
            src={`https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=${ADSENSE_CLIENT}`}
            crossOrigin="anonymous"
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
