const FA_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toFa(num: number | string): string {
  return String(num).replace(/[0-9]/g, (d) => FA_DIGITS[+d]);
}

export function toEnDigits(input: string): string {
  return input
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

export function safeRedirectPath(path: string | null | undefined, fallback = "/account"): string {
  if (!path) return fallback;
  const trimmed = path.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("//") || trimmed.includes("\\")) {
    return fallback;
  }
  return trimmed;
}

export function toToman(num: number | null | undefined): string {
  return toFa(Number(num ?? 0).toLocaleString("en-US")) + " تومان";
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "Asia/Tehran",
  }).format(new Date(date));
}

export function formatDateTime(date: Date | string): string {
  return new Intl.DateTimeFormat("fa-IR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    timeZone: "Asia/Tehran",
  }).format(new Date(date));
}

export function tehranDateKey(date: Date | string): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "Asia/Tehran",
  }).formatToParts(new Date(date));
  const y = parts.find((p) => p.type === "year")?.value ?? "1970";
  const m = parts.find((p) => p.type === "month")?.value ?? "01";
  const d = parts.find((p) => p.type === "day")?.value ?? "01";
  return `${y}-${m}-${d}`;
}

export function tehranStartOfDay(offsetDays = 0): Date {
  const now = new Date();
  const key = tehranDateKey(new Date(now.getTime() + offsetDays * 86_400_000));
  return new Date(`${key}T00:00:00+03:30`);
}

const PERSIAN_CHARS_TO_SKIP = /[^آ-یa-z0-9\s-]/g;

export function toSlug(input: string): string {
  return toEnDigits(input)
    .trim()
    .toLowerCase()
    .replace(PERSIAN_CHARS_TO_SKIP, "")
    .replace(/[\s]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export const ORDER_STATUS: Record<string, { label: string; color: string }> = {
  PENDING: { label: "در انتظار پرداخت", color: "bg-amber-100 text-amber-800" },
  PAID: { label: "پرداخت شده", color: "bg-blue-100 text-blue-800" },
  SHIPPED: { label: "ارسال شده", color: "bg-indigo-100 text-indigo-800" },
  DELIVERED: { label: "تحویل شده", color: "bg-emerald-100 text-emerald-800" },
  CANCELLED: { label: "لغو شده", color: "bg-red-100 text-red-800" },
};

export function orderStatusLabel(status: string) {
  return ORDER_STATUS[status] ?? { label: status, color: "bg-gray-100 text-gray-700" };
}

export const TICKET_STATUS: Record<string, { label: string; color: string }> = {
  OPEN: { label: "باز (در انتظار پاسخ)", color: "bg-amber-100 text-amber-800" },
  ANSWERED: { label: "پاسخ داده شده", color: "bg-emerald-100 text-emerald-800" },
  CLOSED: { label: "بسته شده", color: "bg-slate-200 text-slate-700" },
};

export const TICKET_DEPARTMENT: Record<string, string> = {
  ORDER: "پیگیری سفارش",
  PAYMENT: "پرداخت و مالی",
  TECHNICAL: "پشتیبانی فنی",
  OTHER: "سایر موارد",
};

export const TICKET_PRIORITY: Record<string, { label: string; color: string }> = {
  LOW: { label: "کم", color: "bg-slate-100 text-slate-600" },
  NORMAL: { label: "عادی", color: "bg-blue-50 text-blue-700" },
  HIGH: { label: "فوری", color: "bg-red-100 text-red-700" },
};
