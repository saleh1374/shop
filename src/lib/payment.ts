// ============================================================
// سرویس پرداخت امن فروشگاه:
// 1. درگاه آنلاین واقعی زرین‌پال (REST v4 + تایید سمت سرور)
// 2. کارت‌به‌کارت با ثبت کد پیگیری و تایید دستی مدیر (بدون تایید خودکار)
// 3. قفل کامل پرداخت آزمایشی (پیش‌فرض خاموش تا هیچ‌کس رایگان سفارش نگیرد)
// ============================================================

import { getSettings, setting } from "@/lib/settings";

export interface PaymentConfig {
  zarinpalMerchant: string;
  zarinpalEnabled: boolean;
  zarinpalSandbox: boolean;
  cardToCardEnabled: boolean;
  bankCardNumber: string;
  bankCardOwner: string;
  bankName: string;
  codEnabled: boolean;
  allowTestPayment: boolean;
}

export function isValidZarinpalMerchant(merchant: string): boolean {
  const m = merchant.trim();
  return /^[0-9a-fA-F-]{36}$/.test(m);
}

export function resolvePaymentConfig(s: Record<string, string>): PaymentConfig {
  const zarinpalMerchant = setting(s, "zarinpal_merchant", "").trim();
  const zarinpalEnabled = isValidZarinpalMerchant(zarinpalMerchant);
  const zarinpalSandbox = setting(s, "zarinpal_sandbox", "false") === "true";

  const bankCardNumber = setting(s, "bank_card_number", "").trim();
  const bankCardOwner = setting(s, "bank_card_owner", "").trim();
  const bankName = setting(s, "bank_name", "").trim();
  const cardToCardEnabled =
    setting(s, "card_to_card_enabled", "false") === "true" && bankCardNumber.replace(/\D/g, "").length >= 16;

  // هر دو گزینه بدون پرداخت پیش‌پرداخت به‌صورت پیش‌فرض خاموش هستند
  const codEnabled = setting(s, "cod_enabled", "false") === "true";
  const allowTestPayment = setting(s, "allow_test_payment", "false") === "true";

  return {
    zarinpalMerchant,
    zarinpalEnabled,
    zarinpalSandbox,
    cardToCardEnabled,
    bankCardNumber,
    bankCardOwner,
    bankName,
    codEnabled,
    allowTestPayment,
  };
}

export async function getPaymentSettings(): Promise<PaymentConfig> {
  const s = await getSettings();
  return resolvePaymentConfig(s);
}

export async function requestZarinpalPayment(input: {
  merchantId: string;
  sandbox: boolean;
  amountToman: number;
  description: string;
  callbackUrl: string;
  mobile?: string | null;
  email?: string | null;
}): Promise<{ ok: true; authority: string; payUrl: string } | { ok: false; error: string }> {
  const host = input.sandbox ? "https://sandbox.zarinpal.com" : "https://payment.zarinpal.com";
  const amountRial = Math.round(input.amountToman * 10);
  if (amountRial < 1000) {
    return { ok: false, error: "مبلغ سفارش کمتر از حداقل مجاز درگاه بانکی است" };
  }

  try {
    const res = await fetch(`${host}/pg/v4/payment/request.json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        merchant_id: input.merchantId,
        amount: amountRial,
        currency: "IRR",
        description: input.description,
        callback_url: input.callbackUrl,
        metadata: {
          ...(input.mobile ? { mobile: input.mobile } : {}),
          ...(input.email ? { email: input.email } : {}),
        },
      }),
      cache: "no-store",
    });

    const json = (await res.json()) as {
      data?: { code?: number; authority?: string; message?: string };
      errors?: { code?: number; message?: string };
    };

    if (json.data?.code === 100 && json.data.authority) {
      return {
        ok: true,
        authority: json.data.authority,
        payUrl: `${host}/pg/StartPay/${json.data.authority}`,
      };
    }

    return {
      ok: false,
      error: json.errors?.message || json.data?.message || "خطا در اتصال به درگاه پرداخت زرین‌پال",
    };
  } catch {
    return { ok: false, error: "امکان برقراری ارتباط با سرور زرین‌پال وجود ندارد. لطفاً دوباره تلاش کنید." };
  }
}

export async function verifyZarinpalPayment(input: {
  merchantId: string;
  sandbox: boolean;
  authority: string;
  amountToman: number;
}): Promise<{ ok: true; refId: string; cardPan?: string } | { ok: false; error: string }> {
  const host = input.sandbox ? "https://sandbox.zarinpal.com" : "https://payment.zarinpal.com";
  const amountRial = Math.round(input.amountToman * 10);

  try {
    const res = await fetch(`${host}/pg/v4/payment/verify.json`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify({
        merchant_id: input.merchantId,
        amount: amountRial,
        authority: input.authority,
      }),
      cache: "no-store",
    });

    const json = (await res.json()) as {
      data?: { code?: number; ref_id?: number | string; card_pan?: string; message?: string };
      errors?: { code?: number; message?: string };
    };

    // کد 100 = تراکنش موفق جدید | کد 101 = تراکنش قبلاً تایید شده
    if ((json.data?.code === 100 || json.data?.code === 101) && json.data.ref_id) {
      return {
        ok: true,
        refId: String(json.data.ref_id),
        cardPan: json.data.card_pan,
      };
    }

    return {
      ok: false,
      error: json.errors?.message || json.data?.message || "تراکنش توسط بانک تایید نشد",
    };
  } catch {
    return { ok: false, error: "خطا در تایید نهایی تراکنش با سرور بانک" };
  }
}

export function formatBankCard(card: string): string {
  const digits = card.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 - ");
}
