import { db } from "@/lib/db";
import { toFa } from "@/lib/format";
import AdminMessagesClient from "@/components/admin-messages-client";
import { MailIcon } from "@/components/icons";

export const dynamic = "force-dynamic";

export default async function AdminMessagesPage() {
  const messages = await db.contactMessage.findMany({
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    take: 60,
  });

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-slate-900">پیام‌های تماس با ما ({toFa(messages.length)})</h1>
        <p className="text-xs text-slate-500 mt-0.5">پیام‌های ارسالی کاربران و بازدیدکنندگان از صفحه /contact</p>
      </div>

      {messages.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center space-y-2">
          <MailIcon className="w-10 h-10 text-slate-300 mx-auto" />
          <div className="font-bold text-slate-600 text-sm">هنوز پیامی دریافت نشده است</div>
        </div>
      ) : (
        <AdminMessagesClient
          messages={messages.map((m) => ({
            ...m,
            createdAt: m.createdAt.toISOString(),
          }))}
        />
      )}
    </div>
  );
}
