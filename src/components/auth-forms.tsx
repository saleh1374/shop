"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import {
  loginUser,
  registerUser,
  resetPasswordRequest,
  resetPasswordConfirm,
  requestPhoneOtp,
  verifyPhoneOtp,
} from "@/app/actions";
import {
  EyeIcon,
  EyeOffIcon,
  KeyIcon,
  PhoneIcon,
  MailIcon,
  UserIcon,
  ShieldIcon,
  TruckIcon,
  SparklesIcon,
  CheckIcon,
  ArrowIcon,
} from "@/components/icons";
import { toFa, toToman } from "@/lib/format";

export type AuthShowcaseProduct = {
  id: string;
  name: string;
  slug: string;
  price: number;
  discountPct: number;
  image: string;
};

const OAUTH_ERRORS: Record<string, string> = {
  google_auth_failed: "ورود با گوگل ناموفق بود. لطفاً دوباره امتحان کنید.",
  email_not_verified: "ایمیل حساب گوگل شما تایید نشده است.",
  account_banned: "حساب کاربری شما مسدود شده است. با پشتیبانی تماس بگیرید.",
  google_not_configured: "ورود با گوگل هنوز در تنظیمات مدیریت پیکربندی نشده است.",
};

function GoogleIcon() {
  return (
    <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#34A853"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
      />
      <path
        fill="#FBBC05"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
      />
      <path
        fill="#EA4335"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
      />
    </svg>
  );
}

function GoogleButton({
  href,
  label,
  configured,
  onUnconfiguredClick,
}: {
  href: string;
  label: string;
  configured: boolean;
  onUnconfiguredClick: () => void;
}) {
  const cls =
    "group relative flex items-center justify-between gap-3 w-full h-12 px-4 rounded-2xl border t-border t-surface hover:border-[var(--brand)] hover:shadow-md t-ink font-bold text-xs sm:text-sm transition-all duration-200";
  const inner = (
    <>
      <span className="flex items-center gap-2.5 min-w-0">
        <span className="w-8 h-8 rounded-xl t-surface-alt border t-border flex items-center justify-center shrink-0 group-hover:scale-105 transition">
          <GoogleIcon />
        </span>
        <span className="truncate">{label}</span>
      </span>
      <span className="text-[10px] font-extrabold t-accent-soft t-brand-text px-2 py-0.5 rounded-lg shrink-0">
        یک‌کلیکی
      </span>
    </>
  );

  if (configured) {
    return (
      <a href={href} className={cls}>
        {inner}
      </a>
    );
  }
  return (
    <button type="button" onClick={onUnconfiguredClick} className={cls}>
      {inner}
    </button>
  );
}

