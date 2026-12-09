import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { db } from "@/lib/db";
import { toFa, toToman, formatDate } from "@/lib/format";
import { getSession } from "@/lib/auth";
import { getSettings, setting, getSafeBaseUrl } from "@/lib/settings";
import { effectivePrice } from "@/lib/price";
import ProductGallery from "@/components/product-gallery";
import AddToCartButton from "@/components/add-to-cart-button";
import ReviewForm from "@/components/review-form";
import ProductCard from "@/components/product-card";
import WishlistButton from "@/components/wishlist-button";
import ShareButton from "@/components/share-button";
import JsonLd from "@/components/json-ld";
import ProductTabs from "@/components/product-tabs";
import ReviewBreakdown from "@/components/review-breakdown";
import ViewTracker from "@/components/view-tracker";
import { StarIcon, TruckIcon, ShieldIcon, ChevronIcon, CheckIcon, ClockIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug: rawSlug } = await params;
  let slug = rawSlug;
  try {
    slug = decodeURIComponent(rawSlug);
  } catch {}
  const [product, s] = await Promise.all([
    db.product.findUnique({
      where: { slug },
      include: {
        images: { select: { url: true, alt: true }, orderBy: { sortOrder: "asc" }, take: 1 },
        category: { select: { name: true } },
      },
    }),
    getSettings(),
  ]);
  if (!product || !product.active) return {};
  const baseUrl = getSafeBaseUrl(s);
  const canonical = `${baseUrl}/products/${encodeURIComponent(product.slug)}`;
  const ogImg = product.images[0]?.url
    ? product.images[0].url.startsWith("http")
      ? product.images[0].url
      : `${baseUrl}${product.images[0].url}`
    : undefined;
  const desc = product.description?.slice(0, 160) || `خرید آنلاین ${product.name} با بهترین قیمت و ضمانت اصالت`;

  return {
    title: product.name,
    description: desc,
    alternates: { canonical },
    openGraph: {
      title: product.name,
      description: desc,
      url: canonical,
      type: "website",
      images: ogImg ? [{ url: ogImg, width: 800, height: 800, alt: product.images[0]?.alt || product.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: product.name,
      description: desc,
      images: ogImg ? [ogImg] : undefined,
    },
    keywords: [product.name, product.brand, product.category?.name].filter(Boolean).join("، "),
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug: rawSlug } = await params;
  let slug = rawSlug;
  try {
    slug = decodeURIComponent(rawSlug);
  } catch {}

  const product = await db.product.findUnique({
    where: { slug },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      category: { include: { parent: true } },
      reviews: {
        where: { status: "APPROVED" },
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      },
      questions: {
        where: { status: "APPROVED" },
        include: { user: { select: { name: true } } },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!product || !product.active) notFound();

  const [session, s] = await Promise.all([getSession(), getSettings()]);
  const storeName = setting(s, "store_name", "فروشگاه");
  const baseUrl = getSafeBaseUrl(s);
  const price = effectivePrice(product.price, product.salePrice);
  const hasSale = Boolean(product.salePrice && product.salePrice > 0 && product.salePrice < product.price);
  const avgRating =
    product.reviews.length > 0
      ? product.reviews.reduce((sum, r) => sum + r.rating, 0) / product.reviews.length
      : 0;

  const [related, purchased, isWishlisted] = await Promise.all([
    db.product.findMany({
      where: { active: true, categoryId: product.categoryId, id: { not: product.id } },
      include: {
        images: { select: { url: true }, orderBy: { sortOrder: "asc" } },
        reviews: { where: { status: "APPROVED" }, select: { rating: true } },
      },
      take: 4,
    }),
    session
      ? db.orderItem.findFirst({
          where: {
            productId: product.id,
            order: { userId: session.id, status: { in: ["PAID", "SHIPPED", "DELIVERED"] } },
          },
        })
      : Promise.resolve(null),
    session
      ? db.wishlistItem
          .findUnique({ where: { userId_productId: { userId: session.id, productId: product.id } } })
          .then(Boolean)
      : Promise.resolve(false),
  ]);

  const relatedWithAvg = related.map((p) => ({
    ...p,
    _avg: {
      rating: p.reviews.length > 0 ? p.reviews.reduce((sum, r) => sum + r.rating, 0) / p.reviews.length : null,
    },
    _count: { reviews: p.reviews.length },
  }));

  const specs = Array.isArray(product.specs)
    ? (product.specs as { label: string; value: string }[])
    : [];

  const savings = hasSale ? product.price - price : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 py-6 pb-24 lg:pb-8">
      <ViewTracker productId={product.id} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Product",
              name: product.name,
              sku: product.sku ?? undefined,
              description: product.description ?? undefined,
              image: product.images.map((i) => (i.url.startsWith("http") ? i.url : `${baseUrl}${i.url}`)),
              url: `${baseUrl}/products/${encodeURIComponent(product.slug)}`,
              offers: {
                "@type": "Offer",
                url: `${baseUrl}/products/${encodeURIComponent(product.slug)}`,
                priceCurrency: "IRR",
                price: price * 10,
                itemCondition: "https://schema.org/NewCondition",
                availability: product.stock > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
                priceValidUntil: new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10),
              },
              brand: { "@type": "Brand", name: product.brand || storeName },
              aggregateRating:
                avgRating > 0
                  ? {
                      "@type": "AggregateRating",
                      ratingValue: avgRating.toFixed(1),
                      reviewCount: product.reviews.length,
                    }
                  : undefined,
              review: product.reviews.slice(0, 5).map((r) => ({
                "@type": "Review",
                author: { "@type": "Person", name: r.user.name },
                datePublished: r.createdAt.toISOString().slice(0, 10),
                reviewBody: r.comment ?? "",
                reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5, worstRating: 1 },
              })),
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "خانه", item: baseUrl },
                { "@type": "ListItem", position: 2, name: "محصولات", item: `${baseUrl}/products` },
                ...(product.category
                  ? [
                      {
                        "@type": "ListItem",
                        position: 3,
                        name: product.category.name,
                        item: `${baseUrl}/products?category=${encodeURIComponent(product.category.slug)}`,
                      },
                      {
                        "@type": "ListItem",
                        position: 4,
                        name: product.name,
                        item: `${baseUrl}/products/${encodeURIComponent(product.slug)}`,
                      },
                    ]
                  : [
                      {
                        "@type": "ListItem",
                        position: 3,
                        name: product.name,
                        item: `${baseUrl}/products/${encodeURIComponent(product.slug)}`,
                      },
                    ]),
              ],
            },
            ...(product.questions.filter((q) => q.answer).length > 0
              ? [
                  {
                    "@type": "FAQPage",
                    mainEntity: product.questions
                      .filter((q) => q.answer)
                      .map((q) => ({
                        "@type": "Question",
                        name: q.question,
                        acceptedAnswer: { "@type": "Answer", text: q.answer },
                      })),
                  },
                ]
              : []),
          ],
        }}
      />

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-slate-500 mb-5 flex-wrap">
        <Link href="/" className="hover:text-indigo-600">خانه</Link>
        <ChevronIcon className="w-3 h-3 rotate-180" />
        <Link href="/products" className="hover:text-indigo-600">محصولات</Link>
        {product.category && (
          <>
            <ChevronIcon className="w-3 h-3 rotate-180" />
            <Link href={`/products?category=${product.category.slug}`} className="hover:text-indigo-600">
              {product.category.name}
            </Link>
          </>
        )}
        <ChevronIcon className="w-3 h-3 rotate-180" />
        <span className="text-slate-700 font-bold truncate max-w-[220px]">{product.name}</span>
      </nav>

      {/* Main product section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 bg-white rounded-3xl border border-slate-200 p-5 sm:p-8">
        <ProductGallery images={product.images} name={product.name} />

        <div className="flex flex-col">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            {product.category && (
              <Link href={`/products?category=${product.category.slug}`} className="text-xs text-indigo-600 font-bold hover:text-indigo-800">
                {product.category.name}
              </Link>
            )}
            {product.brand && (
              <span className="text-xs bg-slate-100 text-slate-600 font-bold px-2.5 py-0.5 rounded-full">
                برند: {product.brand}
              </span>
            )}
            {product.sku && (
              <span className="text-[11px] text-slate-400 font-mono mr-auto" dir="ltr">
                SKU: {product.sku}
              </span>
            )}
          </div>

          <h1 className="text-xl sm:text-2xl font-black text-slate-900 mb-3 leading-8">{product.name}</h1>

          <div className="flex items-center gap-3 mb-4 flex-wrap">
            <div className="flex text-amber-400" dir="ltr">
              {[1, 2, 3, 4, 5].map((n) => (
                <StarIcon key={n} className={`w-4 h-4 ${n <= Math.round(avgRating) ? "fill-current" : "text-slate-200"}`} />
              ))}
            </div>
            <span className="text-sm text-slate-500">
              {avgRating > 0 ? toFa(avgRating.toFixed(1)) : "بدون امتیاز"}
            </span>
            {product.reviews.length > 0 && (
              <a href="#reviews" className="text-sm text-indigo-600 hover:underline">
                ({toFa(product.reviews.length)} نظر)
              </a>
            )}
            <span className="text-slate-300">|</span>
            <span className="text-sm text-slate-400">{toFa(product.views)} بازدید</span>
          </div>

          <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl p-5 mb-5 border border-slate-200">
            <div className="flex items-end gap-3 mb-1">
              <div className="text-3xl font-black text-indigo-700">{toToman(price)}</div>
              {hasSale && <div className="text-base text-slate-400 line-through mb-1">{toToman(product.price)}</div>}
            </div>
            {hasSale && (
              <div className="flex items-center gap-2 mb-3">
                <span className="bg-red-600 text-white text-xs font-bold px-2 py-0.5 rounded-lg">
                  {toFa(Math.round(((product.price - price) / product.price) * 100))}٪ تخفیف
                </span>
                <span className="text-sm text-emerald-600 font-bold">صرفه‌جویی {toToman(savings)}</span>
              </div>
            )}

            <div className="flex items-center gap-4 text-sm">
              {product.stock > 0 ? (
                <>
                  <span className="flex items-center gap-1.5 text-emerald-600 font-bold">
                    <CheckIcon className="w-4 h-4" /> موجود در انبار
                  </span>
                  <span className="text-slate-400">({toFa(product.stock)} عدد)</span>
                </>
              ) : (
                <span className="text-red-600 font-bold">ناموجود</span>
              )}
            </div>

            {product.stock > 0 && product.stock <= product.lowStockThreshold && (
              <div className="flex items-center gap-1.5 text-xs text-amber-600 mt-2 font-bold">
                <ClockIcon className="w-3.5 h-3.5" />
                تنها {toFa(product.stock)} عدد در انبار باقی مانده
              </div>
            )}
          </div>

          <AddToCartButton productId={product.id} stock={product.stock} showQuantity />

          <div className="flex items-center gap-2 mt-3">
            <WishlistButton productId={product.id} initialWished={isWishlisted} size="md" />
            <ShareButton name={product.name} />
          </div>

          <div className="grid grid-cols-2 gap-2 mt-5">
            <div className="flex items-center gap-2.5 bg-emerald-50 text-emerald-700 rounded-xl p-3 text-xs font-bold">
              <TruckIcon className="w-5 h-5 shrink-0" />
              <span>ارسال سریع به سراسر کشور</span>
            </div>
            <div className="flex items-center gap-2.5 bg-blue-50 text-blue-700 rounded-xl p-3 text-xs font-bold">
              <ShieldIcon className="w-5 h-5 shrink-0" />
              <span>ضمانت اصالت کالا</span>
            </div>
            <div className="flex items-center gap-2.5 bg-amber-50 text-amber-700 rounded-xl p-3 text-xs font-bold">
              <CheckIcon className="w-5 h-5 shrink-0" />
              <span>پرداخت امن و مطمئن</span>
            </div>
            <div className="flex items-center gap-2.5 bg-purple-50 text-purple-700 rounded-xl p-3 text-xs font-bold">
              <ClockIcon className="w-5 h-5 shrink-0" />
              <span>۷ روز ضمانت بازگشت</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Description, Specs & Q&A */}
      <div className="mt-8 bg-white rounded-2xl border border-slate-200 p-5 sm:p-6">
        <ProductTabs
          description={product.description}
          specs={specs}
          productId={product.id}
          slug={product.slug}
          isLoggedIn={Boolean(session)}
          questions={product.questions.map((q) => ({
            id: q.id,
            question: q.question,
            answer: q.answer,
            userName: q.user.name,
            createdAt: q.createdAt.toISOString(),
          }))}
        />
      </div>

      {/* Reviews section */}
      <div id="reviews" className="mt-8 scroll-mt-24">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <h2 className="text-xl font-black text-slate-800">
              نظرات کاربران ({toFa(product.reviews.length)})
            </h2>

            {product.reviews.length > 0 && <ReviewBreakdown reviews={product.reviews} avgRating={avgRating} />}

            {product.reviews.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
                <div className="text-4xl mb-3">💬</div>
                <div className="text-slate-500 text-sm">هنوز نظری ثبت نشده است.</div>
              </div>
            ) : (
              <div className="space-y-3">
                {product.reviews.map((r) => (
                  <div key={r.id} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center text-sm font-bold">
                          {r.user.name.charAt(0)}
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-800 text-sm">{r.user.name}</span>
                            {r.isVerifiedPurchase && (
                              <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                                خریدار تاییدشده ✓
                              </span>
                            )}
                          </div>
                          <div className="text-xs text-slate-400">{formatDate(r.createdAt)}</div>
                        </div>
                      </div>
                      <div className="flex text-amber-400" dir="ltr">
                        {[1, 2, 3, 4, 5].map((n) => (
                          <StarIcon key={n} className={`w-3.5 h-3.5 ${n <= r.rating ? "fill-current" : "text-slate-200"}`} />
                        ))}
                      </div>
                    </div>
                    {r.comment && <p className="text-sm text-slate-600 leading-7">{r.comment}</p>}
                    {r.adminReply && (
                      <div className="bg-indigo-50 border border-indigo-100 rounded-xl p-3 text-xs text-indigo-950">
                        <strong className="text-indigo-700">پاسخ فروشگاه:</strong> {r.adminReply}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            {session ? (
              purchased ? (
                <ReviewForm productId={product.id} />
              ) : (
                <div className="bg-white rounded-2xl border border-slate-200 p-5 text-sm text-slate-500 leading-7 sticky top-24 text-center">
                  <div className="text-3xl mb-3">📝</div>
                  برای ثبت نظر، ابتدا باید این محصول را خریداری کرده باشید.
                </div>
              )
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200 p-5 text-sm text-slate-600 sticky top-24 text-center">
                برای ثبت نظر{" "}
                <Link href={`/account/login?next=${encodeURIComponent(`/products/${slug}`)}`} className="text-indigo-600 font-bold hover:underline">
                  وارد حساب
                </Link>{" "}
                خود شوید.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related products */}
      {relatedWithAvg.length > 0 && (
        <div className="mt-10">
          <h2 className="text-xl font-black text-slate-800 mb-4">محصولات مشابه</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {relatedWithAvg.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}

      {/* Mobile sticky add to cart */}
      {product.stock > 0 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 p-3 lg:hidden z-40 safe-bottom shadow-lg">
          <div className="flex items-center gap-3 max-w-7xl mx-auto">
            <div className="shrink-0">
              <div className="text-base font-black text-indigo-700">{toToman(price)}</div>
              {hasSale && (
                <div className="text-[11px] text-red-600 font-bold">
                  {toFa(Math.round(((product.price - price) / product.price) * 100))}٪ تخفیف
                </div>
              )}
            </div>
            <AddToCartButton productId={product.id} stock={product.stock} />
          </div>
        </div>
      )}
    </div>
  );
}
