import { db } from "@/lib/db";
import CategoryManager from "@/components/category-manager";

export const dynamic = "force-dynamic";

export default async function AdminCategoriesPage() {
  const categories = await db.category.findMany({
    include: { _count: { select: { products: true, children: true } } },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });

  const nodes = categories.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    image: c.image,
    parentId: c.parentId,
    sortOrder: c.sortOrder,
    productsCount: c._count.products,
    childrenCount: c._count.children,
  }));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-slate-900">مدیریت دسته‌بندی‌ها</h1>
        <p className="text-xs text-slate-500 mt-0.5">ایجاد، ویرایش کامل درخت دسته‌بندی‌ها، تصویر و ترتیب نمایش</p>
      </div>
      <CategoryManager categories={nodes} />
    </div>
  );
}
