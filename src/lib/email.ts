import nodemailer from "nodemailer";
import { getSettings, setting, getSafeBaseUrl } from "@/lib/settings";

let _transporter: nodemailer.Transporter | null = null;

export function resetEmailCache() {
  _transporter = null;
}

export function escapeHtml(str: string): string {
  return str
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

async function getTransporter() {
  if (_transporter) return _transporter;
  const s = await getSettings();
  const host = setting(s, "smtp_host", process.env.SMTP_HOST || "");
  const port = Number(setting(s, "smtp_port", process.env.SMTP_PORT || "465"));
  const user = setting(s, "smtp_user", process.env.SMTP_USER || "");
  const pass = setting(s, "smtp_pass", process.env.SMTP_PASS || "");
  if (!host || !user || !pass) return null;
  _transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
  });
  return _transporter;
}

export async function sendEmail(to: string, subject: string, html: string) {
  const transporter = await getTransporter();
  if (!transporter) {
    console.warn("[email] SMTP not configured, skipping email");
    return false;
  }
  const s = await getSettings();
  const storeName = setting(s, "store_name", "فروشگاه");
  const fromEmail = setting(s, "store_email", setting(s, "smtp_user", "noreply@shop.ir"));
  const from = `"${storeName.replace(/"/g, "")}" <${fromEmail}>`;
  await transporter.sendMail({ from, to, subject: `${subject} | ${storeName}`, html });
  return true;
}

export async function resetPasswordEmailHtml(name: string, token: string): Promise<string> {
  const s = await getSettings();
  const baseUrl = getSafeBaseUrl(s);
  const resetUrl = `${baseUrl}/account/reset-password?token=${encodeURIComponent(token)}`;
  const safeName = escapeHtml(name);
  const safeToken = escapeHtml(token);
  return `
    <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: #f8fafc; border-radius: 16px; padding: 32px; border: 1px solid #e2e8f0;">
        <h2 style="color: #1e293b; margin-bottom: 16px;">بازیابی رمز عبور</h2>
        <p style="color: #475569; line-height: 1.8; font-size: 14px;">
          سلام <strong>${safeName}</strong>،
        </p>
        <p style="color: #475569; line-height: 1.8; font-size: 14px;">
          برای تغییر رمز عبور خود، روی دکمه زیر کلیک کنید یا کد بازیابی را در صفحه بازیابی وارد کنید:
        </p>
        <div style="text-align: center; margin: 20px 0;">
          <a href="${resetUrl}" style="display: inline-block; background: #4f46e5; color: #fff; text-decoration: none; padding: 12px 28px; border-radius: 10px; font-weight: bold; font-size: 14px;">تغییر رمز عبور</a>
        </div>
        <div style="background: white; border: 2px dashed #6366f1; border-radius: 12px; padding: 16px; text-align: center; margin: 16px 0;">
          <span style="font-size: 20px; font-weight: bold; color: #6366f1; letter-spacing: 2px; direction: ltr;">${safeToken}</span>
        </div>
        <p style="color: #94a3b8; font-size: 12px; line-height: 1.8;">
          این لینک و کد تا ۱۵ دقیقه معتبر هستند. اگر درخواست بازیابی رمز نداده‌اید، این ایمیل را نادیده بگیرید.
        </p>
      </div>
    </div>
  `;
}

export function orderConfirmationHtml(name: string, orderNumber: string, total: number): string {
  const safeName = escapeHtml(name);
  const safeOrder = escapeHtml(orderNumber);
  return `
    <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: #f8fafc; border-radius: 16px; padding: 32px; border: 1px solid #e2e8f0;">
        <h2 style="color: #1e293b; margin-bottom: 16px;">ثبت سفارش موفق ✅</h2>
        <p style="color: #475569; line-height: 1.8; font-size: 14px;">
          سلام <strong>${safeName}</strong>،
        </p>
        <p style="color: #475569; line-height: 1.8; font-size: 14px;">
          سفارش شما با شماره <strong>#${safeOrder}</strong> ثبت شد.
        </p>
        <div style="background: white; border-radius: 12px; padding: 16px; margin: 16px 0;">
          <p style="color: #475569; font-size: 14px; margin: 4px 0;">شماره سفارش: <strong>#${safeOrder}</strong></p>
          <p style="color: #475569; font-size: 14px; margin: 4px 0;">مبلغ کل: <strong>${total.toLocaleString("fa-IR")} تومان</strong></p>
        </div>
      </div>
    </div>
  `;
}

export function orderStatusHtml(name: string, orderNumber: string, status: string, trackingCode?: string | null): string {
  const safeName = escapeHtml(name);
  const safeOrder = escapeHtml(orderNumber);
  const statusMap: Record<string, string> = {
    PAID: "پرداخت شده ✅",
    SHIPPED: "ارسال شده 🚚",
    DELIVERED: "تحویل شده ✅",
    CANCELLED: "لغو شده ❌",
  };
  return `
    <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: #f8fafc; border-radius: 16px; padding: 32px; border: 1px solid #e2e8f0;">
        <h2 style="color: #1e293b; margin-bottom: 16px;">تغییر وضعیت سفارش</h2>
        <p style="color: #475569; line-height: 1.8; font-size: 14px;">
          سلام <strong>${safeName}</strong>،
        </p>
        <p style="color: #475569; line-height: 1.8; font-size: 14px;">
          وضعیت سفارش <strong>#${safeOrder}</strong> به <strong>${statusMap[status] ?? escapeHtml(status)}</strong> تغییر کرد.
        </p>
        ${trackingCode ? `<p style="color: #4f46e5; font-size: 14px; font-weight: bold;">کد رهگیری مرسوله: <span dir="ltr">${escapeHtml(trackingCode)}</span></p>` : ""}
      </div>
    </div>
  `;
}

export function ticketReplyHtml(name: string, ticketNumber: string, subject: string, reply: string): string {
  return `
    <div dir="rtl" style="font-family: Tahoma, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px;">
      <div style="background: #f8fafc; border-radius: 16px; padding: 32px; border: 1px solid #e2e8f0;">
        <h2 style="color: #1e293b; margin-bottom: 16px;">پاسخ جدید به تیکت #${escapeHtml(ticketNumber)}</h2>
        <p style="color: #475569; font-size: 14px;">سلام <strong>${escapeHtml(name)}</strong>،</p>
        <p style="color: #475569; font-size: 14px;">پشتیبانی به تیکت «${escapeHtml(subject)}» پاسخ داد:</p>
        <div style="background: white; border-radius: 12px; padding: 16px; margin: 16px 0; color: #334155; font-size: 14px; line-height: 1.8;">
          ${escapeHtml(reply).replace(/\n/g, "<br/>")}
        </div>
      </div>
    </div>
  `;
}
