import Link from "next/link";
import type { Metadata } from "next";
import { getSettings, setting, getSafeBaseUrl } from "@/lib/settings";
import { ChevronIcon } from "@/components/icons";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const storeName = setting(s, "store_name", "فروشگاه");
  const baseUrl = getSafeBaseUrl(s);
  return {
    title: "قوانین و مقررات",
    description: `شرایط خرید، ارسال، پرداخت و ضمانت بازگشت کالا در ${storeName}`,
    alternates: { canonical: `${baseUrl}/terms` },
  };
}

export default async function TermsPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <nav className="flex items-center gap-1.5 text-xs sm:text-sm t-muted mb-6">
        <Link href="/" className="hover:text-[var(--brand)] transition">خانه</Link>
        <ChevronIcon className="w-3 h-3 rotate-180 opacity-60" />
        <span className="t-ink font-bold">قوانین و مقررات</span>
      </nav>

      <div className="t-card p-6 sm:p-8 space-y-6">
        <h1 className="t-section-title text-2xl sm:text-3xl font-black t-ink">قوانین و مقررات</h1>

        <div className="t-muted leading-8 space-y-6 text-sm sm:text-base">
          <section>
            <h2 className="text-base sm:text-lg font-black t-ink mb-2">۱. شرایط عمومی</h2>
            <p>استفاده از خدمات فروشگاه به معنای پذیرش تمامی قوانین و مقررات مندرج در این صفحه است.</p>
          </section>
          <section>
            <h2 className="text-base sm:text-lg font-black t-ink mb-2">۲. شرایط خرید</h2>
            <p>کلیه قیمت‌ها به تومان بوده و ثبت سفارش به معنای تأیید نهایی قیمت و مشخصات محصول توسط خریدار است.</p>
          </section>
          <section>
            <h2 className="text-base sm:text-lg font-black t-ink mb-2">۳. ارسال و تحویل</h2>
            <p>فروشگاه تلاش می‌کند سفارشات را در سریع‌ترین زمان ممکن ارسال کرده و کد رهگیری مرسوله را در اختیار مشتری قرار دهد.</p>
          </section>
          <section>
            <h2 className="text-base sm:text-lg font-black t-ink mb-2">۴. شرایط بازگشت کالا</h2>
            <p>در صورت وجود ایراد فیزیکی یا مغایرت با مشخصات درج شده، امکان بازگشت کالا تا ۷ روز پس از تحویل در بسته‌بندی اصلی وجود دارد.</p>
          </section>
          <section>
            <h2 className="text-base sm:text-lg font-black t-ink mb-2">۵. پرداخت</h2>
            <p>پرداخت آنلاین از طریق درگاه‌های معتبر بانکی و پرداخت در محل (در صورت فعال بودن) انجام می‌شود.</p>
          </section>
        </div>
      </div>
    </div>
  );
}