function AuthShell({
  storeName,
  storeTagline,
  logoUrl,
  productCount = 0,
  showcaseProducts = [],
  children,
}: {
  storeName: string;
  storeTagline?: string;
  logoUrl?: string;
  productCount?: number;
  showcaseProducts?: AuthShowcaseProduct[];
  children: React.ReactNode;
}) {
  const topProducts = showcaseProducts.slice(0, 3);

  return (
    <div className="relative overflow-hidden py-7 sm:py-12 px-4">
      {/* پس‌زمینه اتمسفریک با هاله رنگ برند و بافت نقطه‌ای لطیف */}
      <div
        className="pointer-events-none absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(color-mix(in srgb, var(--brand) 16%, transparent) 1px, transparent 1px)",
          backgroundSize: "24px 24px",
        }}
      />
      <div
        className="pointer-events-none absolute -top-28 right-1/4 w-96 h-96 rounded-full opacity-20 blur-3xl"
        style={{ background: "var(--brand)" }}
      />
      <div
        className="pointer-events-none absolute -bottom-28 left-1/4 w-96 h-96 rounded-full opacity-15 blur-3xl"
        style={{ backgroundColor: "var(--brand)" }}
      />

      <div className="relative max-w-5xl mx-auto">
        <div className="t-surface border t-border rounded-[2rem] shadow-[0_24px_70px_-24px_rgba(15,23,42,0.25)] overflow-hidden grid grid-cols-1 lg:grid-cols-12 p-2.5 sm:p-3 gap-3">
          {/* پنل ویترین فروشگاهی (دسکتاپ: ستون راست) */}
          <div
            className="hidden lg:flex lg:col-span-6 rounded-[1.5rem] p-7 xl:p-8 text-white relative overflow-hidden flex-col justify-between"
            style={{
              backgroundColor: "var(--brand)",
              backgroundImage:
                "radial-gradient(circle at 18% 15%, rgba(255,255,255,0.22) 0%, transparent 45%), linear-gradient(145deg, var(--brand) 0%, color-mix(in srgb, var(--brand) 58%, #090d16) 100%)",
            }}
          >
            {/* حلقه‌های نوری دکوراتیو */}
            <div className="pointer-events-none absolute -top-20 -left-20 w-72 h-72 rounded-full border border-white/15" />
            <div className="pointer-events-none absolute -top-10 -left-10 w-52 h-52 rounded-full border border-white/10" />
            <div className="pointer-events-none absolute -bottom-24 -right-24 w-80 h-80 rounded-full bg-black/25 blur-3xl" />

            {/* هدر برند */}
            <div className="relative flex items-center justify-between gap-3">
              <Link href="/" className="inline-flex items-center gap-3 group">
                {logoUrl ? (
                  <div className="w-12 h-12 rounded-2xl bg-white p-1.5 flex items-center justify-center shadow-lg group-hover:scale-105 transition">
                    <Image
                      src={logoUrl}
                      alt={storeName}
                      width={40}
                      height={40}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-12 h-12 rounded-2xl bg-white/20 backdrop-blur-md border border-white/25 flex items-center justify-center font-black text-xl shadow-md">
                    {storeName.charAt(0)}
                  </div>
                )}
                <div>
                  <div className="font-black text-xl tracking-tight leading-tight">{storeName}</div>
                  {storeTagline && <div className="text-[11px] text-white/80 mt-0.5">{storeTagline}</div>}
                </div>
              </Link>

              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/20 text-[11px] font-bold">
                <SparklesIcon className="w-3.5 h-3.5" />
                خرید هوشمند
              </span>
            </div>

            {/* تیتر ادیتوریال + ویترین محصولات واقعی فروشگاه */}
            <div className="relative my-6 space-y-5">
              <div className="space-y-2">
                <h2 className="text-2xl xl:text-[1.7rem] font-black leading-snug">
                  تجربه خریدی متفاوت، سریع و همیشه در دسترس
                </h2>
                <p className="text-xs text-white/80 leading-6 max-w-md">
                  با یک بار عضویت ساده، سفارش‌هایت را لحظه‌ای پیگیری کن، آدرس‌هایت خودکار ذخیره می‌شوند و از تخفیف‌های ویژه زودتر باخبر شو.
                </p>
              </div>

              {topProducts.length > 0 && (
                <div className="space-y-2.5 pt-1">
                  <div className="flex items-center justify-between text-[11px] text-white/75 font-bold px-1">
                    <span>منتخب‌های محبوب {storeName}</span>
                    <Link href="/products" className="text-white hover:underline">
                      مشاهده فروشگاه ←
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    {topProducts.map((item) => (
                      <Link
                        key={item.id}
                        href={`/products/${item.slug}`}
                        className="group bg-white/12 hover:bg-white/18 backdrop-blur-md border border-white/20 rounded-2xl p-2 transition-all duration-300 hover:-translate-y-1 flex flex-col"
                      >
                        <div className="relative aspect-square rounded-xl overflow-hidden bg-white/90 mb-2">
                          <Image
                            src={item.image}
                            alt={item.name}
                            fill
                            sizes="130px"
                            className="object-cover group-hover:scale-105 transition duration-500"
                          />
                          {item.discountPct > 0 && (
                            <span className="absolute top-1.5 right-1.5 bg-rose-600 text-white text-[9px] font-black px-1.5 py-0.5 rounded-md shadow-xs">
                              {toFa(item.discountPct)}٪−
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-bold text-white line-clamp-1">{item.name}</div>
                        <div className="text-[10px] font-extrabold text-white/85 mt-0.5 truncate">
                          {toToman(item.price)}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* نوار آمار و ضمانت شیشه‌ای در پایین پنل */}
            <div className="relative grid grid-cols-3 gap-2 bg-black/20 backdrop-blur-md border border-white/15 rounded-2xl p-3">
              <div className="text-center border-l border-white/15 pl-2">
                <div className="text-sm font-black flex items-center justify-center gap-1">
                  <CheckIcon className="w-3.5 h-3.5 text-emerald-300" />
                  {productCount > 0 ? `+${toFa(productCount)}` : "منتخب"}
                </div>
                <div className="text-[10px] text-white/75 mt-0.5">کالای فعال و اصیل</div>
              </div>
              <div className="text-center border-l border-white/15 pl-2">
                <div className="text-sm font-black flex items-center justify-center gap-1">
                  <TruckIcon className="w-3.5 h-3.5 text-sky-300" />
                  سریع
                </div>
                <div className="text-[10px] text-white/75 mt-0.5">ارسال سراسری</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-black flex items-center justify-center gap-1">
                  <ShieldIcon className="w-3.5 h-3.5 text-amber-300" />
                  ۷ روز
                </div>
                <div className="text-[10px] text-white/75 mt-0.5">ضمانت بازگشت</div>
              </div>
            </div>
          </div>

          {/* پنل فرم + هدر تصویری جمع‌وجور برای موبایل */}
          <div className="lg:col-span-6 flex flex-col justify-center">
            {/* هدر شیک موبایل */}
            <div
              className="lg:hidden rounded-2xl p-4 mb-5 text-white relative overflow-hidden flex items-center justify-between gap-3"
              style={{
                background:
                  "linear-gradient(135deg, var(--brand) 0%, color-mix(in srgb, var(--brand) 68%, #090d16) 100%)",
              }}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                {logoUrl ? (
                  <div className="w-10 h-10 rounded-xl bg-white p-1 flex items-center justify-center shrink-0 shadow-sm">
                    <Image
                      src={logoUrl}
                      alt={storeName}
                      width={32}
                      height={32}
                      className="w-full h-full object-contain"
                    />
                  </div>
                ) : (
                  <span className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center font-black text-base shrink-0">
                    {storeName.charAt(0)}
                  </span>
                )}
                <div className="min-w-0">
                  <div className="font-black text-sm truncate">{storeName}</div>
                  <div className="text-[10px] text-white/80 truncate">
                    {storeTagline || "خرید آنلاین با ضمانت اصالت"}
                  </div>
                </div>
              </div>

              {topProducts.length > 0 && (
                <div className="flex items-center -space-x-2 space-x-reverse shrink-0">
                  {topProducts.slice(0, 2).map((item) => (
                    <div
                      key={item.id}
                      className="relative w-9 h-9 rounded-xl overflow-hidden border-2 border-white/80 bg-white shadow-sm"
                    >
                      <Image src={item.image} alt={item.name} fill sizes="36px" className="object-cover" />
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="px-3 sm:px-6 lg:px-7 py-2 sm:py-5">{children}</div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function UnifiedAuthCard({
  initialTab = "login",
  nextPath,
  initialError,
  googleEnabled,
  otpEnabled = true,
  otpReady = true,
  storeName = "فروشگاه",
  storeTagline = "",
  logoUrl = "",
  productCount = 0,
  showcaseProducts = [],
}: {
  initialTab?: "login" | "register";
  nextPath: string;
  initialError?: string;
  googleEnabled: boolean;
  otpEnabled?: boolean;
  otpReady?: boolean;
  storeName?: string;
  storeTagline?: string;
  logoUrl?: string;
  productCount?: number;
  showcaseProducts?: AuthShowcaseProduct[];
}) {
  const [authTab, setAuthTab] = useState<"login" | "register">(initialTab);
  const [method, setMethod] = useState<"phone" | "email">(
    initialTab === "login" && otpEnabled && otpReady ? "phone" : "email"
  );
  const [error, setError] = useState(initialError ? OAUTH_ERRORS[initialError] ?? initialError : "");
  const [infoMsg, setInfoMsg] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [pending, start] = useTransition();

  // تمام فیلدها به‌صورت Controlled نگهداری می‌شوند تا هیچ‌گاه خطای controlled/uncontrolled رخ ندهد
  const [phone, setPhone] = useState("");
  const [otpStep, setOtpStep] = useState<"phone" | "code">("phone");
  const [otpCode, setOtpCode] = useState("");
  const [newUserName, setNewUserName] = useState("");
  const [isNewUser, setIsNewUser] = useState(false);
  const [sandboxCode, setSandboxCode] = useState("");
  const [cooldown, setCooldown] = useState(0);

  const [loginIdentifier, setLoginIdentifier] = useState("");
  const [loginPassword, setLoginPassword] = useState("");

  const [regName, setRegName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPassword, setRegPassword] = useState("");

  useEffect(() => {
    if (cooldown <= 0) return;
    const t = setTimeout(() => setCooldown((c) => Math.max(0, c - 1)), 1000);
    return () => clearTimeout(t);
  }, [cooldown]);

  const strength =
    regPassword.length === 0
      ? 0
      : regPassword.length < 6
      ? 1
      : /[A-Z]/.test(regPassword) && /[0-9]/.test(regPassword) && regPassword.length >= 8
      ? 3
      : 2;

  const handleEmailLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setInfoMsg("");
    const fd = new FormData();
    fd.set("email", loginIdentifier);
    fd.set("password", loginPassword);
    fd.set("next", nextPath);
    start(async () => {
      const res = await loginUser(fd);
      if (res?.error) setError(res.error);
    });
  };

  const handleEmailRegister = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setInfoMsg("");
    const fd = new FormData();
    fd.set("name", regName);
    fd.set("email", regEmail);
    fd.set("password", regPassword);
    fd.set("next", nextPath);
    start(async () => {
      const res = await registerUser(fd);
      if (res?.error) setError(res.error);
    });
  };

  const handleRequestOtp = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setError("");
    setInfoMsg("");
    setSandboxCode("");
    start(async () => {
      const res = await requestPhoneOtp(phone);
      if (res?.error) {
        setError(res.error);
        if (res.cooldownSeconds) setCooldown(res.cooldownSeconds);
        return;
      }
      setIsNewUser(Boolean(res.isNewUser));
      setSandboxCode(res.sandboxCode ?? "");
      setCooldown(res.cooldownSeconds ?? 60);
      setOtpStep("code");
    });
  };

  const handleVerifyOtp = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setInfoMsg("");
    start(async () => {
      const res = await verifyPhoneOtp(phone, otpCode, nextPath, newUserName);
      if (res?.error) setError(res.error);
    });
  };

  const handleUnconfiguredGoogle = () => {
    setError("");
    setInfoMsg(
      "ورود یک‌کلیکی با گوگل (جیمیل) آماده اتصال است. مدیر فروشگاه می‌تواند Client ID و Client Secret گوگل را در بخش «تنظیمات مدیریت ← ورود با گوگل» وارد کند تا فوراً فعال شود."
    );
  };

  const fieldWrapCls =
    "relative flex items-center rounded-2xl border t-border t-surface-alt focus-within:bg-[var(--surface)] focus-within:border-[var(--brand)] focus-within:ring-4 focus-within:ring-[var(--brand)]/12 transition-all";
  const fieldInputCls =
    "w-full h-12 bg-transparent text-sm t-ink placeholder:opacity-55 focus:outline-none";

  return (
    <AuthShell
      storeName={storeName}
      storeTagline={storeTagline}
      logoUrl={logoUrl}
      productCount={productCount}
      showcaseProducts={showcaseProducts}
    >
      {/* سوییچر شناور ورود / ثبت‌نام */}
      <div className="mb-5">
        <div className="grid grid-cols-2 gap-1.5 p-1.5 rounded-2xl t-surface-alt border t-border mb-5">
          <button
            type="button"
            onClick={() => {
              setAuthTab("login");
              setError("");
              setInfoMsg("");
            }}
            className={`h-10 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
              authTab === "login"
                ? "t-surface t-brand-text shadow-sm border t-border"
                : "t-muted hover:text-[var(--ink)]"
            }`}
          >
            ورود به حساب
          </button>
          <button
            type="button"
            onClick={() => {
              setAuthTab("register");
              setError("");
              setInfoMsg("");
            }}
            className={`h-10 rounded-xl text-xs sm:text-sm font-extrabold transition-all ${
              authTab === "register"
                ? "t-surface t-brand-text shadow-sm border t-border"
                : "t-muted hover:text-[var(--ink)]"
            }`}
          >
            ثبت‌نام سریع
          </button>
        </div>

        <h1 className="text-xl sm:text-2xl font-black t-ink tracking-tight">
          {authTab === "login" ? "دوباره خوش آمدید 👋" : "در چند ثانیه عضو شوید ✨"}
        </h1>
        <p className="text-xs sm:text-sm t-muted mt-1 leading-6">
          {authTab === "login"
            ? "روش دلخواهتان را برای ورود سریع به حساب کاربری انتخاب کنید."
            : "بدون فرم‌های طولانی! آدرس و اطلاعات ارسال را موقع اولین خرید وارد می‌کنید."}
        </p>
      </div>

      {/* دکمه گوگل (جیمیل) */}
      <div className="mb-4">
        <GoogleButton
          href={`/api/auth/google?redirect=${encodeURIComponent(nextPath)}`}
          label={authTab === "login" ? "ادامه با حساب گوگل (Gmail)" : "ثبت‌نام با حساب گوگل (Gmail)"}
          configured={googleEnabled}
          onUnconfiguredClick={handleUnconfiguredGoogle}
        />
      </div>

      {/* جداکننده ظریف */}
      <div className="relative my-5 text-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t t-border" />
        </div>
        <span className="relative t-surface px-3 text-[11px] font-bold t-muted">
          {otpEnabled ? "یا با موبایل / ایمیل" : "یا با ایمیل و رمز عبور"}
        </span>
      </div>

      {/* انتخابگر روش موبایل یا ایمیل */}
      {otpEnabled && (
        <div className="grid grid-cols-2 gap-2 mb-4">
          <button
            type="button"
            onClick={() => {
              setMethod("phone");
              setError("");
              setInfoMsg("");
            }}
            className={`h-10 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              method === "phone"
                ? "t-accent-soft t-brand-text border-[var(--brand)] shadow-xs"
                : "t-surface t-border t-muted hover:text-[var(--ink)] hover:border-[var(--brand)]/40"
            }`}
          >
            <PhoneIcon className="w-3.5 h-3.5" />
            شماره موبایل (کد تایید)
          </button>
          <button
            type="button"
            onClick={() => {
              setMethod("email");
              setError("");
              setInfoMsg("");
            }}
            className={`h-10 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all ${
              method === "email"
                ? "t-accent-soft t-brand-text border-[var(--brand)] shadow-xs"
                : "t-surface t-border t-muted hover:text-[var(--ink)] hover:border-[var(--brand)]/40"
            }`}
          >
            <MailIcon className="w-3.5 h-3.5" />
            ایمیل / جیمیل
          </button>
        </div>
      )}

      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs sm:text-sm font-bold rounded-2xl p-3.5 mb-4">
          {error}
        </div>
      )}

      {infoMsg && (
        <div className="t-accent-soft border border-[var(--brand)]/25 t-ink text-xs leading-6 rounded-2xl p-3.5 mb-4">
          {infoMsg}
        </div>
      )}

      {/* فرم ۱: موبایل و کد یک‌بار مصرف */}
      {method === "phone" && otpEnabled ? (
        otpStep === "phone" ? (
          <form key="otp-phone-form" onSubmit={handleRequestOtp} className="space-y-4">
            {!otpReady && (
              <div className="p-3.5 t-surface-alt border t-border rounded-2xl text-xs t-muted leading-6">
                سرویس پیامک هنوز در تنظیمات مدیریت فعال نشده است. می‌توانید فعلاً با{" "}
                <button
                  type="button"
                  onClick={() => setMethod("email")}
                  className="t-brand-text font-bold underline"
                >
                  ایمیل و رمز عبور
                </button>{" "}
                ادامه دهید.
              </div>
            )}

            <div>
              <label htmlFor="auth-otp-phone" className="block text-xs font-bold t-ink mb-1.5">
                شماره موبایل
              </label>
              <div className={fieldWrapCls}>
                <span className="pr-3.5 pl-2 t-muted">
                  <PhoneIcon className="w-4 h-4" />
                </span>
                <input
                  id="auth-otp-phone"
                  type="tel"
                  inputMode="numeric"
                  autoComplete="tel"
                  required
                  dir="ltr"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="09121234567"
                  className={`${fieldInputCls} pl-3.5 text-left font-mono tracking-wider`}
                />
              </div>
              <p className="text-[11px] t-muted mt-1.5">
                اگر قبلاً عضو نشده‌اید، پس از تایید کد حسابتان خودکار ساخته می‌شود.
              </p>
            </div>

            <button
              type="submit"
              disabled={pending || !otpReady}
              className="w-full h-12 rounded-2xl t-cta-primary text-sm font-extrabold flex items-center justify-center gap-2 shadow-[0_12px_28px_-10px_var(--brand)] hover:brightness-105 active:scale-[0.99] disabled:opacity-50 transition-all"
            >
              <span>{pending ? "در حال ارسال کد..." : "دریافت کد تایید پیامکی"}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>
          </form>
        ) : (
          <form key="otp-verify-form" onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="flex items-center justify-between p-3.5 t-surface-alt border t-border rounded-2xl text-xs">
              <span className="t-muted">
                کد ۶ رقمی به <strong className="t-ink font-mono" dir="ltr">{phone}</strong> ارسال شد
              </span>
              <button
                type="button"
                onClick={() => {
                  setOtpStep("phone");
                  setOtpCode("");
                  setError("");
                }}
                className="t-brand-text font-bold hover:underline shrink-0"
              >
                تغییر شماره
              </button>
            </div>

            {sandboxCode && (
              <div className="p-3 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 flex items-center justify-between gap-2">
                <span>کد آزمایشی (Sandbox):</span>
                <button
                  type="button"
                  onClick={() => setOtpCode(sandboxCode)}
                  className="font-mono font-black text-sm px-2.5 py-0.5 rounded-lg bg-amber-500 text-white"
                  dir="ltr"
                  title="کلیک برای پر کردن خودکار"
                >
                  {sandboxCode}
                </button>
              </div>
            )}

            <div>
              <label htmlFor="auth-otp-code" className="block text-xs font-bold t-ink mb-1.5">
                کد تایید ۶ رقمی
              </label>
              <div className={fieldWrapCls}>
                <input
                  id="auth-otp-code"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  dir="ltr"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value)}
                  placeholder="• • • • • •"
                  className={`${fieldInputCls} px-4 text-center font-mono text-lg tracking-[0.45em] font-black`}
                />
              </div>
            </div>

            {isNewUser && (
              <div>
                <label htmlFor="auth-otp-name" className="block text-xs font-bold t-ink mb-1.5">
                  نام شما <span className="t-muted font-normal">(اختیاری)</span>
                </label>
                <div className={fieldWrapCls}>
                  <span className="pr-3.5 pl-2 t-muted">
                    <UserIcon className="w-4 h-4" />
                  </span>
                  <input
                    id="auth-otp-name"
                    type="text"
                    value={newUserName}
                    onChange={(e) => setNewUserName(e.target.value)}
                    placeholder="مثلاً: محمد رضایی"
                    className={`${fieldInputCls} pl-3.5`}
                  />
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full h-12 rounded-2xl t-cta-primary text-sm font-extrabold flex items-center justify-center gap-2 shadow-[0_12px_28px_-10px_var(--brand)] hover:brightness-105 active:scale-[0.99] disabled:opacity-50 transition-all"
            >
              <span>{pending ? "در حال بررسی..." : "تایید و ورود به حساب"}</span>
              <ArrowIcon className="w-4 h-4" />
            </button>

            <div className="text-center text-xs t-muted pt-1">
              {cooldown > 0 ? (
                <span>ارسال مجدد کد تا {toFa(cooldown)} ثانیه دیگر</span>
              ) : (
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => handleRequestOtp()}
                  className="t-brand-text font-bold hover:underline"
                >
                  ارسال مجدد کد تایید
                </button>
              )}
            </div>
          </form>
        )
      ) : authTab === "login" ? (
        /* فرم ۲: ورود با ایمیل یا موبایل + رمز عبور */
        <form key="email-login-form" onSubmit={handleEmailLogin} className="space-y-4">
          <div>
            <label htmlFor="auth-login-id" className="block text-xs font-bold t-ink mb-1.5">
              ایمیل یا شماره موبایل
            </label>
            <div className={fieldWrapCls}>
              <span className="pr-3.5 pl-2 t-muted">
                <MailIcon className="w-4 h-4" />
              </span>
              <input
                id="auth-login-id"
                name="email"
                type="text"
                autoComplete="username"
                required
                dir="ltr"
                value={loginIdentifier}
                onChange={(e) => setLoginIdentifier(e.target.value)}
                placeholder="name@gmail.com یا 09121234567"
                className={`${fieldInputCls} pl-3.5 text-left`}
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="auth-login-pass" className="text-xs font-bold t-ink">
                رمز عبور
              </label>
              <Link href="/account/reset-password" className="text-xs t-brand-text font-bold hover:underline">
                فراموشی رمز؟
              </Link>
            </div>
            <div className={fieldWrapCls}>
              <span className="pr-3.5 pl-2 t-muted">
                <KeyIcon className="w-4 h-4" />
              </span>
              <input
                id="auth-login-pass"
                name="password"
                type={showPass ? "text" : "password"}
                autoComplete="current-password"
                required
                dir="ltr"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="••••••••"
                className={`${fieldInputCls} pl-10 text-left`}
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label="نمایش رمز عبور"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 t-muted hover:text-[var(--ink)] transition"
              >
                {showPass ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full h-12 rounded-2xl t-cta-primary text-sm font-extrabold flex items-center justify-center gap-2 shadow-[0_12px_28px_-10px_var(--brand)] hover:brightness-105 active:scale-[0.99] disabled:opacity-50 transition-all"
          >
            <span>{pending ? "در حال ورود..." : "ورود به حساب کاربری"}</span>
            <ArrowIcon className="w-4 h-4" />
          </button>
        </form>
      ) : (
        /* فرم ۳: ثبت‌نام سریع با ایمیل (فقط ایمیل + رمز + نام اختیاری) */
        <form key="email-register-form" onSubmit={handleEmailRegister} className="space-y-3.5">
          <div>
            <label htmlFor="auth-reg-email" className="block text-xs font-bold t-ink mb-1.5">
              ایمیل / جیمیل
            </label>
            <div className={fieldWrapCls}>
              <span className="pr-3.5 pl-2 t-muted">
                <MailIcon className="w-4 h-4" />
              </span>
              <input
                id="auth-reg-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                dir="ltr"
                value={regEmail}
                onChange={(e) => setRegEmail(e.target.value)}
                placeholder="name@gmail.com"
                className={`${fieldInputCls} pl-3.5 text-left`}
              />
            </div>
          </div>

          <div>
            <label htmlFor="auth-reg-pass" className="block text-xs font-bold t-ink mb-1.5">
              رمز عبور <span className="t-muted font-normal">(حداقل ۶ کاراکتر)</span>
            </label>
            <div className={fieldWrapCls}>
              <span className="pr-3.5 pl-2 t-muted">
                <KeyIcon className="w-4 h-4" />
              </span>
              <input
                id="auth-reg-pass"
                name="password"
                type={showPass ? "text" : "password"}
                autoComplete="new-password"
                required
                minLength={6}
                dir="ltr"
                value={regPassword}
                onChange={(e) => setRegPassword(e.target.value)}
                placeholder="یک رمز عبور دلخواه"
                className={`${fieldInputCls} pl-10 text-left`}
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label="نمایش رمز عبور"
                className="absolute left-3.5 top-1/2 -translate-y-1/2 t-muted hover:text-[var(--ink)] transition"
              >
                {showPass ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
              </button>
            </div>
            {strength > 0 && (
              <div className="flex items-center gap-1.5 mt-2 px-1">
                <div
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    strength >= 1
                      ? strength === 1
                        ? "bg-rose-400"
                        : strength === 2
                        ? "bg-amber-400"
                        : "bg-emerald-500"
                      : "t-surface-alt"
                  }`}
                />
                <div
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    strength >= 2 ? (strength === 2 ? "bg-amber-400" : "bg-emerald-500") : "t-surface-alt"
                  }`}
                />
                <div
                  className={`h-1.5 flex-1 rounded-full transition-colors ${
                    strength >= 3 ? "bg-emerald-500" : "t-surface-alt"
                  }`}
                />
                <span className="text-[11px] font-bold t-muted mr-1">
                  {strength === 1 ? "ضعیف" : strength === 2 ? "متوسط" : "قوی"}
                </span>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="auth-reg-name" className="block text-xs font-bold t-ink mb-1.5">
              نام و نام خانوادگی <span className="t-muted font-normal">(اختیاری)</span>
            </label>
            <div className={fieldWrapCls}>
              <span className="pr-3.5 pl-2 t-muted">
                <UserIcon className="w-4 h-4" />
              </span>
              <input
                id="auth-reg-name"
                name="name"
                type="text"
                autoComplete="name"
                value={regName}
                onChange={(e) => setRegName(e.target.value)}
                placeholder="می‌توانید بعداً تکمیل کنید"
                className={`${fieldInputCls} pl-3.5`}
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full h-12 rounded-2xl t-cta-primary text-sm font-extrabold flex items-center justify-center gap-2 shadow-[0_12px_28px_-10px_var(--brand)] hover:brightness-105 active:scale-[0.99] disabled:opacity-50 transition-all mt-1"
          >
            <span>{pending ? "در حال ساخت حساب..." : "ایجاد حساب و شروع خرید"}</span>
            <ArrowIcon className="w-4 h-4" />
          </button>

          <p className="text-[11px] t-muted text-center leading-5 pt-1">
            با عضویت،{" "}
            <Link href="/terms" className="t-brand-text hover:underline font-semibold">
              قوانین
            </Link>{" "}
            و{" "}
            <Link href="/privacy" className="t-brand-text hover:underline font-semibold">
              حریم خصوصی
            </Link>{" "}
            را می‌پذیرید. شماره و آدرس را هنگام خرید تکمیل می‌کنید.
          </p>
        </form>
      )}
    </AuthShell>
  );
}

export function LoginForm(props: {
  nextPath: string;
  initialError?: string;
  googleEnabled: boolean;
  otpEnabled?: boolean;
  otpReady?: boolean;
  storeName?: string;
  storeTagline?: string;
  logoUrl?: string;
  productCount?: number;
  showcaseProducts?: AuthShowcaseProduct[];
}) {
  return <UnifiedAuthCard initialTab="login" {...props} />;
}

export function RegisterForm(props: {
  nextPath: string;
  googleEnabled: boolean;
  otpEnabled?: boolean;
  otpReady?: boolean;
  storeName?: string;
  storeTagline?: string;
  logoUrl?: string;
  productCount?: number;
  showcaseProducts?: AuthShowcaseProduct[];
}) {
  return <UnifiedAuthCard initialTab="register" {...props} />;
}

export function ResetPasswordForm({ initialToken = "" }: { initialToken?: string }) {
  const router = useRouter();
  const [step, setStep] = useState<"request" | "confirm">(initialToken ? "confirm" : "request");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState(initialToken);
  const [newPass, setNewPass] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [pending, start] = useTransition();

  const handleRequest = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    start(async () => {
      const res = await resetPasswordRequest(email);
      if (res.error) {
        setError(res.error);
      } else {
        setSuccess(res.message ?? "کد بازیابی ارسال شد.");
        setStep("confirm");
      }
    });
  };

  const handleConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    if (newPass !== confirmPass) {
      setError("تکرار رمز عبور مطابقت ندارد");
      return;
    }
    start(async () => {
      const res = await resetPasswordConfirm(token, newPass);
      if (res.error) {
        setError(res.error);
      } else {
        setSuccess("رمز عبور با موفقیت تغییر کرد! در حال انتقال به صفحه ورود...");
        setTimeout(() => router.push("/account/login"), 1500);
      }
    });
  };

  const inputCls =
    "w-full h-11 px-3.5 rounded-2xl border t-border t-surface-alt focus:bg-[var(--surface)] t-ink text-sm text-left focus:outline-none focus:border-[var(--brand)] transition";

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="t-card p-6 sm:p-8 shadow-lg">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl t-accent-soft t-brand-text flex items-center justify-center mx-auto mb-3">
            <KeyIcon className="w-6 h-6" />
          </div>
          <h1 className="t-section-title t-ink">بازیابی رمز عبور</h1>
          <p className="text-xs sm:text-sm t-muted mt-1">
            {step === "request" ? "ایمیل ثبت‌نامی خود را وارد کنید" : "کد بازیابی و رمز عبور جدید را وارد کنید"}
          </p>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/30 text-rose-600 text-xs sm:text-sm font-bold rounded-2xl p-3.5 mb-5">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 text-xs sm:text-sm font-bold rounded-2xl p-3.5 mb-5">
            {success}
          </div>
        )}

        {step === "request" ? (
          <form key="reset-request-form" onSubmit={handleRequest} className="space-y-4">
            <div>
              <label className="block text-xs sm:text-sm font-bold t-ink mb-1.5">ایمیل</label>
              <input
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@gmail.com"
                className={inputCls}
              />
            </div>
            <button
              type="submit"
              disabled={pending}
              className="w-full h-12 rounded-2xl t-cta-primary text-sm font-extrabold disabled:opacity-50"
            >
              {pending ? "در حال ارسال..." : "ارسال کد بازیابی"}
            </button>
            <button
              type="button"
              onClick={() => {
                setError("");
                setStep("confirm");
              }}
              className="w-full text-xs t-muted hover:text-[var(--ink)] py-1"
            >
              کد بازیابی دارم
            </button>
          </form>
        ) : (
          <form key="reset-confirm-form" onSubmit={handleConfirm} className="space-y-4">
            <div>
              <label className="block text-xs sm:text-sm font-bold t-ink mb-1.5">کد بازیابی</label>
              <input
                required
                dir="ltr"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="کد ارسال‌شده به ایمیل"
                className={`${inputCls} font-mono uppercase`}
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-bold t-ink mb-1.5">رمز عبور جدید</label>
              <input
                type="password"
                required
                minLength={6}
                dir="ltr"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                className={inputCls}
              />
            </div>
            <div>
              <label className="block text-xs sm:text-sm font-bold t-ink mb-1.5">تکرار رمز عبور جدید</label>
              <input
                type="password"
                required
                minLength={6}
                dir="ltr"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                className={inputCls}
              />
            </div>
            <button
              type="submit"
              disabled={pending}
              className="w-full h-12 rounded-2xl t-cta-primary text-sm font-extrabold disabled:opacity-50"
            >
              {pending ? "در حال تغییر رمز..." : "ثبت رمز جدید"}
            </button>
            <button
              type="button"
              onClick={() => {
                setError("");
                setSuccess("");
                setStep("request");
              }}
              className="w-full text-xs t-muted hover:text-[var(--ink)] py-1"
            >
              ارسال مجدد کد بازیابی
            </button>
          </form>
        )}

        <p className="text-center text-xs sm:text-sm t-muted mt-6">
          <Link href="/account/login" className="t-brand-text font-bold hover:underline">
            بازگشت به صفحه ورود
          </Link>
        </p>
      </div>
    </div>
  );
}
