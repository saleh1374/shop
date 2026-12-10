import type { Metadata, Viewport } from "next";
import type { CSSProperties } from "react";
import "./globals.css";
import Header from "@/components/header";
import Footer from "@/components/footer";
import LayoutChrome from "@/components/layout-chrome";
import LiveThemeCustomizer from "@/components/live-theme-customizer";
import { ToastProvider } from "@/components/toast-provider";
import { getSettings, setting, getSafeBaseUrl } from "@/lib/settings";
import { getSession } from "@/lib/auth";
import {
  resolveThemeConfig,
  themeCssVariables,
  themeDataAttributes,
  fontFormatFromUrl,
  APPEARANCE_TEXT_KEYS,
  APPEARANCE_BOOL_KEYS,
} from "@/lib/theme";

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
  const [s, session] = await Promise.all([getSettings(), getSession()]);
  const cfg = resolveThemeConfig(s);
  const cssVars = themeCssVariables(cfg);
  const dataAttrs = themeDataAttributes(cfg);
  const isAdmin = session?.role === "ADMIN";
  const appearanceSettings: Record<string, string> = {};
  if (isAdmin) {
    for (const k of [...APPEARANCE_TEXT_KEYS, ...APPEARANCE_BOOL_KEYS]) {
      if (s[k] !== undefined) appearanceSettings[k] = s[k];
    }
  }
  const customFontCss = cfg.customFontUrl
    ? `@font-face { font-family: "CustomStoreFont"; src: url("${cfg.customFontUrl}") format("${fontFormatFromUrl(cfg.customFontUrl)}"); font-weight: 100 900; font-style: normal; font-display: swap; }`
    : "";

  return (
    <html
      lang="fa"
      dir="rtl"
      {...dataAttrs}
      style={cssVars as CSSProperties}
    >
      <body className="min-h-screen flex flex-col">
        {customFontCss && <style id="custom-store-font-css" dangerouslySetInnerHTML={{ __html: customFontCss }} />}
        <ToastProvider>
          <LayoutChrome
            header={<Header />}
            footer={<Footer />}
            customizer={isAdmin ? <LiveThemeCustomizer initialSettings={appearanceSettings} /> : undefined}
          >
            {children}
          </LayoutChrome>
        </ToastProvider>
      </body>
    </html>
  );
}
