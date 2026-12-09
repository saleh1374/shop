"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loginUser, registerUser, resetPasswordRequest, resetPasswordConfirm } from "@/app/actions";
import { EyeIcon, EyeOffIcon, KeyIcon } from "@/components/icons";

const OAUTH_ERRORS: Record<string, string> = {
  google_auth_failed: "ورود با گوگل ناموفق بود. لطفاً دوباره امتحان کنید.",
  email_not_verified: "ایمیل حساب گوگل شما تایید نشده است.",
  account_banned: "حساب کاربری شما مسدود شده است. با پشتیبانی تماس بگیرید.",
  google_not_configured: "ورود با گوگل در تنظیمات سرور فعال نشده است.",
};

function GoogleButton({ href, label }: { href: string; label: string }) {
  return (
    <a
      href={href}
      className="flex items-center justify-center gap-2.5 w-full border border-slate-200 hover:bg-slate-50 text-slate-700 font-medium py-3 rounded-xl text-sm transition"
    >
      <svg className="w-5 h-5" viewBox="0 0 24 24">
        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
      </svg>
      {label}
    </a>
  );
}

export function LoginForm({
  nextPath,
  initialError,
  googleEnabled,
}: {
  nextPath: string;
  initialError?: string;
  googleEnabled: boolean;
}) {
  const [error, setError] = useState(initialError ? OAUTH_ERRORS[initialError] ?? initialError : "");
  const [showPass, setShowPass] = useState(false);
  const [pending, start] = useTransition();

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const res = await loginUser(fd);
      if (res?.error) setError(res.error);
    });
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-8 shadow-sm">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-black text-slate-900">ورود به حساب کاربری</h1>
          <p className="text-sm text-slate-500 mt-1">خوش برگشتید! اطلاعات ورود خود را وارد کنید</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3.5 mb-5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="hidden" name="next" value={nextPath} />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">ایمیل</label>
            <input
              name="email"
              type="email"
              required
              dir="ltr"
              placeholder="name@example.com"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-sm font-medium text-slate-700">رمز عبور</label>
              <Link href="/account/reset-password" className="text-xs text-indigo-600 hover:underline">
                رمز را فراموش کرده‌اید؟
              </Link>
            </div>
            <div className="relative">
              <input
                name="password"
                type={showPass ? "text" : "password"}
                required
                dir="ltr"
                className="w-full h-11 px-3.5 pl-10 rounded-xl border border-slate-200 text-sm text-left"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label="نمایش رمز عبور"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPass ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={pending}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm transition"
          >
            {pending ? "در حال ورود..." : "ورود"}
          </button>
        </form>

        {googleEnabled && (
          <>
            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <span className="relative bg-white px-3 text-xs text-slate-400">یا</span>
            </div>
            <GoogleButton
              href={`/api/auth/google?redirect=${encodeURIComponent(nextPath)}`}
              label="ورود با حساب گوگل"
            />
          </>
        )}

        <p className="text-center text-sm text-slate-500 mt-6">
          حساب کاربری ندارید؟{" "}
          <Link
            href={`/account/register${nextPath !== "/account" ? `?next=${encodeURIComponent(nextPath)}` : ""}`}
            className="text-indigo-600 font-bold hover:underline"
          >
            ثبت‌نام کنید
          </Link>
        </p>
      </div>
    </div>
  );
}

