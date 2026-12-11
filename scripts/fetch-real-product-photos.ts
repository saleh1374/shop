import "dotenv/config";
import { mkdirSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import sharp from "sharp";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

type PhotoSpec = {
  match: string; // زیررشته نام محصول
  urls: string[];
  fallbackQuery: string;
};

const PRODUCT_PHOTOS: PhotoSpec[] = [
  {
    match: "سامسونگ گلکسی A55",
    urls: [
      "https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "samsung galaxy smartphone",
  },
  {
    match: "شیائومی ردمی نوت",
    urls: [
      "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "android smartphone modern",
  },
  {
    match: "آیفون 15",
    urls: [
      "https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1591337676887-a217a6970a8a?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "apple iphone smartphone",
  },
  {
    match: "تبلت سامسونگ",
    urls: [
      "https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1561154464-82e9adf32764?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "tablet stylus minimal",
  },
  {
    match: "ایسوس Zenbook",
    urls: [
      "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "ultrabook sleek laptop",
  },
  {
    match: "ایسر Aspire",
    urls: [
      "https://images.unsplash.com/photo-1525547719571-a2d4ac8945e2?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "silver laptop computer desk",
  },
  {
    match: "مونیتور ال‌جی",
    urls: [
      "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1585792180666-f7347c490ee2?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "4k computer monitor desk",
  },
  {
    match: "هدفون بی‌سیم سونی",
    urls: [
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "wireless over ear headphones",
  },
  {
    match: "ایرپادز پرو",
    urls: [
      "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1588423771073-b8903fbb85b5?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "apple airpods pro white",
  },
  {
    match: "ردمی بادز",
    urls: [
      "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "wireless bluetooth earbuds case",
  },
  {
    match: "اسپیکر بلوتوثی",
    urls: [
      "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1545454675-3531b543be5d?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "portable bluetooth speaker",
  },
  {
    match: "تلویزیون سامسونگ",
    urls: [
      "https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "modern smart tv living room",
  },
  {
    match: "ماشین لباسشویی",
    urls: [
      "https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "front load washing machine modern",
  },
  {
    match: "یخچال ساید",
    urls: [
      "https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "modern stainless refrigerator kitchen",
  },
  {
    match: "مایکروویو",
    urls: [
      "https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1585659722983-3a675dabf23d?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "modern microwave oven kitchen",
  },
  {
    match: "پیراهن مردانه",
    urls: [
      "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1602810318383-e386cc2a3ccf?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "men cotton dress shirt fashion",
  },
  {
    match: "مانتو زنانه",
    urls: [
      "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "women autumn trench coat fashion",
  },
  {
    match: "کفش اسپرت",
    urls: [
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "modern running sneakers studio",
  },
  {
    match: "اپل واچ",
    urls: [
      "https://images.unsplash.com/photo-1546868871-7041f2a55e12?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1579586337278-3befd40fd17a?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "apple watch smartwatch studio",
  },
  {
    match: "امیزفیت",
    urls: [
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "fitness smartwatch black",
  },
  {
    match: "دوربین عکاسی",
    urls: [
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "canon mirrorless camera lens",
  },
  {
    match: "پاوربانک",
    urls: [
      "https://images.unsplash.com/photo-1609091839311-d5365f9ff1c5?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "portable power bank charger",
  },
  {
    match: "کیبورد مکانیکال",
    urls: [
      "https://images.unsplash.com/photo-1595225476474-87563907a212?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "mechanical rgb keyboard gaming",
  },
  {
    match: "ماوس گیمینگ",
    urls: [
      "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "gaming mouse black desk",
  },
  {
    match: "پلی‌استیشن 5",
    urls: [
      "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=900&q=85",
      "https://images.unsplash.com/photo-1622297845775-5ff3fef71d13?auto=format&fit=crop&w=900&q=85",
    ],
    fallbackQuery: "playstation 5 controller console",
  },
];

async function downloadAndConvertWebp(url: string, width = 800, height = 800): Promise<Buffer | null> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15_000);
    const res = await fetch(url, {
      signal: controller.signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; ShopImageFetcher/1.0)" },
    });
    clearTimeout(timer);
    if (!res.ok) return null;
    const raw = Buffer.from(await res.arrayBuffer());
    const out = await sharp(raw, { limitInputPixels: 40_000_000 })
      .rotate()
      .resize(width, height, { fit: "cover", position: "attention" })
      .webp({ quality: 82, effort: 6, smartSubsample: true })
      .toBuffer();
    return out;
  } catch {
    return null;
  }
}

async function fetchOpenverseUrls(query: string): Promise<string[]> {
  try {
    const res = await fetch(
      `https://api.openverse.org/v1/images/?q=${encodeURIComponent(query)}&page_size=4&format=json`
    );
    if (!res.ok) return [];
    const data = (await res.json()) as { results?: { url?: string; thumbnail?: string }[] };
    return (data.results ?? [])
      .map((r) => r.url || r.thumbnail || "")
      .filter((u) => u.startsWith("http"));
  } catch {
    return [];
  }
}

async function main() {
  const prodDir = join(process.cwd(), "public", "uploads", "products");
  const bannerDir = join(process.cwd(), "public", "uploads", "banners");
  mkdirSync(prodDir, { recursive: true });
  mkdirSync(bannerDir, { recursive: true });

  // دانلود تصاویر واقعی بنرهای ادیتوریال صفحه اصلی
  const heroPhoto = await downloadAndConvertWebp(
    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=85",
    1400,
    900
  );
  if (heroPhoto) {
    writeFileSync(join(bannerDir, "hero-editorial.webp"), heroPhoto);
    console.log(`✓ بنر اصلی ذخیره شد (${(heroPhoto.length / 1024).toFixed(1)} KB)`);
  }

  const promoPhoto = await downloadAndConvertWebp(
    "https://images.unsplash.com/photo-1483985988355-763728e1935b?auto=format&fit=crop&w=1400&q=85",
    1400,
    700
  );
  if (promoPhoto) {
    writeFileSync(join(bannerDir, "promo-editorial.webp"), promoPhoto);
    console.log(`✓ بنر پایین ذخیره شد (${(promoPhoto.length / 1024).toFixed(1)} KB)`);
  }

  const products = await db.product.findMany({ orderBy: { createdAt: "asc" } });
  let totalBytes = 0;
  let totalFiles = 0;
  let failedProducts = 0;

  // پاک‌سازی تصاویر نقاشی قبلی محصولات
  for (const f of readdirSync(prodDir)) {
    try {
      unlinkSync(join(prodDir, f));
    } catch {
      // ignore
    }
  }

  for (const p of products) {
    const spec = PRODUCT_PHOTOS.find((s) => p.name.includes(s.match));
    const candidates = [...(spec?.urls ?? [])];
    const saved: { url: string; alt: string; sortOrder: number }[] = [];

    for (const url of candidates) {
      if (saved.length >= 2) break;
      const buf = await downloadAndConvertWebp(url, 800, 800);
      if (buf) {
        const idx = saved.length;
        const filename = `${p.slug}-${idx}.webp`;
        writeFileSync(join(prodDir, filename), buf);
        totalBytes += buf.length;
        totalFiles++;
        saved.push({ url: `/uploads/products/${filename}`, alt: p.name, sortOrder: idx });
      }
    }

    // در صورت کمبود، دریافت خودکار از Openverse API
    if (saved.length === 0) {
      const fallbacks = await fetchOpenverseUrls(spec?.fallbackQuery ?? p.brand ?? "modern product");
      for (const url of fallbacks) {
        if (saved.length >= 2) break;
        const buf = await downloadAndConvertWebp(url, 800, 800);
        if (buf) {
          const idx = saved.length;
          const filename = `${p.slug}-${idx}.webp`;
          writeFileSync(join(prodDir, filename), buf);
          totalBytes += buf.length;
          totalFiles++;
          saved.push({ url: `/uploads/products/${filename}`, alt: p.name, sortOrder: idx });
        }
      }
    }

    if (saved.length === 0) {
      failedProducts++;
      console.error(`✗ ناموفق برای: ${p.name}`);
      continue;
    }

    await db.$transaction([
      db.productImage.deleteMany({ where: { productId: p.id } }),
      db.productImage.createMany({
        data: saved.map((img) => ({ ...img, productId: p.id })),
      }),
    ]);
    console.log(`✓ ${p.name} (${saved.length} عکس واقعی WebP)`);
  }

  // به‌روزرسانی بنرهای نمونه با تصاویر واقعی و عنوان بدون اسم هاردکدشده
  const banners = await db.banner.findMany();
  for (const b of banners) {
    if (b.position === "HERO") {
      await db.banner.update({
        where: { id: b.id },
        data: {
          title: "انتخاب‌های منتخب فصل، با اصالت و ارسال سریع",
          subtitle: "مجموعه‌ای گزیده از بهترین کالاها با ضمانت اصالت، قیمت شفاف و ارسال اکسپرس به سراسر کشور",
          imageUrl: "/uploads/banners/hero-editorial.webp",
        },
      });
    } else if (b.position === "BOTTOM") {
      await db.banner.update({
        where: { id: b.id },
        data: {
          title: "پیشنهادهای ویژه با تخفیف محدود",
          subtitle: "کالاهای تخفیف‌دار منتخب را ببینید — ارسال رایگان برای خریدهای بالای ۳ میلیون تومان",
          imageUrl: "/uploads/banners/promo-editorial.webp",
        },
      });
    }
  }

  const avgKb = totalFiles > 0 ? (totalBytes / totalFiles / 1024).toFixed(1) : "0";
  console.log(`\n✅ پایان: ${totalFiles} عکس واقعی WebP ذخیره شد (میانگین حجم: ${avgKb} KB) | خطا: ${failedProducts}`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
