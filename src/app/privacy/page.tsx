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
    title: "حریم خصوصی",
    description: `سیاست حفظ حریم خصوصی و امنیت اطلاعات کاربران در ${storeName}`,
    alternates: { canonical: `${baseUrl}/privacy` },
  };
}

export default async function PrivacyPage() {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <nav className="flex items-center gap-1.5 text-xs sm:text-sm t-muted mb-6">
        <Link href="/" className="hover:text-[var(--brand)] transition">خانه</Link>
        <ChevronIcon className="w-3 h-3 rotate-180 opacity-60" />
        <span className="t-ink font-bold">حریم خصوصی</span>
      </nav>

      <div className="t-card p-6 sm:p-8 space-y-6">
        <h1 className="t-section-title text-2xl sm:text-3xl font-black t-ink">سیاست حفظ حریم خصوصی</h1>

        <div className="t-muted leading-8 space-y-6 text-sm sm:text-base">
          <section>
            <h2 className="text-base sm:text-lg font-black t-ink mb-2">۱. جمع‌آوری اطلاعات</h2>
            <p>ما اطلاعات زیر را از کاربران جمع‌آوری می‌کنیم:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>نام و نام خانوادگی</li>
              <li>آدرس ایمیل</li>
              <li>شماره تلفن همراه</li>
              <li>آدرس پستی</li>
              <li>تاریخچه سفارشات</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base sm:text-lg font-black t-ink mb-2">۲. استفاده از اطلاعات</h2>
            <p>اطلاعات جمع‌آوری شده صرفاً برای اهداف زیر استفاده می‌شود:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>پردازش و ارسال سفارشات</li>
              <li>ارتباط با مشتری در خصوص وضعیت سفارش</li>
              <li>بهبود خدمات و تجربه کاربری</li>
              <li>ارسال اطلاعیه‌های مربوط به سفارش</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base sm:text-lg font-black t-ink mb-2">۳. حفاظت از اطلاعات</h2>
            <p>
              ما از تدابیر امنیتی مناسب برای حفاظت از اطلاعات شخصی کاربران استفاده می‌کنیم.
              اطلاعات حساس (مانند رمز عبور) به صورت رمزنگاری شده ذخیره می‌شوند و ارتباطات بین مرورگر کاربر و سرور با پروتکل امن انجام می‌شود.
            </p>
          </section>

          <section>
            <h2 className="text-base sm:text-lg font-black t-ink mb-2">۴. اشتراک‌گذاری اطلاعات</h2>
            <p>ما اطلاعات شخصی کاربران را با اشخاص ثالث به اشتراک نمی‌گذاریم، مگر در موارد زیر:</p>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>ارسال کالا (اطلاعات آدرس و شماره تلفن به شرکت پستی)</li>
              <li>پرداخت آنلاین (اطلاعات تراکنش به درگاه بانکی)</li>
              <li>در صورت الزام قانونی</li>
            </ul>
          </section>

          <section>
            <h2 className="text-base sm:text-lg font-black t-ink mb-2">۵. کوکی‌ها</h2>
            <p>
              از کوکی‌ها برای بهبود تجربه کاربری استفاده می‌کنیم. کوکی‌های ضروری برای عملکرد سایت (سبد خرید، احراز هویت) همواره فعال هستند.
            </p>
          </section>

          <section>
            <h2 className="text-base sm:text-lg font-black t-ink mb-2">۶. حقوق کاربران</h2>
            <ul className="list-disc list-inside mt-2 space-y-1">
              <li>مشاهده و ویرایش اطلاعات شخصی در پنل کاربری</li>
              <li>مدیریت تنظیمات اعلان‌ها و ایمیل‌ها</li>
              <li>درخواست حذف اطلاعات از طریق پشتیبانی</li>
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
