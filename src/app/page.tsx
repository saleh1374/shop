import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { getSettings, setting, getSafeBaseUrl } from "@/lib/settings";
import { getCachedActiveBanners } from "@/lib/public-cache";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  const storeName = setting(s, "store_name", "فروشگاه");
  const description = setting(s, "store_description", "فروشگاه اینترنتی با بهترین قیمت‌ها و ارسال سریع به سراسر کشور");
  const baseUrl = getSafeBaseUrl(s);
  return {
    title: { absolute: `${storeName} | خرید اینترنتی با ضمانت اصالت و ارسال سریع` },
    description,
    alternates: { canonical: baseUrl },
    openGraph: {
      title: storeName,
      description,
      url: baseUrl,
      type: "website",
      locale: "fa_IR",
    },
    twitter: {
      card: "summary_large_image",
      title: storeName,
      description,
    },
  };
}
import { getSession } from "@/lib/auth";
import { toFa } from "@/lib/format";
import ProductCard from "@/components/product-card";
import JsonLd from "@/components/json-ld";
import { TruckIcon, ShieldIcon, PhoneIcon, CreditCardIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [settings, session] = await Promise.all([getSettings(), getSession()]);
  const storeName = setting(settings, "store_name", "فروشگاه");
  const baseUrl = getSafeBaseUrl(settings);

  const [featured, latest, categories, banners, wishedRows] = await Promise.all([
    db.product.findMany({
      where: { active: true, featured: true },
      include: { images: { select: { url: true }, orderBy: { sortOrder: "asc" } } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    db.product.findMany({
      where: { active: true },
      include: { images: { select: { url: true }, orderBy: { sortOrder: "asc" } } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    db.category.findMany({
      where: { parentId: null },
      include: {
        children: { include: { products: { where: { active: true }, select: { id: true } } } },
        products: { where: { active: true }, select: { id: true } },
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    getCachedActiveBanners(),
    session
      ? db.wishlistItem.findMany({ where: { userId: session.id }, select: { productId: true } })
      : Promise.resolve([]),
  ]);

  const wishedSet = new Set(wishedRows.map((w) => w.productId));
  const heroBanner = banners.find((b) => b.position === "HERO");
  const bottomBanner = banners.find((b) => b.position === "BOTTOM");

  const perks = [
    { icon: TruckIcon, title: "ارسال سریع", desc: "به سراسر کشور" },
    { icon: ShieldIcon, title: "ضمانت اصالت", desc: "کالای اورجینال" },
    { icon: CreditCardIcon, title: "پرداخت امن", desc: "درگاه معتبر" },
    { icon: PhoneIcon, title: "پشتیبانی ۲۴/۷", desc: "پاسخگویی سریع" },
  ];

  return (
    <div>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              name: storeName,
              url: baseUrl,
              potentialAction: {
                "@type": "SearchAction",
                target: `${baseUrl}/products?q={search_term_string}`,
                "query-input": "required name=search_term_string",
              },
            },
            {
              "@type": "Organization",
              name: storeName,
              url: baseUrl,
              email: setting(settings, "email") || undefined,
              telephone: setting(settings, "phone") || undefined,
            },
            {
              "@type": "ItemList",
              name: "محصولات ویژه",
              itemListElement: featured.map((p, idx) => ({
                "@type": "ListItem",
                position: idx + 1,
                url: `${baseUrl}/products/${encodeURIComponent(p.slug)}`,
                name: p.name,
              })),
            },
          ],
        }}
      />

      {/* بنر اصلی داینامیک */}
      <section
        className="text-white relative overflow-hidden"
        style={{
          background: heroBanner
            ? `linear-gradient(270deg, ${heroBanner.bgFrom}, ${heroBanner.bgTo})`
            : "linear-gradient(270deg, #4f46e5, #7c3aed)",
        }}
      >
        {heroBanner?.imageUrl && (
          <Image src={heroBanner.imageUrl} alt={heroBanner.title} fill sizes="100vw" className="object-cover opacity-25" />
        )}
        <div className="relative max-w-7xl mx-auto px-4 py-14 text-center">
          <h1 className="text-3xl sm:text-4xl font-black mb-3">
            {heroBanner?.title ?? `به ${storeName} خوش آمدید`}
          </h1>
          <p className="text-indigo-100 max-w-xl mx-auto mb-6">
            {heroBanner?.subtitle ?? setting(settings, "store_description")}
          </p>
          <Link
            href={heroBanner?.linkUrl || "/products"}
            className="inline-block bg-white text-indigo-700 font-extrabold px-8 py-3 rounded-xl hover:bg-indigo-50 transition shadow-lg"
          >
            {heroBanner?.buttonText || "مشاهده محصولات"}
          </Link>
        </div>
      </section>

      {/* مزایا */}
      <section className="max-w-7xl mx-auto px-4 -mt-6 relative z-10">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm grid grid-cols-2 lg:grid-cols-4 divide-x divide-x-reverse divide-slate-100">
          {perks.map((p) => (
            <div key={p.title} className="flex items-center gap-3 p-4">
              <span className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <p.icon className="w-5 h-5" />
              </span>
              <div>
                <div className="font-bold text-sm text-slate-800">{p.title}</div>
                <div className="text-xs text-slate-500">{p.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* دسته‌بندی‌ها */}
      <section className="max-w-7xl mx-auto px-4 py-10">
        <h2 className="text-xl font-black text-slate-800 mb-4">دسته‌بندی محصولات</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {categories.map((c) => {
            const totalProducts = c.products.length + c.children.reduce((sum, ch) => sum + ch.products.length, 0);
            return (
              <Link
                key={c.id}
                href={`/products?category=${c.slug}`}
                className="bg-white border border-slate-200 rounded-2xl p-4 text-center hover:border-indigo-400 hover:shadow-md transition group"
              >
                <div className="font-bold text-sm text-slate-700 group-hover:text-indigo-700 transition">
                  {c.name}
                </div>
                <div className="text-xs text-slate-400 mt-1">{toFa(totalProducts)} محصول</div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* محصولات ویژه */}
      {featured.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-black text-slate-800">محصولات ویژه</h2>
            <Link href="/products" className="text-sm font-bold text-indigo-600 hover:text-indigo-800">
              مشاهده همه ←
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} initialWished={wishedSet.has(p.id)} />
            ))}
          </div>
        </section>
      )}

      {/* جدیدترین محصولات */}
      <section className="max-w-7xl mx-auto px-4 py-10">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-black text-slate-800">جدیدترین محصولات</h2>
          <Link href="/products" className="text-sm font-bold text-indigo-600 hover:text-indigo-800">
            مشاهده همه ←
          </Link>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {latest.map((p) => (
            <ProductCard key={p.id} product={p} initialWished={wishedSet.has(p.id)} />
          ))}
        </div>
      </section>

      {/* بنر پایین داینامیک */}
      <section className="max-w-7xl mx-auto px-4 pb-12">
        <div
          className="relative rounded-3xl overflow-hidden text-white"
          style={{
            background: bottomBanner
              ? `linear-gradient(270deg, ${bottomBanner.bgFrom}, ${bottomBanner.bgTo})`
              : "linear-gradient(270deg, #0f172a, #334155)",
          }}
        >
          {bottomBanner?.imageUrl && (
            <Image src={bottomBanner.imageUrl} alt={bottomBanner.title} fill sizes="100vw" className="object-cover opacity-30" />
          )}
          <div className="relative p-10 max-w-xl">
            <h2 className="text-2xl font-black mb-2">{bottomBanner?.title ?? "خرید آسان و مطمئن"}</h2>
            <p className="text-white/85 text-sm leading-7">
              {bottomBanner?.subtitle ??
                "با ثبت سفارش و پرداخت آنلاین، سفارش خود را در سریع‌ترین زمان دریافت کنید. پشتیبانی ما در تمام مراحل کنار شماست."}
            </p>
            <Link
              href={bottomBanner?.linkUrl || "/products"}
              className="inline-block mt-5 bg-white text-slate-900 font-extrabold px-6 py-2.5 rounded-xl hover:bg-slate-100 transition text-sm"
            >
              {bottomBanner?.buttonText || "همین حالا خرید کنید"}
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
