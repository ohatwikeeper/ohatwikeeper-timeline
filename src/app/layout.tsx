import type { Metadata } from "next";
import { Geist, Noto_Sans_JP } from "next/font/google";
import Script from "next/script";
import { Providers } from "@/components/Providers";
import { THEME_SCRIPT } from "@/lib/theme";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-sans-jp",
  subsets: ["latin"],
  preload: false,
});

export const metadata: Metadata = {
  title: "おはツイTimeline",
  description: "おはツイKeeperに登録されたみんなのおはようツイートを見て、一日を始めよう！",
  openGraph: {
    title: "おはツイTimeline",
    description: "おはツイKeeperに登録されたみんなのおはようツイートを見て、一日を始めよう！",
    url: "https://timeline.ohatwikeeper.com",
    siteName: "おはツイTimeline",
    images: [
      {
        url: "https://timeline.ohatwikeeper.com/timeline_ogpbig.png",
        width: 1408,
        height: 736,
      },
    ],
    locale: "ja_JP",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "おはツイTimeline",
    description: "おはツイKeeperに登録されたみんなのおはようツイートを見て、一日を始めよう！",
    images: ["https://timeline.ohatwikeeper.com/timeline_ogpbig.png"],
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`${geistSans.variable} ${notoSansJp.variable}`} suppressHydrationWarning>
      <body className="antialiased">
        {/* 最初の描画の前にテーマを付ける。<head> には配信の途中で script が足され、React の照合とずれるので、body の先頭に置く */}
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <Providers>{children}</Providers>
        <Script src="https://umami.lapius7.com/script.js" data-website-id="9dbf2a05-da47-45b9-8824-4094246112ab" />
        <Script src="https://analytics.lapius7.com/api/script.js" data-site-id="71eb9ed5bd29" />
      </body>
    </html>
  );
}
