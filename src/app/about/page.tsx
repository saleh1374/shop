import Link from "next/link";
import type { Metadata } from "next";
import { getSettings, setting, getSafeBaseUrl } from "@/lib/settings";
import { ChevronIcon, ShieldIcon, TruckIcon, PhoneIcon } from "@/components/icons";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const storeName = setting(s, "store_name", "فروشگاه");
  const baseUrl = getSafeBaseUrl(s);
  return {
    title: "درباره ما",
    description: `آشنایی با ${storeName}، ارزش‌ها، ضمانت اصالت کالا و راه‌های ارتباطی`,
    alternates: { canonical: `${baseUrl}/about` },
    openGraph: {
      title: `درباره ${storeName}`,
      description: setting(s, "store_description"),
      url: `${baseUrl}/about`,
    },
  };
}

export default async function AboutPage() {
  const s = await getSettings();
  const storeName = setting(s, "store_name", "فروشگاه");
  const description = setting(s, "store_description");
  const phone = setting(s, "phone");
  const email = setting(s, "email");
  const address = setting(s, "address");

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <nav className="flex items-center gap-1.5 text-xs sm:text-sm t-muted mb-6">
        <Link href="/" className="hover:text-[var(--brand)] transition">خانه</Link>
        <ChevronIcon className="w-3 h-3 rotate-180 opacity-60" />
        <span className="t-ink font-bold">درباره ما</span>
      </nav>

      <div className="t-card p-6 sm:p-8 space-y-6">
        <h1 className="t-section-title text-2xl sm:text-3xl font-black t-ink">درباره {storeName}</h1>
        <p className="t-muted leading-8 text-base sm:text-lg">{description}</p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
          <div className="t-surface-alt border t-border rounded-2xl p-6 space-y-2.5">
            <div className="w-10 h-10 rounded-xl t-accent-soft t-brand-text flex items-center justify-center">
              <TruckIcon className="w-5 h-5" />
            </div>
            <h2 className="font-black t-ink">چشم‌انداز ما</h2>
            <p className="text-sm t-muted leading-7">
              ما با هدف ارائه بهترین خدمات و محصولات با کیفیت به مشتریان عزیز تأسیس شدیم. تیم ما همواره تلاش می‌کند تا تجربه خریدی لذت‌بخش، سریع و مطمئن برای شما فراهم کند.
            </p>
          </div>
          <div className="t-surface-alt border t-border rounded-2xl p-6 space-y-2.5">
            <div className="w-10 h-10 rounded-xl t-accent-soft t-brand-text flex items-center justify-center">
              <ShieldIcon className="w-5 h-5" />
            </div>
            <h2 className="font-black t-ink">ارزش‌های ما</h2>
            <ul className="text-sm t-muted leading-7 space-y-1.5">
              <li>• کیفیت بالای محصولات و ضمانت اصالت کالا</li>
              <li>• ارسال سریع و بسته‌بندی ایمن به سراسر کشور</li>
              <li>• پشتیبانی پاسخگو در تمام مراحل خرید</li>
              <li>• قیمت مناسب و شفاف</li>
            </ul>
          </div>
        </div>

        {(phone || email || address) && (
          <div className="t-accent-soft border border-[var(--brand)]/20 rounded-2xl p-6 space-y-2.5">
            <h2 className="font-black t-ink flex items-center gap-2">
              <PhoneIcon className="w-4 h-4 t-brand-text" />
              راه‌های ارتباطی
            </h2>
            <div className="text-sm t-ink leading-8 space-y-1">
              {phone && <p>تلفن: <span dir="ltr" className="font-mono font-bold">{phone}</span></p>}
              {email && <p>ایمیل: <span dir="ltr" className="font-mono font-bold">{email}</span></p>}
              {address && <p>آدرس: {address}</p>}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
