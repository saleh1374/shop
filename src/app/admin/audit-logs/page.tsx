import Link from "next/link";
import { db } from "@/lib/db";
import { toFa, formatDateTime } from "@/lib/format";

export const dynamic = "force-dynamic";

const ENTITIES = ["ALL", "PRODUCT", "ORDER", "USER", "CATEGORY", "DISCOUNT", "TICKET", "BANNER", "SETTINGS", "NOTIFICATION"];

export default async function AdminAuditLogsPage({
  searchParams,
}: {
  searchParams: Promise<{ entity?: string; page?: string }>;
}) {
  const sp = await searchParams;
  const entity = sp.entity && ENTITIES.includes(sp.entity) ? sp.entity : "ALL";
  const page = Math.max(1, Number(sp.page) || 1);
  const perPage = 25;

  const where = entity !== "ALL" ? { entityType: entity } : {};
  const [logs, total] = await Promise.all([
    db.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * perPage,
      take: perPage,
    }),
    db.auditLog.count({ where }),
  ]);

  const pages = Math.max(1, Math.ceil(total / perPage));

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-slate-900">لاگ فعالیت‌های مدیریت ({toFa(total)})</h1>
        <p className="text-xs text-slate-500 mt-0.5">ثبت دقیق تمام تغییرات انجام‌شده روی محصولات، سفارش‌ها، کاربران و تنظیمات</p>
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {ENTITIES.map((e) => (
          <Link
            key={e}
            href={e === "ALL" ? "/admin/audit-logs" : `/admin/audit-logs?entity=${e}`}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap ${
              entity === e ? "bg-indigo-600 text-white" : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            {e === "ALL" ? "همه" : e}
          </Link>
        ))}
      </div>

      <div className="bg-white rounded-3xl border border-slate-200 overflow-x-auto">
        <table className="w-full text-xs">
          <thead>
            <tr className="border-b border-slate-100 bg-slate-50 text-slate-500">
              <th className="p-3.5 text-right">تاریخ و ساعت</th>
              <th className="p-3.5 text-right">انجام‌دهنده</th>
              <th className="p-3.5 text-center">بخش</th>
              <th className="p-3.5 text-center">عملیات</th>
              <th className="p-3.5 text-right">جزئیات</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {logs.map((l) => (
              <tr key={l.id} className="hover:bg-slate-50/70">
                <td className="p-3.5 text-slate-500 whitespace-nowrap">{formatDateTime(l.createdAt)}</td>
                <td className="p-3.5 font-bold text-slate-900 whitespace-nowrap">{l.actorName}</td>
                <td className="p-3.5 text-center">
                  <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-mono text-[10px] font-bold">{l.entityType}</span>
                </td>
                <td className="p-3.5 text-center">
                  <span className="px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-mono text-[10px] font-bold">{l.action}</span>
                </td>
                <td className="p-3.5 text-slate-700">{l.details ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pages > 1 && (
        <div className="flex items-center justify-center gap-2">
          {page > 1 && (
            <Link href={`/admin/audit-logs?entity=${entity}&page=${page - 1}`} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold">
              قبلی
            </Link>
          )}
          <span className="text-xs font-bold text-slate-500">صفحه {toFa(page)} از {toFa(pages)}</span>
          {page < pages && (
            <Link href={`/admin/audit-logs?entity=${entity}&page=${page + 1}`} className="px-3.5 py-2 rounded-xl border border-slate-200 bg-white text-xs font-bold">
              بعدی
            </Link>
          )}
        </div>
      )}
    </div>
  );
}
