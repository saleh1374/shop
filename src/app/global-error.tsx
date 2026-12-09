"use client";

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <html lang="fa" dir="rtl">
      <body className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
        <div className="bg-white rounded-3xl border border-slate-200 p-8 max-w-md w-full text-center space-y-4 shadow-sm">
          <h2 className="text-xl font-black text-slate-900">خطای غیرمنتظره رخ داد</h2>
          <p className="text-sm text-slate-500">لطفاً صفحه را مجدداً بارگذاری کنید.</p>
          <button
            type="button"
            onClick={() => reset()}
            className="bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold px-6 py-2.5 rounded-xl"
          >
            تلاش مجدد
          </button>
        </div>
      </body>
    </html>
  );
}
