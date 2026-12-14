import type { Metadata } from "next";
import { JetBrains_Mono, Nunito } from "next/font/google";
import "./globals.css";
import { site } from "@/config";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin", "cyrillic"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains", subsets: ["latin"] });

const host = process.env.VERCEL_PROJECT_PRODUCTION_URL;

export const metadata: Metadata = {
  metadataBase: host ? new URL(`https://${host}`) : undefined,
  title: { default: site.name, template: `%s · ${site.name}` },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, title: site.name, description: site.description, locale: "uz_UZ", url: "/" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="uz" className={`${nunito.variable} ${jetbrains.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <a
          href="#main"
          className="sr-only rounded-lg bg-surface-2 px-4 py-2 font-bold focus:not-sr-only focus:fixed focus:left-4 focus:top-2 focus:z-50"
        >
          Asosiy matnga o&apos;tish
        </a>
        {children}
      </body>
    </html>
  );
}
