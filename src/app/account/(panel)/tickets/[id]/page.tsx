import Link from "next/link";
import { notFound } from "next/navigation";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { TICKET_STATUS, TICKET_DEPARTMENT, TICKET_PRIORITY, formatDateTime, toFa } from "@/lib/format";
import { TicketReplyBox } from "@/components/account-tickets-client";
import { ArrowIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function AccountTicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await requireUser("/account/tickets");
  const { id } = await params;

  const ticket = await db.supportTicket.findFirst({
    where: { id, userId: session.id },
    include: {
      order: { select: { id: true, orderNumber: true } },
      messages: {
        include: { sender: { select: { name: true, role: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!ticket) notFound();

  const st = TICKET_STATUS[ticket.status] ?? TICKET_STATUS.OPEN;
  const pr = TICKET_PRIORITY[ticket.priority] ?? TICKET_PRIORITY.NORMAL;

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/account/tickets"
            className="w-9 h-9 t-btn border t-border t-surface t-ink flex items-center justify-center hover:bg-[var(--surface-alt)] transition"
          >
            <ArrowIcon className="w-4 h-4 rotate-180" />
          </Link>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold t-brand-text" dir="ltr">
                #{ticket.ticketNumber}
              </span>
              <h1 className="text-lg font-black t-ink">{ticket.subject}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs t-muted">
              <span>{TICKET_DEPARTMENT[ticket.department]}</span>
              <span className={`px-2 py-0.5 t-badge text-[11px] font-bold ${pr.color}`}>اولویت {pr.label}</span>
              <span className={`px-2 py-0.5 t-badge text-[11px] font-bold ${st.color}`}>{st.label}</span>
              {ticket.order && (
                <Link href={`/account/orders/${ticket.order.id}`} className="t-brand-text font-bold hover:underline">
                  سفارش #{toFa(ticket.order.orderNumber)}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* پیام‌ها */}
      <div className="space-y-3">
        {ticket.messages.map((m) => (
          <div
            key={m.id}
            className={`t-card p-4 sm:p-5 ${
              m.isAdmin ? "t-accent-soft mr-0 sm:mr-8" : "ml-0 sm:ml-8"
            }`}
            style={m.isAdmin ? { borderColor: "var(--brand)" } : undefined}
          >
            <div className="flex items-center justify-between gap-2 text-xs mb-2">
              <span className={`font-black ${m.isAdmin ? "t-brand-text" : "t-ink"}`}>
                {m.isAdmin ? `پشتیبانی (${m.sender.name})` : "شما"}
              </span>
              <span className="t-muted">{formatDateTime(m.createdAt)}</span>
            </div>
            <p className="text-sm t-ink leading-7 whitespace-pre-line">{m.message}</p>
          </div>
        ))}
      </div>

      <TicketReplyBox ticketId={ticket.id} status={ticket.status} />
    </div>
  );
}
