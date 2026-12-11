import Link from "next/link";
import { db } from "@/lib/db";
import ProductForm from "@/components/product-form";

export const dynamic = "force-dynamic";

export default async function NewProductPage() {
  const categories = await db.category.findMany({
    include: { parent: { select: { name: true } } },
    orderBy: [{ parentId: "asc" }, { name: "asc" }],
  });

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-black text-slate-900">افزودن محصول جدید</h1>
        <Link href="/admin/products" className="text-xs font-bold text-slate-500 hover:text-indigo-600">
          ← بازگشت به لیست
        </Link>
      </div>
      <ProductForm
        categories={categories.map((c) => ({ id: c.id, name: c.name, parentName: c.parent?.name ?? null }))}
      />
    </div>
  );
}
