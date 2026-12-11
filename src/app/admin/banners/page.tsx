import { db } from "@/lib/db";
import AdminBannersClient from "@/components/admin-banners-client";

export const dynamic = "force-dynamic";

export default async function AdminBannersPage() {
  const banners = await db.banner.findMany({
    orderBy: [{ position: "asc" }, { sortOrder: "asc" }],
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-slate-900">مدیریت بنرهای صفحه اصلی</h1>
        <p className="text-xs text-slate-500 mt-0.5">شخصی‌سازی بنر اصلی، بنرهای میانی و جشنواره‌های تخفیف صفحه اول</p>
      </div>
      <AdminBannersClient banners={banners} />
    </div>
  );
}
