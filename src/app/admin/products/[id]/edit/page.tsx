import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import ProductForm from "@/components/product-form";
import type { ProductSpecInput } from "@/app/admin/actions";

export const dynamic = "force-dynamic";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [product, categories] = await Promise.all([
    db.product.findUnique({
      where: { id },
      include: { images: { orderBy: { sortOrder: "asc" } } },
    }),
    db.category.findMany({
      include: { parent: { select: { name: true } } },
      orderBy: [{ parentId: "asc" }, { name: "asc" }],
    }),
  ]);

  if (!product) notFound();

  const specs = Array.isArray(product.specs)
    ? (product.specs as ProductSpecInput[])
    : [];

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-black text-slate-900">ویرایش محصول</h1>
        <Link href="/admin/products" className="text-xs font-bold text-slate-500 hover:text-indigo-600">
          ← بازگشت به لیست
        </Link>
      </div>
      <ProductForm
        categories={categories.map((c) => ({ id: c.id, name: c.name, parentName: c.parent?.name ?? null }))}
        initial={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          sku: product.sku,
          brand: product.brand,
          description: product.description,
          specs,
          price: product.price,
          salePrice: product.salePrice,
          stock: product.stock,
          lowStockThreshold: product.lowStockThreshold,
          categoryId: product.categoryId,
          featured: product.featured,
          active: product.active,
          images: product.images.map((i) => ({ url: i.url, alt: i.alt })),
        }}
      />
    </div>
  );
}
