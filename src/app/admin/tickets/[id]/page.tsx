import Link from "next/link";
import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { TICKET_STATUS, TICKET_DEPARTMENT, TICKET_PRIORITY, formatDateTime, toFa } from "@/lib/format";
import AdminTicketControls from "@/components/admin-ticket-reply";
import { ArrowIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function AdminTicketDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const ticket = await db.supportTicket.findUnique({
    where: { id },
    include: {
      user: { select: { id: true, name: true, email: true, phone: true } },
      order: { select: { id: true, orderNumber: true } },
      messages: {
        include: { sender: { select: { name: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!ticket) notFound();
  const st = TICKET_STATUS[ticket.status] ?? TICKET_STATUS.OPEN;
  const pr = TICKET_PRIORITY[ticket.priority] ?? TICKET_PRIORITY.NORMAL;

  return (
    <div className="space-y-5 max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link href="/admin/tickets" className="w-9 h-9 rounded-xl border border-slate-200 bg-white flex items-center justify-center hover:bg-slate-50">
            <ArrowIcon className="w-4 h-4 rotate-180" />
          </Link>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-xs font-bold text-indigo-600" dir="ltr">#{ticket.ticketNumber}</span>
              <h1 className="text-lg font-black text-slate-900">{ticket.subject}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-slate-500">
              <Link href={`/admin/users/${ticket.user.id}`} className="font-bold text-indigo-600 hover:underline">
                {ticket.user.name}
              </Link>
              <span>• {TICKET_DEPARTMENT[ticket.department]}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${pr.color}`}>{pr.label}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${st.color}`}>{st.label}</span>
              {ticket.order && (
                <Link href={`/admin/orders/${ticket.order.id}`} className="font-bold text-slate-700 hover:text-indigo-600">
                  سفارش #{toFa(ticket.order.orderNumber)}
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {ticket.messages.map((m) => (
          <div
            key={m.id}
            className={`rounded-3xl p-4 sm:p-5 border ${
              m.isAdmin ? "bg-indigo-50/70 border-indigo-200 mr-0 sm:mr-8" : "bg-white border-slate-200 ml-0 sm:ml-8"
            }`}
          >
            <div className="flex items-center justify-between text-xs mb-2">
              <span className={`font-black ${m.isAdmin ? "text-indigo-700" : "text-slate-900"}`}>
                {m.isAdmin ? `پشتیبانی (${m.sender.name})` : m.sender.name}
              </span>
              <span className="text-slate-400">{formatDateTime(m.createdAt)}</span>
            </div>
            <p className="text-sm text-slate-700 leading-7 whitespace-pre-line">{m.message}</p>
          </div>
        ))}
      </div>

      <AdminTicketControls ticketId={ticket.id} status={ticket.status} priority={ticket.priority} />
    </div>
  );
}
