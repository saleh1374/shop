import "dotenv/config";
import { mkdirSync, readdirSync, unlinkSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { generateStudioProductWebp, optimizeImageToWebp } from "../src/lib/image-optimizer";

const db = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL! }) });

async function main() {
  const uploadDir = join(process.cwd(), "public", "uploads", "products");
  mkdirSync(uploadDir, { recursive: true });

  const products = await db.product.findMany({
    include: { images: { orderBy: { sortOrder: "asc" } } },
    orderBy: { createdAt: "asc" },
  });

  let totalBytes = 0;
  let totalFiles = 0;

  for (let i = 0; i < products.length; i++) {
    const p = products[i];
    const hasRealNonSvgWebp =
      p.images.length > 0 && p.images.every((img) => img.url.toLowerCase().endsWith(".webp"));

    if (hasRealNonSvgWebp) continue;

    // تبدیل یا تولید ۳ تصویر WebP استودیویی کم‌حجم برای محصول
    const newImages: { url: string; alt: string; sortOrder: number }[] = [];
    for (let k = 0; k < 3; k++) {
      const file = `${p.slug}-${k}.webp`;
      const buf = await generateStudioProductWebp({
        name: p.name,
        brand: p.brand,
        colorIndex: i,
        angle: k,
      });
      writeFileSync(join(uploadDir, file), buf);
      totalBytes += buf.length;
      totalFiles++;
      newImages.push({
        url: `/uploads/products/${file}`,
        alt: `${p.name} - نمای ${k + 1}`,
        sortOrder: k,
      });
    }

    await db.$transaction([
      db.productImage.deleteMany({ where: { productId: p.id } }),
      db.productImage.createMany({
        data: newImages.map((img) => ({ ...img, productId: p.id })),
      }),
    ]);
  }

  // پاک‌سازی فایل‌های قدیمی SVG محصولات
  let removedSvgs = 0;
  for (const file of readdirSync(uploadDir)) {
    if (file.endsWith(".svg")) {
      unlinkSync(join(uploadDir, file));
      removedSvgs++;
    }
  }

  // تایید نهایی: هیچ محصولی بدون تصویر نباشد
  const withoutImages = await db.product.count({ where: { images: { none: {} } } });
  const avgKb = totalFiles > 0 ? (totalBytes / totalFiles / 1024).toFixed(1) : "0";

  console.log(`✓ ${products.length} محصول بررسی شد | ${totalFiles} تصویر WebP تولید شد (میانگین حجم: ${avgKb} KB)`);
  console.log(`✓ ${removedSvgs} فایل SVG قدیمی پاک شد | محصولات بدون تصویر: ${withoutImages}`);
  void optimizeImageToWebp;
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
