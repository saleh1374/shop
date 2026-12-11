import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { TICKET_STATUS, TICKET_DEPARTMENT, TICKET_PRIORITY, formatDateTime, toFa } from "@/lib/format";
import { NewTicketForm } from "@/components/account-tickets-client";
import { TicketIcon } from "@/components/icons";
import type { TicketStatus } from "@/generated/prisma/enums";

export const dynamic = "force-dynamic";

export default async function AccountTicketsPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; orderId?: string }>;
}) {
  const session = await requireUser("/account/tickets");
  const { status, orderId } = await searchParams;
  const activeStatus = status && ["OPEN", "ANSWERED", "CLOSED"].includes(status) ? status : "ALL";

  const [tickets, orders] = await Promise.all([
    db.supportTicket.findMany({
      where: {
        userId: session.id,
        ...(activeStatus !== "ALL" ? { status: activeStatus as TicketStatus } : {}),
      },
      include: {
        order: { select: { orderNumber: true } },
        _count: { select: { messages: true } },
      },
      orderBy: { updatedAt: "desc" },
    }),
    db.order.findMany({
      where: { userId: session.id },
      select: { id: true, orderNumber: true },
      orderBy: { createdAt: "desc" },
      take: 20,
    }),
  ]);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="t-section-title t-ink">تیکت‌های پشتیبانی</h1>
          <p className="text-xs t-muted mt-0.5">گفتگوی مستقیم با تیم پشتیبانی درباره سفارش‌ها و سوالات شما</p>
        </div>
      </div>

      <NewTicketForm orders={orders} defaultOrderId={orderId ?? ""} />

      <div className="flex gap-2 overflow-x-auto pb-1">
        {[
          { key: "ALL", label: "همه تیکت‌ها" },
          { key: "OPEN", label: "در انتظار پاسخ" },
          { key: "ANSWERED", label: "پاسخ داده شده" },
          { key: "CLOSED", label: "بسته شده" },
        ].map((t) => (
          <Link
            key={t.key}
            href={t.key === "ALL" ? "/account/tickets" : `/account/tickets?status=${t.key}`}
            className={`px-3.5 py-2 t-btn text-xs font-bold whitespace-nowrap transition border ${
              activeStatus === t.key
                ? "t-brand-bg border-transparent"
                : "t-surface t-border t-muted hover:text-[var(--ink)]"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {tickets.length === 0 ? (
        <div className="t-card p-12 text-center space-y-2">
          <TicketIcon className="w-10 h-10 t-muted opacity-40 mx-auto" />
          <div className="font-bold t-ink text-sm">تیکتی یافت نشد</div>
          <p className="text-xs t-muted">اگر سوال یا مشکلی دارید، از دکمه «ثبت تیکت جدید» استفاده کنید.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((tk) => {
            const st = TICKET_STATUS[tk.status] ?? TICKET_STATUS.OPEN;
            const pr = TICKET_PRIORITY[tk.priority] ?? TICKET_PRIORITY.NORMAL;
            return (
              <Link
                key={tk.id}
                href={`/account/tickets/${tk.id}`}
                className="block t-card p-4 sm:p-5 hover:border-[var(--brand)] transition"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-xs font-bold t-brand-text" dir="ltr">
                      #{tk.ticketNumber}
                    </span>
                    <span className="font-black text-sm t-ink">{tk.subject}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`px-2 py-0.5 t-badge text-[11px] font-bold ${pr.color}`}>{pr.label}</span>
                    <span className={`px-2.5 py-0.5 t-badge text-[11px] font-bold ${st.color}`}>{st.label}</span>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-3 text-xs t-muted mt-2">
                  <span>بخش: {TICKET_DEPARTMENT[tk.department] ?? tk.department}</span>
                  {tk.order && <span>سفارش #{toFa(tk.order.orderNumber)}</span>}
                  <span>{toFa(tk._count.messages)} پیام</span>
                  <span className="mr-auto text-[11px] opacity-80">آخرین بروزرسانی: {formatDateTime(tk.updatedAt)}</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
