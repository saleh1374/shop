"use client";

import { useState, useTransition, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveAppearanceRecord } from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";
import {
  resolveThemeConfig,
  themeCssVariables,
  themeDataAttributes,
  FONT_OPTIONS,
  THEME_PRESETS,
  BTN_SIZE_MAP,
  HERO_SPLIT_MAP,
  CONTAINER_WIDTH_MAP,
  SECTION_SPACING_MAP,
  HOME_SECTION_LABELS,
  DEFAULT_SECTION_ORDER,
  parseSectionOrder,
  fontFormatFromUrl,
  type FontFamilyId,
  type HeadingFontId,
  type ThemePresetId,
  type ButtonSizeMode,
  type ButtonStyleMode,
  type HeroSplitMode,
  type HeroImagePosMode,
  type ContainerWidthMode,
  type SectionSpacingMode,
  type HomeSectionKey,
} from "@/lib/theme";
import { SlidersIcon, XIcon, UploadIcon } from "@/components/icons";

type DrawerTab = "font" | "header" | "images" | "buttons" | "theme";

function applyThemeLiveToDom(draft: Record<string, string>) {
  const cfg = resolveThemeConfig(draft);
  const vars = themeCssVariables(cfg);
  const attrs = themeDataAttributes(cfg);
  const root = document.documentElement;

  for (const [k, v] of Object.entries(vars)) {
    root.style.setProperty(k, v);
  }
  for (const [k, v] of Object.entries(attrs)) {
    root.setAttribute(k, v);
  }

  // بروزرسانی @font-face فونت اختصاصی در صورت آپلود جدید
  if (cfg.customFontUrl) {
    let styleEl = document.getElementById("custom-store-font-css") as HTMLStyleElement | null;
    if (!styleEl) {
      styleEl = document.createElement("style");
      styleEl.id = "custom-store-font-css";
      document.head.appendChild(styleEl);
    }
    styleEl.textContent = `@font-face { font-family: "CustomStoreFont"; src: url("${cfg.customFontUrl}") format("${fontFormatFromUrl(cfg.customFontUrl)}"); font-weight: 100 900; font-style: normal; font-display: swap; }`;
  }
}

