import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import "./globals.css";
import Header from "@/components/header";
import Footer from "@/components/footer";
import LayoutChrome from "@/components/layout-chrome";
import { ToastProvider } from "@/components/toast-provider";
import { getSettings, setting, getSafeBaseUrl } from "@/lib/settings";
import { resolveThemeConfig, themeCssVariables } from "@/lib/theme";

export async function generateViewport(): Promise<Viewport> {
  const s = await getSettings();
  const cfg = resolveThemeConfig(s);
  return {
    width: "device-width",
    initialScale: 1,
    maximumScale: 5,
    themeColor: cfg.preset.vars.brand,
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const baseUrl = getSafeBaseUrl(s);
  const storeName = setting(s, "store_name", "فروشگاه");
  const storeTagline = setting(s, "store_tagline", "");
  const seoTitle = setting(s, "seo_title", "");
  const description =
    setting(s, "store_description", "") ||
    `خرید آنلاین از ${storeName} با ارسال سریع و ضمانت اصالت کالا`;
  const keywordsRaw = setting(s, "seo_keywords", "");
  const keywords = keywordsRaw
    ? keywordsRaw.split(/[،,]/).map((k) => k.trim()).filter(Boolean)
    : [storeName, "فروشگاه اینترنتی", "خرید آنلاین"];
  const ogImage = setting(s, "og_image", "") || "/uploads/banners/hero-editorial.webp";
  const storeLogo = setting(s, "store_logo", "");

  const defaultTitle = seoTitle || (storeTagline ? `${storeName} | ${storeTagline}` : storeName);

  return {
    title: {
      default: defaultTitle,
      template: `%s | ${storeName}`,
    },
    applicationName: storeName,
    description,
    keywords,
    metadataBase: new URL(baseUrl),
    ...(storeLogo ? { icons: { icon: storeLogo, apple: storeLogo } } : {}),
    openGraph: {
      type: "website",
      locale: "fa_IR",
      siteName: storeName,
      title: defaultTitle,
      description,
      images: [{ url: ogImage, alt: storeName }],
    },
    twitter: {
      card: "summary_large_image",
      title: defaultTitle,
      description,
      images: [ogImage],
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const cfg = resolveThemeConfig(s);
  const cssVars = themeCssVariables(cfg);

  return (
    <html
      lang="fa"
      dir="rtl"
      data-theme={cfg.preset.id}
      data-dark={cfg.preset.dark ? "true" : "false"}
      data-card-style={cfg.cardStyle}
      style={cssVars as CSSProperties}
    >
      <body className="min-h-screen flex flex-col">
        <ToastProvider>
          <LayoutChrome header={<Header />} footer={<Footer />}>
            {children}
          </LayoutChrome>
        </ToastProvider>
      </body>
    </html>
  );
}
