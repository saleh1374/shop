import { db } from "@/lib/db";
import { sendEmail, orderConfirmationHtml, orderStatusHtml } from "@/lib/email";

export async function notify(
  userId: string,
  title: string,
  message: string,
  type = "INFO",
  orderId: string | null = null
) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: {
      email: true,
      name: true,
      emailNotifications: true,
      orderNotifications: true,
      promoNotifications: true,
    },
  });
  if (!user) return;
  if (type === "PROMO" && !user.promoNotifications) return;

  await db.notification.create({ data: { userId, title, message, type, orderId } });

  if (orderId && (type === "STATUS" || type === "ORDER") && user.emailNotifications && user.orderNotifications) {
    try {
      const order = await db.order.findUnique({
        where: { id: orderId },
        select: { orderNumber: true, status: true, total: true, trackingCode: true },
      });
      if (order) {
        const subject = type === "ORDER" ? `ثبت سفارش #${order.orderNumber}` : `تغییر وضعیت سفارش #${order.orderNumber}`;
        const html =
          type === "ORDER"
            ? orderConfirmationHtml(user.name, order.orderNumber, order.total)
            : orderStatusHtml(user.name, order.orderNumber, order.status, order.trackingCode);
        await sendEmail(user.email, subject, html);
      }
    } catch (e) {
      console.error("[notify] failed to send email:", e);
    }
  }
}

export async function notifyAdmins(title: string, message: string, type = "INFO", orderId: string | null = null) {
  const admins = await db.user.findMany({ where: { role: "ADMIN", isBanned: false }, select: { id: true } });
  if (admins.length > 0) {
    await db.notification.createMany({
      data: admins.map((a) => ({ userId: a.id, title, message, type, orderId })),
    });
  }
}
