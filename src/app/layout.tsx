import type { Metadata, Viewport } from "next";
import "./globals.css";
import Header from "@/components/header";
import Footer from "@/components/footer";
import LayoutChrome from "@/components/layout-chrome";
import { ToastProvider } from "@/components/toast-provider";
import { getSettings, setting, getSafeBaseUrl } from "@/lib/settings";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#4f46e5",
};

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const baseUrl = getSafeBaseUrl(s);
  return {
    title: {
      default: setting(s, "store_name", "فروشگاه"),
      template: `%s | ${setting(s, "store_name", "فروشگاه")}`,
    },
    description: setting(s, "store_description"),
    metadataBase: new URL(baseUrl),
    openGraph: {
      type: "website",
      locale: "fa_IR",
      siteName: setting(s, "store_name", "فروشگاه"),
    },
  };
}

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl">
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
