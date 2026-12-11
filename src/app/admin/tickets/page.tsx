import Link from "next/link";
import { db } from "@/lib/db";
import { TICKET_STATUS, TICKET_DEPARTMENT, TICKET_PRIORITY, formatDateTime, toFa } from "@/lib/format";
import { TicketIcon } from "@/components/icons";
import type { TicketStatus } from "@/generated/prisma/enums";

export const dynamic = "force-dynamic";

export default async function AdminTicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  const { status } = await searchParams;
  const activeStatus = status && ["OPEN", "ANSWERED", "CLOSED"].includes(status) ? status : "ALL";

  const [tickets, groups] = await Promise.all([
    db.supportTicket.findMany({
      where: activeStatus !== "ALL" ? { status: activeStatus as TicketStatus } : {},
      include: {
        user: { select: { id: true, name: true, email: true } },
        order: { select: { orderNumber: true } },
        _count: { select: { messages: true } },
      },
      orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
      take: 60,
    }),
    db.supportTicket.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);

  const map = Object.fromEntries(groups.map((g) => [g.status, g._count._all]));
  const total = groups.reduce((s, g) => s + g._count._all, 0);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-slate-900">تیکت‌های پشتیبانی ({toFa(total)})</h1>
        <p className="text-xs text-slate-500 mt-0.5">پاسخگویی سریع به درخواست‌ها و سوالات مشتریان</p>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { key: "ALL", label: "همه", count: total },
          { key: "OPEN", label: "باز (منتظر پاسخ)", count: map.OPEN ?? 0 },
          { key: "ANSWERED", label: "پاسخ داده شده", count: map.ANSWERED ?? 0 },
          { key: "CLOSED", label: "بسته شده", count: map.CLOSED ?? 0 },
        ].map((t) => (
          <Link
            key={t.key}
            href={t.key === "ALL" ? "/admin/tickets" : `/admin/tickets?status=${t.key}`}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap ${
              activeStatus === t.key ? "bg-indigo-600 text-white" : "bg-white border border-slate-200 text-slate-600"
            }`}
          >
            {t.label} ({toFa(t.count)})
          </Link>
        ))}
      </div>

      {tickets.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
          <TicketIcon className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="font-bold text-slate-600 text-sm">تیکتی با این وضعیت وجود ندارد</div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {tickets.map((tk) => {
            const st = TICKET_STATUS[tk.status] ?? TICKET_STATUS.OPEN;
            const pr = TICKET_PRIORITY[tk.priority] ?? TICKET_PRIORITY.NORMAL;
            return (
              <Link
                key={tk.id}
                href={`/admin/tickets/${tk.id}`}
                className="block bg-white rounded-2xl border border-slate-200 p-4 hover:border-indigo-300 transition"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold text-indigo-600" dir="ltr">#{tk.ticketNumber}</span>
                    <span className="font-black text-sm text-slate-900">{tk.subject}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${pr.color}`}>{pr.label}</span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${st.color}`}>{st.label}</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500 mt-2">
                  <span>مشتری: <strong className="text-slate-700">{tk.user.name}</strong></span>
                  <span>بخش: {TICKET_DEPARTMENT[tk.department]}</span>
                  {tk.order && <span>سفارش #{toFa(tk.order.orderNumber)}</span>}
                  <span>{toFa(tk._count.messages)} پیام</span>
                  <span className="mr-auto text-[11px] text-slate-400">{formatDateTime(tk.updatedAt)}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
