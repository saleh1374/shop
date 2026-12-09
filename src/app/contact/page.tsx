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
    <div className="max-w-5xl mx-auto px-4 py-12 space-y-8">
      <div className="text-center max-w-xl mx-auto">
        <h1 className="text-3xl font-black text-slate-900">تماس با ما</h1>
        <p className="text-sm text-slate-500 mt-2">
          سوال، پیشنهاد یا نیاز به پشتیبانی دارید؟ فرم زیر را پر کنید یا از طریق تیکت پنل کاربری با ما در ارتباط باشید.
        </p>
      </div>

      <div className="grid lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-4 space-y-3">
          {phone && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <PhoneIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-500">تلفن پشتیبانی</div>
                <a href={`tel:${toEnDigits(phone).replace(/[^\d+]/g, "")}`} dir="ltr" className="font-bold text-sm text-slate-900 hover:text-indigo-600">
                  {phone}
                </a>
              </div>
            </div>
          )}
          {email && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <MailIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-500">ایمیل</div>
                <a href={`mailto:${email}`} dir="ltr" className="font-bold text-sm text-slate-900 hover:text-indigo-600">
                  {email}
                </a>
              </div>
            </div>
          )}
          {address && (
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <MapPinIcon className="w-5 h-5" />
              </div>
              <div>
                <div className="text-xs text-slate-500">نشانی</div>
                <div className="font-bold text-xs text-slate-800 leading-6 mt-0.5">{address}</div>
              </div>
            </div>
          )}
          <div className="bg-indigo-50 border border-indigo-100 rounded-2xl p-4 text-xs text-indigo-900 space-y-2">
            <div className="font-bold">کاربر ثبت‌نامی هستید؟</div>
            <p className="leading-6">برای پیگیری سریع‌تر سفارش‌ها، می‌توانید مستقیم در پنل کاربری تیکت پشتیبانی ثبت کنید.</p>
            <Link href="/account/tickets" className="inline-block bg-indigo-600 text-white font-bold px-3.5 py-2 rounded-xl">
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
