import Link from "next/link";
import type { Metadata } from "next";
import { getSettings, setting, getSafeBaseUrl } from "@/lib/settings";
import { toEnDigits } from "@/lib/format";
import ContactForm from "@/components/contact-form";
import { PhoneIcon, MailIcon, MapPinIcon } from "@/components/icons";

export const revalidate = 3600;

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const storeName = setting(s, "store_name", "فروشگاه");
  const baseUrl = getSafeBaseUrl(s);
  return {
    title: "تماس با ما",
    description: `راه‌های تماس و ارسال پیام به پشتیبانی ${storeName}`,
    alternates: { canonical: `${baseUrl}/contact` },
  };
}

export default async function ContactPage() {
  const s = await getSettings();
  const phone = setting(s, "phone");
  const email = setting(s, "email");
  const address = setting(s, "address");

  return (
    <div className="max-w-5xl mx-auto px-4 py-10 space-y-8">
      <div className="text-center max-w-xl mx-auto">
        <h1 className="t-section-title text-2xl sm:text-3xl font-black t-ink">تماس با ما</h1>
        <p className="text-sm t-muted mt-2 leading-6">
          سوال، پیشنهاد یا نیاز به پشتیبانی دارید؟ فرم زیر را پر کنید یا از طریق تیکت پنل کاربری با ما در ارتباط باشید.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-3">
          {phone && (
            <div className="t-card p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl t-accent-soft t-brand-text flex items-center justify-center shrink-0">
                <PhoneIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs t-muted">تلفن پشتیبانی</div>
                <a
                  href={`tel:${toEnDigits(phone).replace(/[^\d+]/g, "")}`}
                  dir="ltr"
                  className="font-bold text-sm t-ink hover:text-[var(--brand)] transition"
                >
                  {phone}
                </a>
              </div>
            </div>
          )}
          {email && (
            <div className="t-card p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/15 text-emerald-600 flex items-center justify-center shrink-0">
                <MailIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs t-muted">ایمیل</div>
                <a
                  href={`mailto:${email}`}
                  dir="ltr"
                  className="font-bold text-sm t-ink hover:text-[var(--brand)] transition"
                >
                  {email}
                </a>
              </div>
            </div>
          )}
          {address && (
            <div className="t-card p-4 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/15 text-amber-600 flex items-center justify-center shrink-0">
                <MapPinIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs t-muted">نشانی</div>
                <div className="font-bold text-xs t-ink leading-6 mt-0.5">{address}</div>
              </div>
            </div>
          )}
          <div className="t-accent-soft border border-[var(--brand)]/20 rounded-2xl p-4 text-xs t-ink space-y-2">
            <div className="font-black">کاربر ثبت‌نامی هستید؟</div>
            <p className="leading-6 t-muted">
              برای پیگیری سریع‌تر سفارش‌ها، می‌توانید مستقیم در پنل کاربری تیکت پشتیبانی ثبت کنید.
            </p>
            <Link
              href="/account/tickets"
              className="inline-block t-brand-bg font-bold px-3.5 py-2 t-btn transition hover:opacity-90"
            >
              ورود به بخش تیکت‌ها
            </Link>
          </div>
        </div>

        <div className="lg:col-span-8">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
