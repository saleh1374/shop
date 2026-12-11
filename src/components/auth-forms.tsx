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
  ShieldIcon,
  TruckIcon,
  SparklesIcon,
} from "@/components/icons";
import { toFa } from "@/lib/format";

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
  if (configured) {
    return (
      <a
        href={href}
        className="flex items-center justify-center gap-2.5 w-full h-11 border t-border t-surface hover:border-[var(--brand)] hover:bg-[var(--surface-alt)] t-ink font-bold t-btn text-sm transition shadow-xs"
      >
        <GoogleIcon />
        <span>{label}</span>
      </a>
    );
  }
  return (
    <button
      type="button"
      onClick={onUnconfiguredClick}
      className="flex items-center justify-center gap-2.5 w-full h-11 border t-border t-surface hover:border-[var(--brand)] hover:bg-[var(--surface-alt)] t-ink font-bold t-btn text-sm transition"
    >
      <GoogleIcon />
      <span>{label}</span>
    </button>
  );
}

function AuthShell({
  storeName,
  storeTagline,
  logoUrl,
  children,
}: {
  storeName: string;
  storeTagline?: string;
  logoUrl?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="max-w-4xl mx-auto px-4 py-8 sm:py-14">
      <div className="t-card overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-lg">
        {/* پنل برند در دسکتاپ */}
        <div
          className="hidden lg:flex lg:col-span-5 flex-col justify-between p-8 text-white relative overflow-hidden"
          style={{
            background:
              "linear-gradient(155deg, var(--brand) 0%, color-mix(in srgb, var(--brand) 72%, #0f172a) 100%)",
          }}
        >
          <div className="pointer-events-none absolute -top-20 -left-20 w-56 h-56 rounded-full bg-white/15 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-24 -right-16 w-64 h-64 rounded-full bg-black/20 blur-2xl" />

          <div className="relative space-y-5">
            <Link href="/" className="inline-flex items-center gap-2.5">
              {logoUrl ? (
                <div className="w-11 h-11 rounded-2xl bg-white/95 p-1.5 flex items-center justify-center shadow-sm">
                  <Image
                    src={logoUrl}
                    alt={storeName}
                    width={36}
                    height={36}
                    className="w-full h-full object-contain"
                  />
                </div>
              ) : (
                <div className="w-11 h-11 rounded-2xl bg-white/20 backdrop-blur-xs flex items-center justify-center font-black text-lg">
                  {storeName.charAt(0)}
                </div>
              )}
              <div>
                <div className="font-black text-lg leading-tight">{storeName}</div>
                {storeTagline && <div className="text-[11px] text-white/80 mt-0.5">{storeTagline}</div>}
              </div>
            </Link>

            <div className="pt-4 space-y-2.5">
              <h2 className="text-2xl font-black leading-snug">خرید سریع، ساده و مطمئن</h2>
              <p className="text-xs text-white/85 leading-6">
                تنها در چند ثانیه وارد حساب خود شوید؛ اطلاعات ارسال و آدرس را فقط یک بار هنگام ثبت سفارش وارد می‌کنید.
              </p>
            </div>
          </div>

          <div className="relative space-y-3 pt-8">
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-xs rounded-2xl p-3 border border-white/15">
              <span className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <SparklesIcon className="w-4 h-4" />
              </span>
              <div className="text-xs">
                <div className="font-bold">عضویت بدون دردسر</div>
                <div className="text-white/75 text-[11px]">ورود با جیمیل، موبایل یا ایمیل</div>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-xs rounded-2xl p-3 border border-white/15">
              <span className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <TruckIcon className="w-4 h-4" />
              </span>
              <div className="text-xs">
                <div className="font-bold">پیگیری لحظه‌ای سفارش‌ها</div>
                <div className="text-white/75 text-[11px]">ذخیره خودکار آدرس‌ها برای خرید بعدی</div>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-xs rounded-2xl p-3 border border-white/15">
              <span className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                <ShieldIcon className="w-4 h-4" />
              </span>
              <div className="text-xs">
                <div className="font-bold">ضمانت اصالت و امنیت</div>
                <div className="text-white/75 text-[11px]">۷ روز ضمانت بازگشت و پرداخت امن</div>
              </div>
            </div>
          </div>
        </div>

        {/* پنل فرم */}
        <div className="lg:col-span-7 p-6 sm:p-8 lg:p-9 t-surface flex flex-col justify-center">
          {/* هدر برند جمع‌وجور در موبایل */}
          <div className="flex lg:hidden items-center justify-center gap-2 mb-5">
            {logoUrl ? (
              <Image
                src={logoUrl}
                alt={storeName}
                width={32}
                height={32}
                className="w-8 h-8 rounded-xl object-contain"
              />
            ) : (
              <span className="w-8 h-8 rounded-xl t-brand-bg flex items-center justify-center font-black text-sm">
                {storeName.charAt(0)}
              </span>
            )}
            <span className="font-black text-base t-ink">{storeName}</span>
          </div>

          {children}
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
}) {
  const [authTab, setAuthTab] = useState<"login" | "register">(initialTab);
  const [method, setMethod] = useState<"phone" | "email">(
    initialTab === "login" && otpEnabled && otpReady ? "phone" : "email"
  );
  const [error, setError] = useState(initialError ? OAUTH_ERRORS[initialError] ?? initialError : "");
  const [infoMsg, setInfoMsg] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [pending, start] = useTransition();

  // تمام ورودی‌ها به‌صورت Controlled نگهداری می‌شوند تا هیچ‌گاه خطای controlled/uncontrolled رخ ندهد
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

  const inputCls =
    "w-full h-11 px-3.5 t-btn border t-border t-surface t-ink text-sm focus:outline-none focus:border-[var(--brand)] transition";

  return (
    <AuthShell storeName={storeName} storeTagline={storeTagline} logoUrl={logoUrl}>
      {/* عنوان و سوییچر ورود / ثبت‌نام */}
      <div className="mb-5">
        <div
          className="grid grid-cols-2 gap-1 p-1 t-surface-alt border t-border mb-5"
          style={{ borderRadius: "var(--radius-btn)" }}
        >
          <button
            type="button"
            onClick={() => {
              setAuthTab("login");
              setError("");
              setInfoMsg("");
            }}
            className={`py-2.5 text-xs sm:text-sm font-extrabold t-btn transition ${
              authTab === "login" ? "t-brand-bg shadow-xs" : "t-muted hover:text-[var(--ink)]"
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
            className={`py-2.5 text-xs sm:text-sm font-extrabold t-btn transition ${
              authTab === "register" ? "t-brand-bg shadow-xs" : "t-muted hover:text-[var(--ink)]"
            }`}
          >
            ثبت‌نام سریع
          </button>
        </div>

        <h1 className="text-xl sm:text-2xl font-black t-ink">
          {authTab === "login" ? "خوش آمدید!" : "ساخت حساب در چند ثانیه"}
        </h1>
        <p className="text-xs sm:text-sm t-muted mt-1">
          {authTab === "login"
            ? "با جیمیل، شماره موبایل یا ایمیل وارد شوید."
            : "فقط یک روش را انتخاب کنید؛ آدرس و جزئیات ارسال را موقع خرید تکمیل می‌کنید."}
        </p>
      </div>

      {/* دکمه ورود/ثبت‌نام سریع با گوگل (جیمیل) */}
      <div className="mb-4">
        <GoogleButton
          href={`/api/auth/google?redirect=${encodeURIComponent(nextPath)}`}
          label={authTab === "login" ? "ورود یک‌کلیکی با گوگل (Gmail)" : "ثبت‌نام یک‌کلیکی با گوگل (Gmail)"}
          configured={googleEnabled}
          onUnconfiguredClick={handleUnconfiguredGoogle}
        />
      </div>

      {/* جداکننده */}
      <div className="relative my-4 text-center">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t t-border" />
        </div>
        <span className="relative t-surface px-3 text-[11px] font-bold t-muted">
          {otpEnabled ? "یا با موبایل / ایمیل ادامه دهید" : "یا با ایمیل و رمز عبور"}
        </span>
      </div>

      {/* انتخاب روش موبایل (OTP) یا ایمیل */}
      {otpEnabled && (
        <div className="flex items-center gap-2 mb-4">
          <button
            type="button"
            onClick={() => {
              setMethod("phone");
              setError("");
              setInfoMsg("");
            }}
            className={`flex-1 h-9 px-3 t-btn border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              method === "phone"
                ? "t-accent-soft t-brand-text border-[var(--brand)]"
                : "t-surface t-border t-muted hover:text-[var(--ink)]"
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
            className={`flex-1 h-9 px-3 t-btn border text-xs font-bold flex items-center justify-center gap-1.5 transition ${
              method === "email"
                ? "t-accent-soft t-brand-text border-[var(--brand)]"
                : "t-surface t-border t-muted hover:text-[var(--ink)]"
            }`}
          >
            <MailIcon className="w-3.5 h-3.5" />
            ایمیل / جیمیل
          </button>
        </div>
      )}

      {error && (
        <div className="bg-red-500/10 border border-red-500/30 text-red-600 text-xs sm:text-sm font-bold t-btn p-3 mb-4">
          {error}
        </div>
      )}

      {infoMsg && (
        <div className="t-accent-soft border border-[var(--brand)]/30 t-ink text-xs leading-6 t-btn p-3 mb-4">
          {infoMsg}
        </div>
      )}

      {/* فرم ۱: ورود/ثبت‌نام یکپارچه با شماره موبایل و کد تایید */}
      {method === "phone" && otpEnabled ? (
        otpStep === "phone" ? (
          <form key="otp-phone-form" onSubmit={handleRequestOtp} className="space-y-4">
            {!otpReady && (
              <div className="p-3 t-surface-alt border t-border t-btn text-xs t-muted leading-6">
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
                className={`${inputCls} text-left font-mono tracking-wide`}
              />
              <p className="text-[11px] t-muted mt-1.5">
                اگر حساب کاربری نداشته باشید، پس از تایید کد به‌صورت خودکار ساخته می‌شود.
              </p>
            </div>

            <button
              type="submit"
              disabled={pending || !otpReady}
              className="w-full h-11 t-btn t-cta-primary text-sm font-extrabold disabled:opacity-50 transition"
            >
              {pending ? "در حال ارسال کد..." : "دریافت کد تایید پیامکی"}
            </button>
          </form>
        ) : (
          <form key="otp-verify-form" onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="flex items-center justify-between p-3 t-surface-alt border t-border t-btn text-xs">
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
                ویرایش شماره
              </button>
            </div>

            {sandboxCode && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-700 flex items-center justify-between gap-2">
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
                className={`${inputCls} text-center font-mono text-lg tracking-[0.4em] font-black`}
              />
            </div>

            {isNewUser && (
              <div>
                <label htmlFor="auth-otp-name" className="block text-xs font-bold t-ink mb-1.5">
                  نام شما <span className="t-muted font-normal">(اختیاری)</span>
                </label>
                <input
                  id="auth-otp-name"
                  type="text"
                  value={newUserName}
                  onChange={(e) => setNewUserName(e.target.value)}
                  placeholder="مثلاً: محمد رضایی"
                  className={inputCls}
                />
              </div>
            )}

            <button
              type="submit"
              disabled={pending}
              className="w-full h-11 t-btn t-cta-primary text-sm font-extrabold disabled:opacity-50 transition"
            >
              {pending ? "در حال بررسی..." : "تایید و ورود به حساب"}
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
        /* فرم ۲: ورود با ایمیل یا شماره موبایل و رمز عبور */
        <form key="email-login-form" onSubmit={handleEmailLogin} className="space-y-4">
          <div>
            <label htmlFor="auth-login-id" className="block text-xs font-bold t-ink mb-1.5">
              ایمیل یا شماره موبایل
            </label>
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
              className={`${inputCls} text-left`}
            />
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
            <div className="relative">
              <input
                id="auth-login-pass"
                name="password"
                type={showPass ? "text" : "password"}
                autoComplete="current-password"
                required
                dir="ltr"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                placeholder="رمز عبور حساب"
                className={`${inputCls} pl-10 text-left`}
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label="نمایش رمز عبور"
                className="absolute left-3 top-1/2 -translate-y-1/2 t-muted hover:text-[var(--ink)]"
              >
                {showPass ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full h-11 t-btn t-cta-primary text-sm font-extrabold disabled:opacity-50 transition"
          >
            {pending ? "در حال ورود..." : "ورود به حساب"}
          </button>
        </form>
      ) : (
        /* فرم ۳: ثبت‌نام فوق‌ساده با ایمیل (بدون شماره موبایل اجباری و بدون تکرار رمز!) */
        <form key="email-register-form" onSubmit={handleEmailRegister} className="space-y-3.5">
          <div>
            <label htmlFor="auth-reg-email" className="block text-xs font-bold t-ink mb-1.5">
              ایمیل / جیمیل
            </label>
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
              className={`${inputCls} text-left`}
            />
          </div>

          <div>
            <label htmlFor="auth-reg-pass" className="block text-xs font-bold t-ink mb-1.5">
              رمز عبور <span className="t-muted font-normal">(حداقل ۶ کاراکتر)</span>
            </label>
            <div className="relative">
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
                placeholder="یک رمز عبور انتخاب کنید"
                className={`${inputCls} pl-10 text-left`}
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label="نمایش رمز عبور"
                className="absolute left-3 top-1/2 -translate-y-1/2 t-muted hover:text-[var(--ink)]"
              >
                {showPass ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
              </button>
            </div>
            {strength > 0 && (
              <div className="flex items-center gap-1.5 mt-2">
                <div
                  className={`h-1 flex-1 rounded-full ${
                    strength >= 1
                      ? strength === 1
                        ? "bg-red-400"
                        : strength === 2
                        ? "bg-amber-400"
                        : "bg-emerald-500"
                      : "t-surface-alt"
                  }`}
                />
                <div
                  className={`h-1 flex-1 rounded-full ${
                    strength >= 2 ? (strength === 2 ? "bg-amber-400" : "bg-emerald-500") : "t-surface-alt"
                  }`}
                />
                <div
                  className={`h-1 flex-1 rounded-full ${strength >= 3 ? "bg-emerald-500" : "t-surface-alt"}`}
                />
                <span className="text-[11px] t-muted mr-1">
                  {strength === 1 ? "ضعیف" : strength === 2 ? "متوسط" : "قوی"}
                </span>
              </div>
            )}
          </div>

          <div>
            <label htmlFor="auth-reg-name" className="block text-xs font-bold t-ink mb-1.5">
              نام و نام خانوادگی <span className="t-muted font-normal">(اختیاری)</span>
            </label>
            <input
              id="auth-reg-name"
              name="name"
              type="text"
              autoComplete="name"
              value={regName}
              onChange={(e) => setRegName(e.target.value)}
              placeholder="می‌توانید بعداً در پروفایل تکمیل کنید"
              className={inputCls}
            />
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full h-11 t-btn t-cta-primary text-sm font-extrabold disabled:opacity-50 transition mt-1"
          >
            {pending ? "در حال ایجاد حساب..." : "ساخت حساب و ادامه"}
          </button>

          <p className="text-[11px] t-muted text-center leading-5 pt-1">
            با ثبت‌نام،{" "}
            <Link href="/terms" className="t-brand-text hover:underline font-semibold">
              شرایط و قوانین
            </Link>{" "}
            و{" "}
            <Link href="/privacy" className="t-brand-text hover:underline font-semibold">
              حریم خصوصی
            </Link>{" "}
            را می‌پذیرید. شماره موبایل و آدرس را موقع خرید وارد خواهید کرد.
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
    "w-full h-11 px-3.5 t-btn border t-border t-surface t-ink text-sm text-left focus:outline-none focus:border-[var(--brand)]";

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="t-card p-6 sm:p-8">
        <div className="text-center mb-6">
          <div className="w-12 h-12 t-btn t-accent-soft t-brand-text flex items-center justify-center mx-auto mb-3">
            <KeyIcon className="w-6 h-6" />
          </div>
          <h1 className="t-section-title t-ink">بازیابی رمز عبور</h1>
          <p className="text-xs sm:text-sm t-muted mt-1">
            {step === "request" ? "ایمیل ثبت‌نامی خود را وارد کنید" : "کد بازیابی و رمز عبور جدید را وارد کنید"}
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/30 text-red-600 text-xs sm:text-sm font-bold t-btn p-3.5 mb-5">
            {error}
          </div>
        )}
        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-700 text-xs sm:text-sm font-bold t-btn p-3.5 mb-5">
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
              className="w-full h-11 t-btn t-cta-primary text-sm font-extrabold disabled:opacity-50"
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
              className="w-full h-11 t-btn t-cta-primary text-sm font-extrabold disabled:opacity-50"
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