export default function LiveThemeCustomizer({
  initialSettings,
}: {
  initialSettings: Record<string, string>;
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState<DrawerTab>("font");
  const [draft, setDraft] = useState<Record<string, string>>(initialSettings);
  const [dirty, setDirty] = useState(false);
  const [uploadingFont, setUploadingFont] = useState(false);
  const [pending, start] = useTransition();

  const cfg = resolveThemeConfig(draft);

  const patch = useCallback((updates: Record<string, string>) => {
    setDraft((prev) => {
      const next = { ...prev, ...updates };
      applyThemeLiveToDom(next);
      return next;
    });
    setDirty(true);
  }, []);

  const handleRevert = () => {
    setDraft(initialSettings);
    applyThemeLiveToDom(initialSettings);
    setDirty(false);
    toast("تغییرات ذخیره نشده لغو شد", "info");
  };

  const handleSave = () => {
    start(async () => {
      const res = await saveAppearanceRecord(draft);
      if (res?.ok) {
        setDirty(false);
        toast("تمام تغییرات طراحی زنده ذخیره و منتشر شد!", "success");
        router.refresh();
      }
    });
  };

  const handleFontUpload = async (file: File) => {
    setUploadingFont(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload-font", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        toast(data.error ?? "خطا در آپلود فونت", "error");
      } else {
        patch({
          custom_font_url: data.url,
          custom_font_name: data.name || file.name,
          font_body: "custom",
        });
        toast(`فونت «${data.name}» روی سایت اعمال شد! برای ماندگاری دکمه ذخیره را بزنید`, "success");
      }
    } finally {
      setUploadingFont(false);
    }
  };

  const sectionOrder = parseSectionOrder(draft.section_order ?? DEFAULT_SECTION_ORDER.join(","));
  const moveSec = (idx: number, delta: -1 | 1) => {
    const target = idx + delta;
    if (target < 0 || target >= sectionOrder.length) return;
    const next = [...sectionOrder];
    [next[idx], next[target]] = [next[target], next[idx]];
    patch({ section_order: next.join(",") });
  };

  const tabs: { id: DrawerTab; label: string }[] = [
    { id: "font", label: "فونت" },
    { id: "header", label: "هدر" },
    { id: "images", label: "تصاویر" },
    { id: "buttons", label: "دکمه‌ها" },
    { id: "theme", label: "پوسته" },
  ];

  return (
    <div data-customizer-drawer="true" className="no-print">
      {/* دکمه شناور باز کردن ویرایشگر زنده (فقط برای مدیر — در موبایل جمع‌وجور بالای نوار پایین) */}
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="fixed bottom-[84px] right-3 md:bottom-5 md:right-5 z-30 flex items-center justify-center gap-2 bg-slate-950/90 hover:bg-indigo-600 text-white text-xs font-black w-11 h-11 md:w-auto md:h-auto md:px-4 md:py-3 rounded-full md:rounded-2xl shadow-xl border border-white/15 backdrop-blur-md transition-all hover:scale-[1.03]"
          title="ویرایش زنده فونت، هدر، تصاویر و دکمه‌های سایت"
          aria-label="ویرایشگر زنده سایت"
        >
          <SlidersIcon className="w-4 h-4 shrink-0" />
          <span className="hidden md:inline">ویرایشگر زنده سایت</span>
          {dirty && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}
        </button>
      )}

      {/* پنل کشویی کناری (سمت چپ، بدون پوشاندن کل سایت تا تغییرات زنده دیده شوند) */}
      {open && (
        <aside className="fixed inset-y-0 left-0 z-[75] w-[350px] max-w-[92vw] bg-white/95 backdrop-blur-xl border-r border-slate-200 shadow-2xl flex flex-col animate-slide-in-left text-slate-900">
          {/* هدر پنل */}
          <div className="px-4 py-3.5 border-b border-slate-200 flex items-center justify-between gap-2 bg-slate-900 text-white shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <SlidersIcon className="w-4 h-4 text-indigo-400 shrink-0" />
              <div className="min-w-0">
                <div className="text-xs font-black truncate">ویرایشگر زنده طراحی</div>
                <div className="text-[10px] text-slate-300 truncate">تغییرات را هم‌زمان روی سایت ببینید</div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="p-1.5 rounded-lg hover:bg-white/10 transition"
              aria-label="بستن ویرایشگر"
            >
              <XIcon className="w-4 h-4" />
            </button>
          </div>

          {/* تب‌های سریع */}
          <div className="grid grid-cols-5 gap-1 p-2 border-b border-slate-200 bg-slate-50 shrink-0">
            {tabs.map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTab(t.id)}
                className={`py-2 rounded-xl text-[11px] font-black transition ${
                  tab === t.id
                    ? "bg-slate-900 text-white shadow-xs"
                    : "text-slate-600 hover:bg-slate-200/60"
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* محتوای قابل اسکرول */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 text-xs">
            {/* تب ۱: فونت و تایپوگرافی */}
            {tab === "font" && (
              <div className="space-y-4">
                <div>
                  <label className="block font-black text-slate-700 mb-1.5">فونت اصلی سایت</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(Object.values(FONT_OPTIONS) as (typeof FONT_OPTIONS)[FontFamilyId][]).map((f) => {
                      const disabled = f.id === "custom" && !cfg.customFontUrl;
                      const active = cfg.fontBody === f.id;
                      return (
                        <button
                          key={f.id}
                          type="button"
                          disabled={disabled}
                          onClick={() => patch({ font_body: f.id })}
                          style={{ fontFamily: f.stack }}
                          className={`p-2 rounded-xl border text-right transition ${
                            active
                              ? "border-indigo-600 bg-indigo-50 text-indigo-950 font-black"
                              : disabled
                              ? "border-dashed border-slate-200 opacity-45 cursor-not-allowed"
                              : "border-slate-200 hover:border-slate-400 text-slate-700 font-bold"
                          }`}
                        >
                          <div className="text-[11px] truncate">
                            {f.id === "custom" && cfg.customFontName ? cfg.customFontName : f.name.split(" ")[0]}
                          </div>
                          <div className="text-[9px] opacity-65 truncate mt-0.5">{f.tag}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block font-black text-slate-700 mb-1.5">فونت تیترها (جداگانه)</label>
                  <select
                    value={cfg.fontHeading}
                    onChange={(e) => patch({ font_heading: e.target.value as HeadingFontId })}
                    className="w-full h-9 px-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                  >
                    <option value="same">همسان با متن اصلی</option>
                    {Object.values(FONT_OPTIONS).map((f) => (
                      <option key={f.id} value={f.id} disabled={f.id === "custom" && !cfg.customFontUrl}>
                        {f.id === "custom" && cfg.customFontName ? cfg.customFontName : f.name}
                      </option>
                    ))}
                  </select>
                </div>

                <label className="flex items-center justify-center gap-1.5 w-full py-2.5 px-3 rounded-xl border border-dashed border-indigo-300 bg-indigo-50/50 hover:bg-indigo-50 text-indigo-700 font-bold cursor-pointer transition">
                  <UploadIcon className="w-4 h-4" />
                  {uploadingFont ? "در حال آپلود فونت..." : "آپلود فونت دلخواه (.woff2 / .ttf)"}
                  <input
                    type="file"
                    accept=".woff2,.woff,.ttf,.otf"
                    disabled={uploadingFont}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) handleFontUpload(f);
                      e.target.value = "";
                    }}
                    className="hidden"
                  />
                </label>

                <div>
                  <div className="flex justify-between font-bold text-slate-600 mb-1">
                    <span>اندازه کلی متن سایت</span>
                    <span className="font-mono text-indigo-600">{cfg.fontScale}%</span>
                  </div>
                  <input
                    type="range"
                    min={85}
                    max={120}
                    value={cfg.fontScale}
                    onChange={(e) => patch({ font_scale: e.target.value })}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-600 mb-1">
                    <span>اندازه تیتر اصلی هیرو</span>
                    <span className="font-mono text-indigo-600">{cfg.heroTitleSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={24}
                    max={64}
                    value={cfg.heroTitleSize}
                    onChange={(e) => patch({ hero_title_size: e.target.value })}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-600 mb-1">
                    <span>اندازه تیتر بخش‌ها</span>
                    <span className="font-mono text-indigo-600">{cfg.sectionTitleSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={18}
                    max={38}
                    value={cfg.sectionTitleSize}
                    onChange={(e) => patch({ section_title_size: e.target.value })}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1.5">ضخامت تیترها</label>
                  <div className="grid grid-cols-4 gap-1">
                    {(["600", "700", "800", "900"] as const).map((w) => (
                      <button
                        key={w}
                        type="button"
                        onClick={() => patch({ heading_weight: w })}
                        className={`py-1.5 rounded-lg border text-[11px] font-bold ${
                          cfg.headingWeight === w
                            ? "bg-slate-900 text-white border-slate-900"
                            : "border-slate-200 text-slate-600"
                        }`}
                      >
                        {w}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* تب ۲: هدر و ابعاد صفحه */}
            {tab === "header" && (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between font-bold text-slate-600 mb-1">
                    <span>ارتفاع هدر بالای سایت</span>
                    <span className="font-mono text-indigo-600">{cfg.headerHeight}px</span>
                  </div>
                  <input
                    type="range"
                    min={54}
                    max={128}
                    value={cfg.headerHeight}
                    onChange={(e) => patch({ header_height: e.target.value })}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-600 mb-1">
                    <span>اندازه لوگو در هدر</span>
                    <span className="font-mono text-indigo-600">{cfg.logoSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={26}
                    max={84}
                    value={cfg.logoSize}
                    onChange={(e) => patch({ logo_size: e.target.value })}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-600 mb-1">
                    <span>اندازه نام برند در هدر</span>
                    <span className="font-mono text-indigo-600">{cfg.storeNameSize}px</span>
                  </div>
                  <input
                    type="range"
                    min={13}
                    max={30}
                    value={cfg.storeNameSize}
                    onChange={(e) => patch({ store_name_size: e.target.value })}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1.5">تراز منوی دسته‌بندی</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: "start", label: "راست‌چین" },
                      { id: "center", label: "وسط‌چین" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ header_nav_align: opt.id })}
                        className={`py-2 rounded-xl border text-[11px] font-bold ${
                          cfg.headerNavAlign === opt.id
                            ? "bg-slate-900 text-white border-slate-900"
                            : "border-slate-200 text-slate-600"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 border border-slate-200 cursor-pointer font-bold">
                  <span>چسبندگی هدر هنگام اسکرول</span>
                  <input
                    type="checkbox"
                    checked={cfg.headerSticky}
                    onChange={(e) => patch({ header_sticky: e.target.checked ? "true" : "false" })}
                    className="w-4 h-4 accent-indigo-600"
                  />
                </label>

                <div>
                  <label className="block font-bold text-slate-600 mb-1.5">حداکثر عرض سایت</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {(Object.keys(CONTAINER_WIDTH_MAP) as ContainerWidthMode[]).map((cw) => (
                      <button
                        key={cw}
                        type="button"
                        onClick={() => patch({ container_width: cw })}
                        className={`py-2 px-1.5 rounded-xl border text-[11px] font-bold ${
                          cfg.containerWidth === cw
                            ? "bg-slate-900 text-white border-slate-900"
                            : "border-slate-200 text-slate-600"
                        }`}
                      >
                        {CONTAINER_WIDTH_MAP[cw].label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1.5">فاصله بین بخش‌ها</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(Object.keys(SECTION_SPACING_MAP) as SectionSpacingMode[]).map((sp) => (
                      <button
                        key={sp}
                        type="button"
                        onClick={() => patch({ section_spacing: sp })}
                        className={`py-2 rounded-xl border text-[11px] font-bold ${
                          cfg.sectionSpacing === sp
                            ? "bg-slate-900 text-white border-slate-900"
                            : "border-slate-200 text-slate-600"
                        }`}
                      >
                        {SECTION_SPACING_MAP[sp].label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* تب ۳: اندازه، زوم و جایگاه تصاویر */}
            {tab === "images" && (
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between font-bold text-slate-600 mb-1">
                    <span>ارتفاع تصویر هیرو</span>
                    <span className="font-mono text-indigo-600">{cfg.heroHeight}px</span>
                  </div>
                  <input
                    type="range"
                    min={260}
                    max={720}
                    step={10}
                    value={cfg.heroHeight}
                    onChange={(e) => patch({ hero_height: e.target.value })}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-600 mb-1">
                    <span>بزرگ‌نمایی (زوم) عکس هیرو</span>
                    <span className="font-mono text-indigo-600">{cfg.heroImageScale}%</span>
                  </div>
                  <input
                    type="range"
                    min={100}
                    max={145}
                    value={cfg.heroImageScale}
                    onChange={(e) => patch({ hero_image_scale: e.target.value })}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1.5">جایگاه عکس هیرو</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: "left" as HeroImagePosMode, label: "چپ" },
                      { id: "right" as HeroImagePosMode, label: "راست" },
                      { id: "top" as HeroImagePosMode, label: "تمام‌عرض بالا" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ hero_image_pos: opt.id })}
                        className={`py-2 rounded-xl border text-[11px] font-bold ${
                          cfg.heroImagePos === opt.id
                            ? "bg-slate-900 text-white border-slate-900"
                            : "border-slate-200 text-slate-600"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1.5">نسبت عکس به متن هیرو</label>
                  <select
                    value={cfg.heroSplit}
                    onChange={(e) => patch({ hero_split: e.target.value as HeroSplitMode })}
                    className="w-full h-9 px-2.5 rounded-xl border border-slate-200 bg-white text-xs font-bold"
                  >
                    {(Object.keys(HERO_SPLIT_MAP) as HeroSplitMode[]).map((k) => (
                      <option key={k} value={k}>
                        {HERO_SPLIT_MAP[k].label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">Fit عکس هیرو</label>
                    <select
                      value={cfg.heroImageFit}
                      onChange={(e) => patch({ hero_image_fit: e.target.value })}
                      className="w-full h-9 px-2 rounded-xl border border-slate-200 bg-white text-[11px] font-bold"
                    >
                      <option value="cover">پر کردن (Cover)</option>
                      <option value="contain">نمایش کامل (Contain)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">نقطه کانونی</label>
                    <select
                      value={cfg.heroImageFocus}
                      onChange={(e) => patch({ hero_image_focus: e.target.value })}
                      className="w-full h-9 px-2 rounded-xl border border-slate-200 bg-white text-[11px] font-bold"
                    >
                      <option value="center">وسط</option>
                      <option value="top">بالا</option>
                      <option value="bottom">پایین</option>
                    </select>
                  </div>
                </div>

                <hr className="border-slate-200" />

                <div>
                  <div className="flex justify-between font-bold text-slate-600 mb-1">
                    <span>گردی گوشه تصاویر</span>
                    <span className="font-mono text-indigo-600">{cfg.imageRadiusPx}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={40}
                    value={parseInt(cfg.imageRadiusPx, 10) || 0}
                    onChange={(e) => patch({ card_image_radius_px: e.target.value })}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-600 mb-1">
                    <span>مقیاس/زوم عکس محصولات</span>
                    <span className="font-mono text-indigo-600">{cfg.cardImageScale}%</span>
                  </div>
                  <input
                    type="range"
                    min={80}
                    max={130}
                    value={cfg.cardImageScale}
                    onChange={(e) => patch({ card_image_scale: e.target.value })}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1.5">نحوه نمایش عکس کارت محصول</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: "cover", label: "پر کردن قاب" },
                      { id: "contain", label: "نمایش کامل بدون برش" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ card_image_fit: opt.id })}
                        className={`py-2 rounded-xl border text-[11px] font-bold ${
                          cfg.cardImageFit === opt.id
                            ? "bg-slate-900 text-white border-slate-900"
                            : "border-slate-200 text-slate-600"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <hr className="border-slate-200" />

                <div>
                  <div className="flex justify-between font-bold text-slate-600 mb-1">
                    <span>ارتفاع بنر پایین صفحه</span>
                    <span className="font-mono text-indigo-600">{cfg.bottomBannerHeight}px</span>
                  </div>
                  <input
                    type="range"
                    min={180}
                    max={540}
                    step={10}
                    value={cfg.bottomBannerHeight}
                    onChange={(e) => patch({ bottom_banner_height: e.target.value })}
                    className="w-full accent-indigo-600"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1.5">جایگاه عکس بنر پایین</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: "right", label: "سمت راست" },
                      { id: "left", label: "سمت چپ" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ bottom_banner_img_pos: opt.id })}
                        className={`py-2 rounded-xl border text-[11px] font-bold ${
                          cfg.bottomBannerImgPos === opt.id
                            ? "bg-slate-900 text-white border-slate-900"
                            : "border-slate-200 text-slate-600"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* تب ۴: اندازه، استایل و مکان دکمه‌ها */}
            {tab === "buttons" && (
              <div className="space-y-4">
                <div>
                  <label className="block font-bold text-slate-600 mb-1.5">اندازه دکمه‌های اصلی</label>
                  <div className="grid grid-cols-4 gap-1">
                    {(Object.keys(BTN_SIZE_MAP) as ButtonSizeMode[]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => patch({ btn_size: sz })}
                        className={`py-2 rounded-xl border text-[11px] font-bold ${
                          cfg.btnSize === sz
                            ? "bg-slate-900 text-white border-slate-900"
                            : "border-slate-200 text-slate-600"
                        }`}
                      >
                        {BTN_SIZE_MAP[sz].label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1.5">استایل دکمه‌ها</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {[
                      { id: "solid" as ButtonStyleMode, label: "توپر" },
                      { id: "outline" as ButtonStyleMode, label: "خط‌دار" },
                      { id: "shadow" as ButtonStyleMode, label: "سایه‌دار" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ btn_style: opt.id })}
                        className={`py-2 rounded-xl border text-[11px] font-bold ${
                          cfg.btnStyle === opt.id
                            ? "bg-slate-900 text-white border-slate-900"
                            : "border-slate-200 text-slate-600"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <div className="flex justify-between font-bold text-slate-600 mb-1">
                    <span>گردی گوشه دکمه‌ها</span>
                    <span className="font-mono text-indigo-600">{cfg.radius.btn}</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={36}
                    value={Math.min(36, parseInt(cfg.radius.btn, 10) || 10)}
                    onChange={(e) => patch({ btn_radius_px: e.target.value })}
                    className="w-full accent-indigo-600"
                  />
                  <div className="flex justify-between mt-1">
                    <button type="button" onClick={() => patch({ btn_radius_px: "0" })} className="text-[10px] text-slate-500 hover:text-slate-900">تیز</button>
                    <button type="button" onClick={() => patch({ btn_radius_px: "12" })} className="text-[10px] text-slate-500 hover:text-slate-900">متعادل</button>
                    <button type="button" onClick={() => patch({ btn_radius_px: "999" })} className="text-[10px] text-slate-500 hover:text-slate-900">کپسولی</button>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-slate-600 mb-1.5">مکان دکمه‌های هیرو</label>
                  <div className="grid grid-cols-4 gap-1">
                    {[
                      { id: "start", label: "راست" },
                      { id: "center", label: "وسط" },
                      { id: "end", label: "چپ" },
                      { id: "stretch", label: "تمام‌عرض" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ hero_btn_align: opt.id })}
                        className={`py-2 rounded-xl border text-[11px] font-bold ${
                          cfg.heroBtnAlign === opt.id
                            ? "bg-slate-900 text-white border-slate-900"
                            : "border-slate-200 text-slate-600"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">ترتیب دکمه‌های هیرو</label>
                    <button
                      type="button"
                      onClick={() =>
                        patch({
                          hero_btn_order:
                            cfg.heroBtnOrder === "primary-first" ? "secondary-first" : "primary-first",
                        })
                      }
                      className="w-full py-2 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-bold"
                    >
                      {cfg.heroBtnOrder === "primary-first" ? "اصلی اول ⇄" : "دوم اول ⇄"}
                    </button>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">تراز متن هیرو</label>
                    <select
                      value={cfg.heroTextAlign}
                      onChange={(e) => patch({ hero_text_align: e.target.value })}
                      className="w-full h-9 px-2 rounded-xl border border-slate-200 bg-white text-[11px] font-bold"
                    >
                      <option value="right">راست‌چین</option>
                      <option value="center">وسط‌چین</option>
                      <option value="left">چپ‌چین</option>
                    </select>
                  </div>
                </div>

                <hr className="border-slate-200" />

                <div>
                  <label className="block font-bold text-slate-600 mb-1.5">مکان دکمه خرید روی کارت محصول</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: "inline", label: "کنار قیمت" },
                      { id: "full-bottom", label: "تمام‌عرض پایین" },
                      { id: "centered", label: "وسط‌چین پایین" },
                      { id: "overlay", label: "شناور روی عکس" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => patch({ card_btn_pos: opt.id })}
                        className={`py-2 rounded-xl border text-[11px] font-bold ${
                          cfg.cardBtnPos === opt.id
                            ? "bg-slate-900 text-white border-slate-900"
                            : "border-slate-200 text-slate-600"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">اندازه دکمه کارت</label>
                    <div className="grid grid-cols-3 gap-1">
                      {[
                        { id: "sm", label: "ریز" },
                        { id: "md", label: "متوسط" },
                        { id: "lg", label: "بزرگ" },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => patch({ card_btn_size: opt.id })}
                          className={`py-1.5 rounded-lg border text-[10px] font-bold ${
                            cfg.cardBtnSize === opt.id
                              ? "bg-slate-900 text-white border-slate-900"
                              : "border-slate-200 text-slate-600"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <div>
                    <label className="block font-bold text-slate-600 mb-1">برچسب و قلب کارت</label>
                    <button
                      type="button"
                      onClick={() =>
                        patch({
                          card_badge_pos: cfg.cardBadgePos === "default" ? "swapped" : "default",
                        })
                      }
                      className="w-full py-1.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 text-[11px] font-bold"
                    >
                      {cfg.cardBadgePos === "default" ? "پیش‌فرض ⇄" : "جابه‌جا ⇄"}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* تب ۵: پوسته، رنگ سریع و ترتیب بخش‌ها */}
            {tab === "theme" && (
              <div className="space-y-4">
                <div>
                  <label className="block font-bold text-slate-600 mb-1.5">پوسته رنگی آماده</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {Object.values(THEME_PRESETS).map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => patch({ theme_preset: t.id as ThemePresetId })}
                        className={`p-2 rounded-xl border text-right transition ${
                          cfg.preset.id === t.id
                            ? "border-indigo-600 ring-2 ring-indigo-100"
                            : "border-slate-200 hover:border-slate-300"
                        }`}
                      >
                        <div className="flex items-center gap-1 mb-1">
                          <span className="w-3.5 h-3.5 rounded-full border" style={{ backgroundColor: t.vars.bg }} />
                          <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: t.vars.brand }} />
                        </div>
                        <div className="text-[10px] font-black truncate">{t.name.split(" ")[0]}</div>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {[
                    { key: "custom_brand_color", label: "رنگ دکمه‌ها", val: cfg.customBrandColor || cfg.preset.vars.brand },
                    { key: "custom_bg_color", label: "پس‌زمینه", val: cfg.customBgColor || cfg.preset.vars.bg },
                    { key: "header_bg_color", label: "رنگ هدر", val: cfg.headerBgColor || cfg.preset.vars.surface },
                  ].map((c) => (
                    <label key={c.key} className="p-2 rounded-xl border border-slate-200 bg-slate-50 flex flex-col items-center gap-1 cursor-pointer">
                      <input
                        type="color"
                        value={c.val}
                        onChange={(e) => patch({ [c.key]: e.target.value })}
                        className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                      />
                      <span className="text-[10px] font-bold text-slate-600">{c.label}</span>
                    </label>
                  ))}
                </div>

                <hr className="border-slate-200" />

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="font-bold text-slate-600">ترتیب بخش‌های صفحه اصلی</span>
                    <button
                      type="button"
                      onClick={() => patch({ section_order: DEFAULT_SECTION_ORDER.join(",") })}
                      className="text-[10px] font-bold text-indigo-600 hover:underline"
                    >
                      پیش‌فرض
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {sectionOrder.map((sec: HomeSectionKey, idx: number) => (
                      <div
                        key={sec}
                        className="flex items-center justify-between px-2.5 py-2 rounded-xl bg-slate-50 border border-slate-200"
                      >
                        <span className="text-[11px] font-bold text-slate-700 truncate">
                          {idx + 1}. {HOME_SECTION_LABELS[sec]}
                        </span>
                        <div className="flex gap-1 shrink-0">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => moveSec(idx, -1)}
                            className="w-6 h-6 rounded-md bg-white border border-slate-200 hover:bg-slate-900 hover:text-white disabled:opacity-30 font-bold"
                          >
                            ↑
                          </button>
                          <button
                            type="button"
                            disabled={idx === sectionOrder.length - 1}
                            onClick={() => moveSec(idx, 1)}
                            className="w-6 h-6 rounded-md bg-white border border-slate-200 hover:bg-slate-900 hover:text-white disabled:opacity-30 font-bold"
                          >
                            ↓
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* فوتر پنل: ذخیره / لغو / رفتن به استودیو کامل */}
          <div className="p-3.5 border-t border-slate-200 bg-slate-50 space-y-2 shrink-0">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={handleSave}
                disabled={pending || !dirty}
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-black py-2.5 rounded-xl shadow-sm transition"
              >
                {pending ? "در حال ذخیره..." : dirty ? "ذخیره و انتشار" : "ذخیره شده ✓"}
              </button>
              {dirty && (
                <button
                  type="button"
                  onClick={handleRevert}
                  className="px-3 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition"
                >
                  لغو
                </button>
              )}
            </div>
            <Link
              href="/admin/appearance"
              onClick={() => setOpen(false)}
              className="block text-center text-[11px] font-bold text-slate-500 hover:text-indigo-600 transition"
            >
              باز کردن استودیوی کامل طراحی، متن‌ها و بکاپ JSON ←
            </Link>
          </div>
        </aside>
      )}
    </div>
  );
}