export function RegisterForm({ nextPath, googleEnabled }: { nextPath: string; googleEnabled: boolean }) {
  const [error, setError] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [accepted, setAccepted] = useState(true);
  const [pending, start] = useTransition();

  const strength =
    password.length === 0
      ? 0
      : password.length < 6
      ? 1
      : /[A-Z]/.test(password) && /[0-9]/.test(password) && password.length >= 8
      ? 3
      : 2;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    if (!accepted) {
      setError("لطفاً قوانین و حریم خصوصی را بپذیرید");
      return;
    }
    const fd = new FormData(e.currentTarget);
    start(async () => {
      const res = await registerUser(fd);
      if (res?.error) setError(res.error);
    });
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-8 shadow-sm">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-black text-slate-900">ایجاد حساب کاربری</h1>
          <p className="text-sm text-slate-500 mt-1">عضو شوید و از تجربه خرید سریع لذت ببرید</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3.5 mb-5">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <input type="hidden" name="next" value={nextPath} />
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">نام و نام خانوادگی</label>
            <input name="name" required className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm" />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">ایمیل</label>
            <input
              name="email"
              type="email"
              required
              dir="ltr"
              placeholder="name@example.com"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">شماره موبایل</label>
            <input
              name="phone"
              required
              dir="ltr"
              placeholder="09121234567"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">رمز عبور</label>
            <div className="relative">
              <input
                name="password"
                type={showPass ? "text" : "password"}
                required
                minLength={6}
                dir="ltr"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full h-11 px-3.5 pl-10 rounded-xl border border-slate-200 text-sm text-left"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                aria-label="نمایش رمز عبور"
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                {showPass ? <EyeOffIcon className="w-4 h-4" /> : <EyeIcon className="w-4 h-4" />}
              </button>
            </div>
            {strength > 0 && (
              <div className="flex items-center gap-1.5 mt-2">
                <div className={`h-1 flex-1 rounded-full ${strength >= 1 ? (strength === 1 ? "bg-red-400" : strength === 2 ? "bg-amber-400" : "bg-emerald-500") : "bg-slate-100"}`} />
                <div className={`h-1 flex-1 rounded-full ${strength >= 2 ? (strength === 2 ? "bg-amber-400" : "bg-emerald-500") : "bg-slate-100"}`} />
                <div className={`h-1 flex-1 rounded-full ${strength >= 3 ? "bg-emerald-500" : "bg-slate-100"}`} />
                <span className="text-[11px] text-slate-500 mr-1">
                  {strength === 1 ? "ضعیف" : strength === 2 ? "متوسط" : "قوی"}
                </span>
              </div>
            )}
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1.5">تکرار رمز عبور</label>
            <input
              name="confirmPassword"
              type={showPass ? "text" : "password"}
              required
              minLength={6}
              dir="ltr"
              className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left"
            />
          </div>

          <label className="flex items-start gap-2 text-xs text-slate-600 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={accepted}
              onChange={(e) => setAccepted(e.target.checked)}
              className="mt-0.5 rounded accent-indigo-600"
            />
            <span>
              <Link href="/terms" className="text-indigo-600 hover:underline">شرایط و قوانین</Link> و{" "}
              <Link href="/privacy" className="text-indigo-600 hover:underline">حریم خصوصی</Link> فروشگاه را می‌پذیرم.
            </span>
          </label>

          <button
            type="submit"
            disabled={pending}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm transition"
          >
            {pending ? "در حال ثبت‌نام..." : "ایجاد حساب"}
          </button>
        </form>

        {googleEnabled && (
          <>
            <div className="relative my-6 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200" />
              </div>
              <span className="relative bg-white px-3 text-xs text-slate-400">یا</span>
            </div>
            <GoogleButton
              href={`/api/auth/google?redirect=${encodeURIComponent(nextPath)}`}
              label="ثبت‌نام با گوگل"
            />
          </>
        )}

        <p className="text-center text-sm text-slate-500 mt-6">
          قبلاً ثبت‌نام کرده‌اید؟{" "}
          <Link
            href={`/account/login${nextPath !== "/account" ? `?next=${encodeURIComponent(nextPath)}` : ""}`}
            className="text-indigo-600 font-bold hover:underline"
          >
            وارد شوید
          </Link>
        </p>
      </div>
    </div>
  );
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

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <div className="bg-white rounded-3xl border border-slate-200 p-7 sm:p-8 shadow-sm">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto mb-3">
            <KeyIcon className="w-6 h-6" />
          </div>
          <h1 className="text-2xl font-black text-slate-900">بازیابی رمز عبور</h1>
          <p className="text-sm text-slate-500 mt-1">
            {step === "request" ? "ایمیل ثبت‌نامی خود را وارد کنید" : "کد بازیابی و رمز عبور جدید را وارد کنید"}
          </p>
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3.5 mb-5">{error}</div>}
        {success && <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm rounded-xl p-3.5 mb-5">{success}</div>}

        {step === "request" ? (
          <form onSubmit={handleRequest} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">ایمیل</label>
              <input
                type="email"
                required
                dir="ltr"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left"
              />
            </div>
            <button
              type="submit"
              disabled={pending}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm transition"
            >
              {pending ? "در حال ارسال..." : "ارسال کد بازیابی"}
            </button>
            <button
              type="button"
              onClick={() => { setError(""); setStep("confirm"); }}
              className="w-full text-xs text-slate-500 hover:text-indigo-600 py-1"
            >
              کد بازیابی دارم
            </button>
          </form>
        ) : (
          <form onSubmit={handleConfirm} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">کد بازیابی</label>
              <input
                required
                dir="ltr"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="کد ارسال‌شده به ایمیل"
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left font-mono uppercase"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">رمز عبور جدید</label>
              <input
                type="password"
                required
                minLength={6}
                dir="ltr"
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">تکرار رمز عبور جدید</label>
              <input
                type="password"
                required
                minLength={6}
                dir="ltr"
                value={confirmPass}
                onChange={(e) => setConfirmPass(e.target.value)}
                className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left"
              />
            </div>
            <button
              type="submit"
              disabled={pending}
              className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white font-bold py-3 rounded-xl text-sm transition"
            >
              {pending ? "در حال تغییر رمز..." : "ثبت رمز جدید"}
            </button>
            <button
              type="button"
              onClick={() => { setError(""); setSuccess(""); setStep("request"); }}
              className="w-full text-xs text-slate-500 hover:text-indigo-600 py-1"
            >
              ارسال مجدد کد بازیابی
            </button>
          </form>
        )}

        <p className="text-center text-sm text-slate-500 mt-6">
          <Link href="/account/login" className="text-indigo-600 font-bold hover:underline">
            بازگشت به صفحه ورود
          </Link>
        </p>
      </div>
    </div>
  );
}
