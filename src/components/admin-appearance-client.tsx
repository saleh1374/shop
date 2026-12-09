"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveAppearance } from "@/app/admin/actions";
import { useToast } from "@/components/toast-provider";
import { toToman } from "@/lib/format";
import {
  THEME_PRESETS,
  LAYOUT_MODES,
  IMAGE_RADIUS_MAP,
  RADIUS_MAP,
  isValidHexColor,
  type ThemePresetId,
  type StoreLayoutMode,
  type CardAspectMode,
  type RadiusStyle,
  type ImageRadiusMode,
  type CardStyleMode,
  type HeaderStyleMode,
  type GridColumnsMode,
  type GridGapMode,
} from "@/lib/theme";
import { UploadIcon, CheckIcon, ExternalLinkIcon, SlidersIcon } from "@/components/icons";

type PreviewProduct = {
  id: string;
  name: string;
  brand: string | null;
  price: number;
  imageUrl: string;
};

type StudioTab = "skins" | "colors" | "media" | "texts";

const QUICK_COMBINATIONS: {
  label: string;
  desc: string;
  preset: ThemePresetId;
  layout: StoreLayoutMode;
  aspect: CardAspectMode;
  radius: RadiusStyle;
  imgRadius: ImageRadiusMode;
  cardStyle: CardStyleMode;
  headerStyle: HeaderStyleMode;
  cols: GridColumnsMode;
  gap: GridGapMode;
}[] = [
  {
    label: "بوتیک کیف و کفش چرم",
    desc: "پوسته چرم + کارت قدی ۳:۴ + عکس نرم",
    preset: "espresso",
    layout: "fashion",
    aspect: "portrait",
    radius: "soft",
    imgRadius: "soft",
    cardStyle: "minimal",
    headerStyle: "classic",
    cols: "4",
    gap: "normal",
  },
  {
    label: "گالری بدلیجات و طلا",
    desc: "پوسته لوکس طلایی + هدر وسط + ۳ ستون باز",
    preset: "luxury",
    layout: "jewelry",
    aspect: "square",
    radius: "sharp",
    imgRadius: "none",
    cardStyle: "bordered",
    headerStyle: "centered",
    cols: "3",
    gap: "airy",
  },
  {
    label: "فروشگاه آرایشی و عطر",
    desc: "پوسته رزگلد + عکس‌های نرم ۲۴px + سایه‌دار",
    preset: "rose",
    layout: "multi",
    aspect: "portrait",
    radius: "rounded",
    imgRadius: "rounded",
    cardStyle: "elevated",
    headerStyle: "centered",
    cols: "4",
    gap: "normal",
  },
  {
    label: "تک‌محصولی پرمیوم",
    desc: "لندینگ فروش مستقیم + پوسته تیره پرمیوم",
    preset: "midnight",
    layout: "single",
    aspect: "square",
    radius: "soft",
    imgRadius: "soft",
    cardStyle: "bordered",
    headerStyle: "classic",
    cols: "4",
    gap: "normal",
  },
  {
    label: "کاتالوگ دیجیتال سریع",
    desc: "پوسته تکنولوژی + ۵ ستون فشرده",
    preset: "tech",
    layout: "catalog",
    aspect: "square",
    radius: "soft",
    imgRadius: "subtle",
    cardStyle: "bordered",
    headerStyle: "classic",
    cols: "5",
    gap: "compact",
  },
];

const BUILTIN_MEDIA_GALLERY = [
  { label: "بوتیک و کلکسیون مدرن", url: "/uploads/banners/hero-editorial.webp" },
  { label: "عکاسی ادیتوریال فروشگاه", url: "/uploads/banners/promo-editorial.webp" },
];

export default function AdminAppearanceClient({
  settings,
  products,
}: {
  settings: Record<string, string>;
  products: PreviewProduct[];
}) {
  const router = useRouter();
  const { toast } = useToast();
  const [tab, setTab] = useState<StudioTab>("skins");

  // هویت و پوسته
  const [storeName, setStoreName] = useState(settings.store_name ?? "فروشگاه");
  const [storeTagline, setStoreTagline] = useState(
    settings.store_tagline ?? "خرید آنلاین با ضمانت اصالت و ارسال سریع"
  );
  const [announcementText, setAnnouncementText] = useState(
    settings.announcement_text ??
      "ارسال رایگان برای سفارش‌های بالای ۳ میلیون تومان — ضمانت اصالت و ۷ روز بازگشت کالا"
  );
  const [preset, setPreset] = useState<ThemePresetId>(
    (settings.theme_preset as ThemePresetId) || "minimal"
  );
  const [layoutMode, setLayoutMode] = useState<StoreLayoutMode>(
    (settings.store_layout as StoreLayoutMode) || "multi"
  );
  const [cardAspect, setCardAspect] = useState<CardAspectMode>(
    (settings.card_aspect as CardAspectMode) || "square"
  );
  const [radiusStyle, setRadiusStyle] = useState<RadiusStyle>(
    (settings.radius_style as RadiusStyle) || "soft"
  );
  const [imageRadius, setImageRadius] = useState<ImageRadiusMode>(
    (settings.image_radius as ImageRadiusMode) || "none"
  );
  const [cardStyle, setCardStyle] = useState<CardStyleMode>(
    (settings.card_style as CardStyleMode) || "bordered"
  );
  const [headerStyle, setHeaderStyle] = useState<HeaderStyleMode>(
    (settings.header_style as HeaderStyleMode) || "classic"
  );
  const [gridColumns, setGridColumns] = useState<GridColumnsMode>(
    (settings.grid_columns as GridColumnsMode) || "4"
  );
  const [gridGap, setGridGap] = useState<GridGapMode>(
    (settings.grid_gap as GridGapMode) || "normal"
  );
  const [featuredProductId, setFeaturedProductId] = useState(
    settings.featured_product_id ?? products[0]?.id ?? ""
  );
  const [brandStory, setBrandStory] = useState(
    settings.brand_story ??
      "ما هر محصول را با وسواس در کیفیت ساخت، اصالت مواد اولیه و جزئیات طراحی انتخاب می‌کنیم تا تجربه‌ای ماندگار از خرید آنلاین بسازیم."
  );

  // رنگ‌بندی آزاد تک‌تک بخش‌ها
  const [customBrandColor, setCustomBrandColor] = useState(settings.custom_brand_color ?? "");
  const [customBgColor, setCustomBgColor] = useState(settings.custom_bg_color ?? "");
  const [customSurfaceColor, setCustomSurfaceColor] = useState(settings.custom_surface_color ?? "");
  const [customInkColor, setCustomInkColor] = useState(settings.custom_ink_color ?? "");
  const [announcementBgColor, setAnnouncementBgColor] = useState(settings.announcement_bg_color ?? "");
  const [headerBgColor, setHeaderBgColor] = useState(settings.header_bg_color ?? "");
  const [headerTextColor, setHeaderTextColor] = useState(settings.header_text_color ?? "");
  const [footerBgColor, setFooterBgColor] = useState(settings.footer_bg_color ?? "");
  const [footerTextColor, setFooterTextColor] = useState(settings.footer_text_color ?? "");

  // تصاویر هدر، هیرو، بنر پایین و لوگو
  const [logo, setLogo] = useState(settings.store_logo ?? "");
  const [headerBgImage, setHeaderBgImage] = useState(settings.header_bg_image ?? "");
  const [headerBgOverlay, setHeaderBgOverlay] = useState(Number(settings.header_bg_overlay ?? "55") || 55);
  const [heroImageUrl, setHeroImageUrl] = useState(settings.hero_image_url ?? "");
  const [bottomBannerImage, setBottomBannerImage] = useState(settings.bottom_banner_image ?? "");

  // متن‌های قابل ویرایش کل صفحه
  const [heroEyebrow, setHeroEyebrow] = useState(settings.hero_eyebrow ?? "");
  const [heroTitle, setHeroTitle] = useState(settings.hero_title ?? "");
  const [heroSubtitle, setHeroSubtitle] = useState(settings.hero_subtitle ?? "");
  const [heroButtonText, setHeroButtonText] = useState(settings.hero_button_text ?? "");
  const [heroButtonLink, setHeroButtonLink] = useState(settings.hero_button_link ?? "/products");
  const [heroSecondaryText, setHeroSecondaryText] = useState(settings.hero_secondary_text ?? "");
  const [categoriesTitle, setCategoriesTitle] = useState(settings.categories_title ?? "");
  const [featuredTitle, setFeaturedTitle] = useState(settings.featured_title ?? "");
  const [latestTitle, setLatestTitle] = useState(settings.latest_title ?? "");
  const [bottomBannerTitle, setBottomBannerTitle] = useState(settings.bottom_banner_title ?? "");
  const [bottomBannerSubtitle, setBottomBannerSubtitle] = useState(settings.bottom_banner_subtitle ?? "");
  const [bottomBannerButton, setBottomBannerButton] = useState(settings.bottom_banner_button ?? "");
  const [footerCopyright, setFooterCopyright] = useState(settings.footer_copyright ?? "");

  const [perk1Title, setPerk1Title] = useState(settings.perk_1_title ?? "ارسال سریع و ایمن");
  const [perk1Desc, setPerk1Desc] = useState(settings.perk_1_desc ?? "تحویل به سراسر کشور");
  const [perk2Title, setPerk2Title] = useState(settings.perk_2_title ?? "ضمانت اصالت کالا");
  const [perk2Desc, setPerk2Desc] = useState(settings.perk_2_desc ?? "بررسی کیفی پیش از ارسال");
  const [perk3Title, setPerk3Title] = useState(settings.perk_3_title ?? "پرداخت مطمئن");
  const [perk3Desc, setPerk3Desc] = useState(settings.perk_3_desc ?? "درگاه شاپرک و تایید امن");
  const [perk4Title, setPerk4Title] = useState(settings.perk_4_title ?? "پشتیبانی پاسخگو");
  const [perk4Desc, setPerk4Desc] = useState(settings.perk_4_desc ?? "همراه شما در تمام مراحل خرید");

  // سوییچ بخش‌ها
  const [showAnnouncement, setShowAnnouncement] = useState((settings.show_announcement ?? "true") !== "false");
  const [showPerks, setShowPerks] = useState((settings.show_perks ?? "true") !== "false");
  const [showCategories, setShowCategories] = useState((settings.show_categories ?? "true") !== "false");
  const [showFeatured, setShowFeatured] = useState((settings.show_featured ?? "true") !== "false");
  const [showLatest, setShowLatest] = useState((settings.show_latest ?? "true") !== "false");
  const [showBottomBanner, setShowBottomBanner] = useState((settings.show_bottom_banner ?? "true") !== "false");
  const [showCardBrand, setShowCardBrand] = useState((settings.show_card_brand ?? "true") !== "false");
  const [showQuickAdd, setShowQuickAdd] = useState((settings.show_quick_add ?? "true") !== "false");

  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);
  const [pending, start] = useTransition();

  // محاسبه مقادیر زنده برای پیش‌نمایش
  const activePreset = THEME_PRESETS[preset] ?? THEME_PRESETS.minimal;
  const liveBg = isValidHexColor(customBgColor) ? customBgColor : activePreset.vars.bg;
  const liveSurface = isValidHexColor(customSurfaceColor) ? customSurfaceColor : activePreset.vars.surface;
  const liveInk = isValidHexColor(customInkColor) ? customInkColor : activePreset.vars.ink;
  const liveBrand = isValidHexColor(customBrandColor) ? customBrandColor : activePreset.vars.brand;
  const liveAnnBg = isValidHexColor(announcementBgColor) ? announcementBgColor : liveBrand;
  const liveHeaderBg = isValidHexColor(headerBgColor) ? headerBgColor : liveSurface;
  const liveHeaderInk = isValidHexColor(headerTextColor)
    ? headerTextColor
    : headerBgImage
    ? "#ffffff"
    : liveInk;
  const liveFooterBg = isValidHexColor(footerBgColor) ? footerBgColor : activePreset.vars.footerBg;
  const liveFooterInk = isValidHexColor(footerTextColor) ? footerTextColor : activePreset.vars.footerInk;
  const activeRadius = RADIUS_MAP[radiusStyle];
  const activeImgPx = IMAGE_RADIUS_MAP[imageRadius].px;

  const uploadImage = async (
    file: File,
    folder: "branding" | "banners",
    slot: string,
    onDone: (url: string) => void
  ) => {
    setUploadingSlot(slot);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", folder);
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) toast(data.error ?? "خطا در آپلود تصویر", "error");
      else {
        onDone(data.url);
        toast(`تصویر با فرمت سبک WebP ذخیره شد (${data.sizeKb} KB)`, "success");
      }
    } finally {
      setUploadingSlot(null);
    }
  };

  const resetAllCustomColors = () => {
    setCustomBrandColor("");
    setCustomBgColor("");
    setCustomSurfaceColor("");
    setCustomInkColor("");
    setAnnouncementBgColor("");
    setHeaderBgColor("");
    setHeaderTextColor("");
    setFooterBgColor("");
    setFooterTextColor("");
    toast("تمام رنگ‌های دستی به رنگ پیش‌فرض پوسته بازنشانی شدند", "info");
  };

  const applyQuickCombo = (c: (typeof QUICK_COMBINATIONS)[number]) => {
    setPreset(c.preset);
    setLayoutMode(c.layout);
    setCardAspect(c.aspect);
    setRadiusStyle(c.radius);
    setImageRadius(c.imgRadius);
    setCardStyle(c.cardStyle);
    setHeaderStyle(c.headerStyle);
    setGridColumns(c.cols);
    setGridGap(c.gap);
    resetAllCustomColors();
    toast(`ترکیب «${c.label}» اعمال شد — برای انتشار دکمه ذخیره را بزنید`, "info");
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData();
    const fields: Record<string, string> = {
      store_name: storeName,
      store_tagline: storeTagline,
      store_logo: logo,
      announcement_text: announcementText,
      theme_preset: preset,
      store_layout: layoutMode,
      card_aspect: cardAspect,
      radius_style: radiusStyle,
      image_radius: imageRadius,
      card_style: cardStyle,
      header_style: headerStyle,
      grid_columns: gridColumns,
      grid_gap: gridGap,
      featured_product_id: featuredProductId,
      brand_story: brandStory,
      custom_brand_color: isValidHexColor(customBrandColor) ? customBrandColor : "",
      custom_bg_color: isValidHexColor(customBgColor) ? customBgColor : "",
      custom_surface_color: isValidHexColor(customSurfaceColor) ? customSurfaceColor : "",
      custom_ink_color: isValidHexColor(customInkColor) ? customInkColor : "",
      announcement_bg_color: isValidHexColor(announcementBgColor) ? announcementBgColor : "",
      header_bg_color: isValidHexColor(headerBgColor) ? headerBgColor : "",
      header_text_color: isValidHexColor(headerTextColor) ? headerTextColor : "",
      footer_bg_color: isValidHexColor(footerBgColor) ? footerBgColor : "",
      footer_text_color: isValidHexColor(footerTextColor) ? footerTextColor : "",
      header_bg_image: headerBgImage,
      header_bg_overlay: String(headerBgOverlay),
      hero_image_url: heroImageUrl,
      hero_eyebrow: heroEyebrow,
      hero_title: heroTitle,
      hero_subtitle: heroSubtitle,
      hero_button_text: heroButtonText,
      hero_button_link: heroButtonLink,
      hero_secondary_text: heroSecondaryText,
      bottom_banner_image: bottomBannerImage,
      bottom_banner_title: bottomBannerTitle,
      bottom_banner_subtitle: bottomBannerSubtitle,
      bottom_banner_button: bottomBannerButton,
      categories_title: categoriesTitle,
      featured_title: featuredTitle,
      latest_title: latestTitle,
      perk_1_title: perk1Title,
      perk_1_desc: perk1Desc,
      perk_2_title: perk2Title,
      perk_2_desc: perk2Desc,
      perk_3_title: perk3Title,
      perk_3_desc: perk3Desc,
      perk_4_title: perk4Title,
      perk_4_desc: perk4Desc,
      footer_copyright: footerCopyright,
    };

    for (const [k, v] of Object.entries(fields)) {
      fd.set(k, v);
    }

    if (showAnnouncement) fd.set("show_announcement", "on");
    if (showPerks) fd.set("show_perks", "on");
    if (showCategories) fd.set("show_categories", "on");
    if (showFeatured) fd.set("show_featured", "on");
    if (showLatest) fd.set("show_latest", "on");
    if (showBottomBanner) fd.set("show_bottom_banner", "on");
    if (showCardBrand) fd.set("show_card_brand", "on");
    if (showQuickAdd) fd.set("show_quick_add", "on");

    start(async () => {
      const res = await saveAppearance(fd);
      if (res?.ok) {
        toast("تمام تغییرات رنگ، تصاویر هدر، متن‌ها و پوسته سایت منتشر شد", "success");
        router.refresh();
      }
    });
  };

  const sampleProducts = products.slice(0, 3);
  const previewAspectClass =
    cardAspect === "portrait" ? "aspect-[3/4]" : cardAspect === "landscape" ? "aspect-[4/3]" : "aspect-square";

  const tabs: { id: StudioTab; label: string }[] = [
    { id: "skins", label: "۱. پوسته، چیدمان و کارت‌ها" },
    { id: "colors", label: "۲. رنگ‌بندی آزاد هر بخش" },
    { id: "media", label: "۳. عکس‌های هدر، هیرو و بنر" },
    { id: "texts", label: "۴. ویرایش متن‌های سایت" },
  ];

  const colorPickers: {
    label: string;
    desc: string;
    value: string;
    fallback: string;
    onChange: (v: string) => void;
  }[] = [
    { label: "رنگ پس‌زمینه کل سایت", desc: "رنگ پس‌زمینه اصلی صفحات", value: customBgColor, fallback: activePreset.vars.bg, onChange: setCustomBgColor },
    { label: "رنگ کارت‌ها و باکس‌ها", desc: "رنگ زمینه کارت محصول و پنل‌ها", value: customSurfaceColor, fallback: activePreset.vars.surface, onChange: setCustomSurfaceColor },
    { label: "رنگ متن‌های اصلی", desc: "تیترها و نوشته‌های اصلی", value: customInkColor, fallback: activePreset.vars.ink, onChange: setCustomInkColor },
    { label: "رنگ دکمه‌ها و برند", desc: "دکمه خرید، برچسب‌ها و اکشن‌ها", value: customBrandColor, fallback: activePreset.vars.brand, onChange: setCustomBrandColor },
    { label: "رنگ پس‌زمینه هدر", desc: "نوار منو و لوگوی بالای سایت", value: headerBgColor, fallback: activePreset.vars.surface, onChange: setHeaderBgColor },
    { label: "رنگ متن و آیکون هدر", desc: "نام برند و لینک‌های بالای سایت", value: headerTextColor, fallback: activePreset.vars.ink, onChange: setHeaderTextColor },
    { label: "رنگ نوار اعلان بالا", desc: "نوار باریک اطلاع‌رسانی بالای هدر", value: announcementBgColor, fallback: liveBrand, onChange: setAnnouncementBgColor },
    { label: "رنگ پس‌زمینه فوتر", desc: "بخش پایانی سایت", value: footerBgColor, fallback: activePreset.vars.footerBg, onChange: setFooterBgColor },
    { label: "رنگ متن‌های فوتر", desc: "لینک‌ها و توضیحات پایین سایت", value: footerTextColor, fallback: activePreset.vars.footerInk, onChange: setFooterTextColor },
  ];

  return (
    <form onSubmit={handleSubmit} className="space-y-6 max-w-6xl">
      {/* هدر استودیو */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-slate-900 flex items-center gap-2">
            <SlidersIcon className="w-5 h-5 text-indigo-600" />
            استودیوی کامل طراحی، رنگ‌بندی، عکس و متن سایت
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            هر رنگ، عکس هدر، بنر، نرمی تصاویر و هر متنی در سایت را اینجا تغییر دهید و زنده ببینید
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Link
            href="/"
            target="_blank"
            className="inline-flex items-center gap-1.5 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold px-3.5 py-2.5 rounded-xl"
          >
            <ExternalLinkIcon className="w-4 h-4" />
            مشاهده زنده سایت
          </Link>
          <button
            type="submit"
            disabled={pending || Boolean(uploadingSlot)}
            className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-xs font-black px-5 py-2.5 rounded-xl shadow-sm transition"
          >
            {pending ? "در حال انتشار..." : "ذخیره و انتشار تغییرات"}
          </button>
        </div>
      </div>

      {/* پیش‌نمایش زنده تعاملی (هدر + هیرو + کارت‌ها + فوتر) */}
      <div className="bg-white rounded-3xl border border-slate-200 p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-xs font-black text-slate-900">پیش‌نمایش زنده (قبل از ذخیره)</span>
            <span className="text-[11px] text-slate-400 mr-2">
              {activePreset.name} • نرمی عکس: {IMAGE_RADIUS_MAP[imageRadius].label} • {gridColumns} ستون
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_COMBINATIONS.map((c) => (
              <button
                key={c.label}
                type="button"
                onClick={() => applyQuickCombo(c)}
                title={c.desc}
                className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-900 hover:text-white text-slate-700 transition"
              >
                ✦ {c.label}
              </button>
            ))}
          </div>
        </div>

        <div
          className="rounded-2xl border overflow-hidden transition-all duration-300"
          style={{ backgroundColor: liveBg, borderColor: activePreset.vars.border, color: liveInk }}
        >
          {showAnnouncement && announcementText && (
            <div
              className="text-[10px] font-bold text-center py-1.5 px-3 truncate"
              style={{ backgroundColor: liveAnnBg, color: "#ffffff" }}
            >
              {announcementText}
            </div>
          )}

          {/* پیش‌نمایش زنده هدر (با رنگ یا عکس پس‌زمینه) */}
          <div
            className="relative border-b overflow-hidden"
            style={{
              backgroundColor: liveHeaderBg,
              borderColor: activePreset.vars.border,
              color: liveHeaderInk,
            }}
          >
            {headerBgImage && (
              <>
                <Image src={headerBgImage} alt="پس‌زمینه هدر" fill sizes="900px" className="object-cover" />
                <div
                  className="absolute inset-0"
                  style={{ backgroundColor: `rgba(0,0,0,${headerBgOverlay / 100})` }}
                />
              </>
            )}
            <div
              className={`relative px-4 py-3.5 flex items-center gap-3 ${
                headerStyle === "centered" ? "justify-center" : "justify-between"
              }`}
            >
              <div className="flex items-center gap-2">
                {logo ? (
                  <div className="relative w-7 h-7 rounded-md overflow-hidden border bg-white shrink-0">
                    <Image src={logo} alt="لوگو" fill sizes="28px" className="object-contain p-0.5" />
                  </div>
                ) : (
                  <span
                    className="w-7 h-7 flex items-center justify-center font-black text-xs shrink-0"
                    style={{
                      backgroundColor: liveBrand,
                      color: activePreset.vars.brandFg,
                      borderRadius: activeRadius.btn,
                    }}
                  >
                    {(storeName || "ف").charAt(0)}
                  </span>
                )}
                <div>
                  <div className="text-xs font-black leading-tight">{storeName || "نام فروشگاه"}</div>
                  {storeTagline && (
                    <div className="text-[9px] opacity-80 truncate max-w-[180px]">{storeTagline}</div>
                  )}
                </div>
              </div>

              {headerStyle === "classic" && (
                <div className="flex items-center gap-2">
                  <span
                    className="hidden sm:inline-block h-6 w-32 border text-[9px] px-2 leading-6 opacity-75"
                    style={{
                      backgroundColor: headerBgImage ? "rgba(255,255,255,0.18)" : activePreset.vars.surfaceAlt,
                      borderColor: headerBgImage ? "rgba(255,255,255,0.3)" : activePreset.vars.border,
                      borderRadius: activeRadius.btn,
                    }}
                  >
                    جستجو در محصولات...
                  </span>
                  <span
                    className="h-6 px-2.5 text-[10px] font-bold flex items-center"
                    style={{
                      backgroundColor: liveBrand,
                      color: activePreset.vars.brandFg,
                      borderRadius: activeRadius.btn,
                    }}
                  >
                    سبد خرید
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* پیش‌نمایش مینی هیرو + ۳ کارت محصول */}
          <div className="p-4 space-y-3">
            <div
              className="grid grid-cols-12 overflow-hidden border"
              style={{
                backgroundColor: liveSurface,
                borderColor: activePreset.vars.border,
                borderRadius: activeRadius.card,
              }}
            >
              <div className="col-span-7 p-3.5 flex flex-col justify-center gap-1.5">
                <div className="text-[9px] font-bold" style={{ color: liveBrand }}>
                  {heroEyebrow || storeTagline || storeName}
                </div>
                <div className="text-xs sm:text-sm font-black leading-snug line-clamp-1">
                  {heroTitle || `کلکسیون برگزیده ${storeName}`}
                </div>
                <div className="text-[10px] opacity-70 line-clamp-1">
                  {heroSubtitle || "انتخابی دقیق از محصولات اصیل با ارسال سریع"}
                </div>
                <div className="pt-1">
                  <span
                    className="inline-block text-[9px] font-bold px-3 py-1"
                    style={{
                      backgroundColor: liveBrand,
                      color: activePreset.vars.brandFg,
                      borderRadius: activeRadius.btn,
                    }}
                  >
                    {heroButtonText || "مشاهده محصولات"}
                  </span>
                </div>
              </div>
              <div className="col-span-5 relative min-h-[96px]" style={{ backgroundColor: activePreset.vars.surfaceAlt }}>
                <Image
                  src={heroImageUrl || "/uploads/banners/hero-editorial.webp"}
                  alt="هیرو"
                  fill
                  sizes="320px"
                  className="object-cover"
                />
              </div>
            </div>

            <div
              className={`grid grid-cols-3 ${
                gridGap === "compact" ? "gap-2" : gridGap === "airy" ? "gap-5" : "gap-3"
              }`}
            >
              {sampleProducts.map((p) => (
                <div
                  key={p.id}
                  className="overflow-hidden transition-all"
                  style={{
                    backgroundColor: cardStyle === "minimal" ? "transparent" : liveSurface,
                    border:
                      cardStyle === "bordered"
                        ? `1px solid ${activePreset.vars.border}`
                        : "1px solid transparent",
                    boxShadow:
                      cardStyle === "elevated" ? "0 8px 20px -10px rgba(15,23,42,0.22)" : "none",
                    borderRadius: activeRadius.card,
                    padding: cardStyle === "minimal" ? "0px" : imageRadius === "none" ? "0px" : "6px",
                  }}
                >
                  <div
                    className={`relative ${previewAspectClass} overflow-hidden`}
                    style={{ backgroundColor: activePreset.vars.surfaceAlt, borderRadius: activeImgPx }}
                  >
                    {p.imageUrl && (
                      <Image src={p.imageUrl} alt={p.name} fill sizes="180px" className="object-cover" />
                    )}
                  </div>
                  <div className="pt-2 px-1.5 pb-1.5 space-y-1">
                    {showCardBrand && p.brand && (
                      <div className="text-[9px] opacity-60 truncate">{p.brand}</div>
                    )}
                    <div className="text-[11px] font-bold truncate">{p.name}</div>
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-[10px] font-black">{toToman(p.price)}</span>
                      {showQuickAdd && (
                        <span
                          className="text-[9px] font-bold px-2 py-0.5"
                          style={{
                            backgroundColor: liveBrand,
                            color: activePreset.vars.brandFg,
                            borderRadius: activeRadius.btn,
                          }}
                        >
                          + سبد
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* مینی فوتر زنده */}
          <div
            className="px-4 py-2 text-[10px] flex items-center justify-between"
            style={{ backgroundColor: liveFooterBg, color: liveFooterInk }}
          >
            <span className="truncate">{footerCopyright || `تمامی حقوق برای «${storeName}» محفوظ است.`}</span>
            <span className="opacity-70">{storeName}</span>
          </div>
        </div>
      </div>

      {/* تب‌های استودیو */}
      <div className="flex flex-wrap gap-2 bg-white p-2 rounded-2xl border border-slate-200">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`flex-1 min-w-[140px] py-2.5 px-4 rounded-xl text-xs font-black transition ${
              tab === t.id
                ? "bg-slate-900 text-white shadow-sm"
                : "text-slate-600 hover:bg-slate-100"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* =================================================================
          تب ۱: پوسته، چیدمان و کارت‌ها
         ================================================================= */}
      {tab === "skins" && (
        <div className="space-y-6">
          {/* ۱۲ پوسته */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <div>
              <h2 className="font-black text-slate-900 text-base">انتخاب پوسته آماده (۱۲ قالب تخصصی)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                می‌توانید یکی از این پوسته‌ها را انتخاب کنید و سپس در تب «رنگ‌بندی آزاد هر بخش» هر رنگی را دلخواه تغییر دهید
              </p>
            </div>
            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {Object.values(THEME_PRESETS).map((t) => {
                const active = preset === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setPreset(t.id)}
                    className={`text-right rounded-2xl border-2 p-3.5 transition ${
                      active ? "border-indigo-600 ring-2 ring-indigo-100" : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div
                      className="h-14 rounded-xl mb-2.5 p-2 flex flex-col justify-between border"
                      style={{ backgroundColor: t.vars.bg, borderColor: t.vars.border }}
                    >
                      <div className="flex items-center justify-between">
                        <span className="h-2 w-10 rounded-full" style={{ backgroundColor: t.vars.ink }} />
                        <span
                          className="h-4 px-2 rounded text-[9px] font-bold flex items-center"
                          style={{ backgroundColor: t.vars.brand, color: t.vars.brandFg }}
                        >
                          خرید
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        <div className="h-4 rounded border" style={{ backgroundColor: t.vars.surface, borderColor: t.vars.border }} />
                        <div className="h-4 rounded border" style={{ backgroundColor: t.vars.surface, borderColor: t.vars.border }} />
                        <div className="h-4 rounded border" style={{ backgroundColor: t.vars.surfaceAlt, borderColor: t.vars.border }} />
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-black text-xs text-slate-900 truncate">{t.name}</span>
                      {active ? (
                        <span className="w-5 h-5 rounded-full bg-indigo-600 text-white flex items-center justify-center shrink-0">
                          <CheckIcon className="w-3 h-3" />
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-500 shrink-0">
                          {t.tag}
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-1">{t.subtitle}</p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* ۶ چیدمان */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-black text-slate-900 text-base">نوع فروشگاه و چیدمان صفحه اصلی (۶ سبک)</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
              {LAYOUT_MODES.map((m) => {
                const active = layoutMode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => {
                      setLayoutMode(m.id);
                      if (m.id === "fashion") setCardAspect("portrait");
                      if (m.id === "jewelry") {
                        setRadiusStyle("sharp");
                        setHeaderStyle("centered");
                        setGridColumns("3");
                      }
                      if (m.id === "catalog") {
                        setGridColumns("5");
                        setGridGap("compact");
                      }
                    }}
                    className={`text-right rounded-2xl border-2 p-4 transition ${
                      active ? "border-indigo-600 bg-indigo-50/40" : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-black text-sm text-slate-900">{m.name}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                          active ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        {active ? "فعال" : m.tag}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 mt-1.5 leading-6">{m.desc}</p>
                  </button>
                );
              })}
            </div>

            {layoutMode === "single" && (
              <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-2">
                <label className="block text-xs font-black text-amber-900">محصول شاخص فروشگاه تک‌محصولی:</label>
                <select
                  value={featuredProductId}
                  onChange={(e) => setFeaturedProductId(e.target.value)}
                  className="w-full h-11 px-3 rounded-xl border border-amber-300 bg-white text-sm font-bold"
                >
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {layoutMode === "brand" && (
              <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2">
                <label className="block text-xs font-black text-slate-800">متن معرفی داستان برند:</label>
                <textarea
                  rows={2}
                  value={brandStory}
                  onChange={(e) => setBrandStory(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm"
                />
              </div>
            )}
          </div>

          {/* نرمی تصاویر، کارت‌ها و بخش‌ها */}
          <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
              <h2 className="font-black text-slate-900 text-base">نرمی دور عکس‌ها، کارت‌ها و گوشه‌ها</h2>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-600">نرمی گوشه تصاویر (کارت محصول، گالری و بنرها)</label>
                  <span className="text-[11px] font-black text-indigo-600">{IMAGE_RADIUS_MAP[imageRadius].label}</span>
                </div>
                <div className="grid grid-cols-5 gap-1.5">
                  {(Object.keys(IMAGE_RADIUS_MAP) as ImageRadiusMode[]).map((k) => (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setImageRadius(k)}
                      className={`py-2 px-1 rounded-xl border text-[11px] font-bold transition flex flex-col items-center gap-1.5 ${
                        imageRadius === k
                          ? "bg-slate-900 text-white border-slate-900"
                          : "border-slate-200 text-slate-600 hover:bg-slate-50"
                      }`}
                    >
                      <span
                        className="w-6 h-6 border-2 block"
                        style={{
                          borderRadius: IMAGE_RADIUS_MAP[k].px,
                          borderColor: imageRadius === k ? "#ffffff" : "#64748b",
                        }}
                      />
                      <span>{IMAGE_RADIUS_MAP[k].label.split(" ")[0]}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">نسبت ابعاد عکس کارت محصول</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "square" as const, label: "مربعی (۱:۱)" },
                    { id: "portrait" as const, label: "قدی فشن (۳:۴)" },
                    { id: "landscape" as const, label: "افقی (۴:۳)" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCardAspect(opt.id)}
                      className={`py-2.5 rounded-xl border text-xs font-bold transition ${
                        cardAspect === opt.id ? "bg-slate-900 text-white border-slate-900" : "border-slate-200 text-slate-600"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">استایل قاب و سایه کارت‌ها</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "bordered" as const, label: "خط‌کشی تمیز" },
                    { id: "elevated" as const, label: "سایه‌دار پرمیوم" },
                    { id: "minimal" as const, label: "بدون قاب (بوتیک)" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setCardStyle(opt.id)}
                      className={`py-2.5 rounded-xl border text-xs font-bold transition ${
                        cardStyle === opt.id ? "bg-slate-900 text-white border-slate-900" : "border-slate-200 text-slate-600"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">نرمی گوشه باکس‌ها و دکمه‌ها</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "sharp" as const, label: "تیز و رسمی" },
                    { id: "soft" as const, label: "متعادل مدرن" },
                    { id: "rounded" as const, label: "نرم و گرد" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setRadiusStyle(opt.id)}
                      className={`py-2.5 rounded-xl border text-xs font-bold transition ${
                        radiusStyle === opt.id ? "bg-slate-900 text-white border-slate-900" : "border-slate-200 text-slate-600"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
              <h2 className="font-black text-slate-900 text-base">چیدمان هدر، شبکه محصولات و نمایش بخش‌ها</h2>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-2">چیدمان هدر</label>
                  <div className="grid grid-cols-2 gap-1.5">
                    {[
                      { id: "classic" as const, label: "کلاسیک" },
                      { id: "centered" as const, label: "لوگو وسط" },
                    ].map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setHeaderStyle(opt.id)}
                        className={`py-2 rounded-xl border text-xs font-bold transition ${
                          headerStyle === opt.id ? "bg-slate-900 text-white border-slate-900" : "border-slate-200 text-slate-600"
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-600 mb-2">تعداد ستون دسکتاپ</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {(["3", "4", "5"] as GridColumnsMode[]).map((col) => (
                      <button
                        key={col}
                        type="button"
                        onClick={() => setGridColumns(col)}
                        className={`py-2 rounded-xl border text-xs font-bold transition ${
                          gridColumns === col ? "bg-slate-900 text-white border-slate-900" : "border-slate-200 text-slate-600"
                        }`}
                      >
                        {col} ستون
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-2">فاصله بین کارت‌های محصول</label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: "compact" as const, label: "فشرده" },
                    { id: "normal" as const, label: "متعادل" },
                    { id: "airy" as const, label: "باز و گالری‌ای" },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setGridGap(opt.id)}
                      className={`py-2 rounded-xl border text-xs font-bold transition ${
                        gridGap === opt.id ? "bg-slate-900 text-white border-slate-900" : "border-slate-200 text-slate-600"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                {[
                  { label: "نوار اطلاع‌رسانی بالای هدر", checked: showAnnouncement, set: setShowAnnouncement },
                  { label: "نمایش نام برند روی کارت محصول", checked: showCardBrand, set: setShowCardBrand },
                  { label: "نمایش دکمه خرید سریع روی کارت", checked: showQuickAdd, set: setShowQuickAdd },
                  { label: "نوار اعتماد و مزایای خرید", checked: showPerks, set: setShowPerks },
                  { label: "بخش دسته‌بندی محصولات", checked: showCategories, set: setShowCategories },
                  { label: "بخش محصولات منتخب / ویژه", checked: showFeatured, set: setShowFeatured },
                  { label: "بخش تازه‌ترین محصولات", checked: showLatest, set: setShowLatest },
                  { label: "بنر تبلیغاتی پایین صفحه", checked: showBottomBanner, set: setShowBottomBanner },
                ].map((sw) => (
                  <label key={sw.label} className="flex items-center justify-between p-2.5 rounded-xl bg-slate-50 cursor-pointer text-xs font-bold text-slate-700">
                    <span>{sw.label}</span>
                    <input
                      type="checkbox"
                      checked={sw.checked}
                      onChange={(e) => sw.set(e.target.checked)}
                      className="w-4 h-4 rounded accent-indigo-600"
                    />
                  </label>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          تب ۲: رنگ‌بندی آزاد هر بخش سایت
         ================================================================= */}
      {tab === "colors" && (
        <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-black text-slate-900 text-base">کنترل آزاد رنگ تمام بخش‌های سایت</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                رنگ هر قسمت از سایت (پس‌زمینه، هدر، دکمه‌ها، متن‌ها، کارت‌ها، نوار اعلان و فوتر) را جداگانه به هر رنگی دوست دارید تغییر دهید
              </p>
            </div>
            <button
              type="button"
              onClick={resetAllCustomColors}
              className="text-xs font-bold text-rose-600 border border-rose-200 hover:bg-rose-50 px-3.5 py-2 rounded-xl transition"
            >
              بازنشانی همه رنگ‌ها به پیش‌فرض پوسته
            </button>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {colorPickers.map((cp) => {
              const displayHex = isValidHexColor(cp.value) ? cp.value : cp.fallback;
              return (
                <div
                  key={cp.label}
                  className="rounded-2xl border border-slate-200 p-4 flex items-center justify-between gap-3 bg-slate-50/50"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-black text-slate-900">{cp.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{cp.desc}</div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-[11px] font-mono text-slate-600 bg-white border border-slate-200 px-2 py-0.5 rounded-md" dir="ltr">
                        {displayHex}
                      </span>
                      {cp.value && (
                        <button
                          type="button"
                          onClick={() => cp.onChange("")}
                          className="text-[10px] font-bold text-rose-600 hover:underline"
                        >
                          حذف
                        </button>
                      )}
                    </div>
                  </div>
                  <input
                    type="color"
                    value={displayHex}
                    onChange={(e) => cp.onChange(e.target.value)}
                    className="w-11 h-11 rounded-xl cursor-pointer border-2 border-white shadow-sm shrink-0 bg-transparent"
                  />
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* =================================================================
          تب ۳: عکس‌های هدر، هیرو، بنر پایین و لوگو
         ================================================================= */}
      {tab === "media" && (
        <div className="space-y-5">
          {/* ۱. تصویر پس‌زمینه هدر بالای سایت */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-black text-slate-900 text-base">۱. عکس پس‌زمینه هدر بالای سایت (اختیاری)</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  می‌توانید یک عکس زیبا برای نوار هدر بالای سایت بگذارید و میزان تیرگی روی آن را تنظیم کنید تا متن و منو کاملاً خوانا بماند
                </p>
              </div>
              {headerBgImage && (
                <button
                  type="button"
                  onClick={() => setHeaderBgImage("")}
                  className="text-xs font-bold text-rose-600 hover:underline"
                >
                  حذف عکس هدر (برگشت به رنگ ساده)
                </button>
              )}
            </div>

            <div className="grid md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-5 relative h-28 rounded-2xl border border-slate-200 bg-slate-100 overflow-hidden flex items-center justify-center">
                {headerBgImage ? (
                  <>
                    <Image src={headerBgImage} alt="پس‌زمینه هدر" fill sizes="400px" className="object-cover" />
                    <div
                      className="absolute inset-0"
                      style={{ backgroundColor: `rgba(0,0,0,${headerBgOverlay / 100})` }}
                    />
                    <span className="relative text-white text-sm font-black">{storeName}</span>
                  </>
                ) : (
                  <span className="text-xs text-slate-400">فعلاً هدر بدون عکس پس‌زمینه است</span>
                )}
              </div>

              <div className="md:col-span-7 space-y-3">
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition">
                    <UploadIcon className="w-4 h-4" />
                    {uploadingSlot === "header" ? "در حال تبدیل به WebP..." : "آپلود عکس برای هدر سایت"}
                    <input
                      type="file"
                      accept="image/*"
                      disabled={Boolean(uploadingSlot)}
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) uploadImage(f, "banners", "header", setHeaderBgImage);
                        e.target.value = "";
                      }}
                      className="hidden"
                    />
                  </label>
                  {BUILTIN_MEDIA_GALLERY.map((g) => (
                    <button
                      key={g.url}
                      type="button"
                      onClick={() => setHeaderBgImage(g.url)}
                      className="text-xs font-bold border border-slate-200 hover:border-slate-900 px-3 py-2 rounded-xl transition"
                    >
                      انتخاب: {g.label}
                    </button>
                  ))}
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs font-bold text-slate-600 mb-1">
                    <span>تیرگی فیلتر روی عکس هدر (برای خوانایی بهتر متن‌ها)</span>
                    <span className="font-mono">{headerBgOverlay}%</span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={85}
                    value={headerBgOverlay}
                    onChange={(e) => setHeaderBgOverlay(Number(e.target.value))}
                    className="w-full accent-indigo-600"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* ۲. عکس هیرو (بنر اصلی صفحه اول) */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-black text-slate-900 text-base">۲. عکس اصلی هیرو (بنر بزرگ صفحه اول)</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  عکس اصلی که در ابتدای صفحه فروشگاه کنار تیتر و دکمه خرید نمایش داده می‌شود (خودکار به WebP بهینه تبدیل می‌شود)
                </p>
              </div>
              {heroImageUrl && (
                <button type="button" onClick={() => setHeroImageUrl("")} className="text-xs font-bold text-rose-600 hover:underline">
                  بازگشت به تصویر پیش‌فرض
                </button>
              )}
            </div>

            <div className="grid md:grid-cols-12 gap-5 items-center">
              <div className="md:col-span-5 relative aspect-[16/9] rounded-2xl border border-slate-200 bg-slate-100 overflow-hidden">
                <Image
                  src={heroImageUrl || "/uploads/banners/hero-editorial.webp"}
                  alt="عکس هیرو"
                  fill
                  sizes="420px"
                  className="object-cover"
                />
              </div>
              <div className="md:col-span-7 space-y-3">
                <label className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition">
                  <UploadIcon className="w-4 h-4" />
                  {uploadingSlot === "hero" ? "در حال تبدیل به WebP..." : "آپلود عکس جدید برای هیرو"}
                  <input
                    type="file"
                    accept="image/*"
                    disabled={Boolean(uploadingSlot)}
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) uploadImage(f, "banners", "hero", setHeroImageUrl);
                      e.target.value = "";
                    }}
                    className="hidden"
                  />
                </label>

                <div>
                  <div className="text-[11px] font-bold text-slate-500 mb-2">یا انتخاب سریع از تصاویر آماده و محصولات:</div>
                  <div className="flex flex-wrap gap-2">
                    {[
                      ...BUILTIN_MEDIA_GALLERY,
                      ...products.slice(0, 4).filter((p) => p.imageUrl).map((p) => ({ label: p.name.slice(0, 18), url: p.imageUrl })),
                    ].map((img) => (
                      <button
                        key={img.url}
                        type="button"
                        onClick={() => setHeroImageUrl(img.url)}
                        className={`relative w-16 h-12 rounded-xl overflow-hidden border-2 transition ${
                          heroImageUrl === img.url ? "border-indigo-600 ring-2 ring-indigo-100" : "border-slate-200 hover:border-slate-400"
                        }`}
                        title={img.label}
                      >
                        <Image src={img.url} alt={img.label} fill sizes="64px" className="object-cover" />
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ۳. عکس بنر پایین و لوگوی فروشگاه */}
          <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-black text-slate-900 text-base">۳. عکس بنر پایین صفحه</h2>
                {bottomBannerImage && (
                  <button type="button" onClick={() => setBottomBannerImage("")} className="text-xs font-bold text-rose-600 hover:underline">
                    پیش‌فرض
                  </button>
                )}
              </div>
              <div className="relative aspect-[16/9] rounded-2xl border border-slate-200 bg-slate-100 overflow-hidden">
                <Image
                  src={bottomBannerImage || "/uploads/banners/promo-editorial.webp"}
                  alt="بنر پایین"
                  fill
                  sizes="400px"
                  className="object-cover"
                />
              </div>
              <label className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition">
                <UploadIcon className="w-4 h-4" />
                {uploadingSlot === "bottom" ? "در حال آپلود..." : "آپلود عکس بنر پایین"}
                <input
                  type="file"
                  accept="image/*"
                  disabled={Boolean(uploadingSlot)}
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) uploadImage(f, "banners", "bottom", setBottomBannerImage);
                    e.target.value = "";
                  }}
                  className="hidden"
                />
              </label>
            </div>

            <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
              <h2 className="font-black text-slate-900 text-base">۴. لوگوی فروشگاه</h2>
              <div className="flex items-center gap-4">
                {logo ? (
                  <div className="relative w-20 h-20 rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden p-1.5">
                    <Image src={logo} alt="لوگو" fill className="object-contain p-1" sizes="80px" />
                  </div>
                ) : (
                  <div className="w-20 h-20 rounded-2xl border border-dashed border-slate-300 bg-slate-50 flex items-center justify-center text-xs text-slate-400">
                    بدون لوگو
                  </div>
                )}
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-3.5 py-2 rounded-xl cursor-pointer transition">
                      <UploadIcon className="w-4 h-4" />
                      {uploadingSlot === "logo" ? "در حال آپلود..." : "آپلود لوگو"}
                      <input
                        type="file"
                        accept="image/*"
                        disabled={Boolean(uploadingSlot)}
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) uploadImage(f, "branding", "logo", setLogo);
                          e.target.value = "";
                        }}
                        className="hidden"
                      />
                    </label>
                    {logo && (
                      <button type="button" onClick={() => setLogo("")} className="text-xs font-bold text-rose-600 hover:underline">
                        حذف
                      </button>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-400">
                    به‌صورت خودکار در هدر، فوتر، فاکتور و آیکون تب مرورگر قرار می‌گیرد.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* =================================================================
          تب ۴: ویرایش متن‌های تمام بخش‌های سایت
         ================================================================= */}
      {tab === "texts" && (
        <div className="space-y-5">
          {/* هویت و نوار بالا */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-black text-slate-900 text-base">متن هدر، نام برند و نوار اعلان بالا</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">نام فروشگاه (سراسری در کل سایت و سئو) *</label>
                <input value={storeName} onChange={(e) => setStoreName(e.target.value)} required className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-bold" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">شعار کوتاه زیر نام فروشگاه</label>
                <input value={storeTagline} onChange={(e) => setStoreTagline(e.target.value)} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1.5">متن نوار اطلاع‌رسانی بالای هدر</label>
                <input value={announcementText} onChange={(e) => setAnnouncementText(e.target.value)} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm" />
              </div>
            </div>
          </div>

          {/* متن‌های هیرو اصلی */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-black text-slate-900 text-base">متن بخش اول صفحه اصلی (هیرو و دکمه‌ها)</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">برچسب کوچک بالای تیتر (Eyebrow)</label>
                <input value={heroEyebrow} onChange={(e) => setHeroEyebrow(e.target.value)} placeholder={`مثلاً: کلکسیون جدید ${storeName}`} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">تیتر بزرگ اصلی صفحه اول</label>
                <input value={heroTitle} onChange={(e) => setHeroTitle(e.target.value)} placeholder="مثلاً: استایل خاص شما، با کیفیت ماندگار" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm font-bold" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1.5">توضیحات زیر تیتر هیرو</label>
                <textarea rows={2} value={heroSubtitle} onChange={(e) => setHeroSubtitle(e.target.value)} placeholder="توضیح کوتاه و جذاب درباره محصولات و خدمات فروشگاه..." className="w-full rounded-xl border border-slate-200 p-3 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">متن دکمه اصلی هیرو</label>
                <input value={heroButtonText} onChange={(e) => setHeroButtonText(e.target.value)} placeholder="مشاهده محصولات" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">لینک دکمه اصلی</label>
                <input value={heroButtonLink} onChange={(e) => setHeroButtonLink(e.target.value)} dir="ltr" placeholder="/products" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm text-left" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1.5">متن دکمه دوم هیرو (کنار دکمه اصلی)</label>
                <input value={heroSecondaryText} onChange={(e) => setHeroSecondaryText(e.target.value)} placeholder="تخفیف‌های فعال" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm" />
              </div>
            </div>
          </div>

          {/* تیتر بخش‌ها و ۴ مزیت */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-black text-slate-900 text-base">تیتر بخش‌های صفحه اصلی و نوار مزایا</h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">تیتر بخش دسته‌بندی‌ها</label>
                <input value={categoriesTitle} onChange={(e) => setCategoriesTitle(e.target.value)} placeholder="دسته‌بندی‌های فروشگاه" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">تیتر بخش محصولات ویژه</label>
                <input value={featuredTitle} onChange={(e) => setFeaturedTitle(e.target.value)} placeholder="محصولات ویژه" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">تیتر بخش جدیدترین محصولات</label>
                <input value={latestTitle} onChange={(e) => setLatestTitle(e.target.value)} placeholder="جدیدترین محصولات" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm" />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
              {[
                { idx: 1, t: perk1Title, st: setPerk1Title, d: perk1Desc, sd: setPerk1Desc },
                { idx: 2, t: perk2Title, st: setPerk2Title, d: perk2Desc, sd: setPerk2Desc },
                { idx: 3, t: perk3Title, st: setPerk3Title, d: perk3Desc, sd: setPerk3Desc },
                { idx: 4, t: perk4Title, st: setPerk4Title, d: perk4Desc, sd: setPerk4Desc },
              ].map((pk) => (
                <div key={pk.idx} className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                  <div className="text-[11px] font-black text-slate-500">مزیت {pk.idx}</div>
                  <input value={pk.t} onChange={(e) => pk.st(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs font-bold" />
                  <input value={pk.d} onChange={(e) => pk.sd(e.target.value)} className="w-full h-9 px-2.5 rounded-lg border border-slate-200 bg-white text-xs" />
                </div>
              ))}
            </div>
          </div>

          {/* متن بنر پایین و فوتر */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h2 className="font-black text-slate-900 text-base">متن بنر پایین صفحه و کپی‌رایت فوتر</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">تیتر بنر پایین صفحه</label>
                <input value={bottomBannerTitle} onChange={(e) => setBottomBannerTitle(e.target.value)} placeholder="تجربه خرید مطمئن و مستقیم" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1.5">متن دکمه بنر پایین</label>
                <input value={bottomBannerButton} onChange={(e) => setBottomBannerButton(e.target.value)} placeholder="شروع خرید" className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1.5">توضیحات بنر پایین صفحه</label>
                <textarea rows={2} value={bottomBannerSubtitle} onChange={(e) => setBottomBannerSubtitle(e.target.value)} className="w-full rounded-xl border border-slate-200 p-3 text-sm" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-slate-600 mb-1.5">متن دلخواه کپی‌رایت پایین فوتر</label>
                <input value={footerCopyright} onChange={(e) => setFooterCopyright(e.target.value)} placeholder={`تمامی حقوق برای «${storeName}» محفوظ است.`} className="w-full h-11 px-3.5 rounded-xl border border-slate-200 text-sm" />
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending || Boolean(uploadingSlot)}
          className="bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-black px-8 py-3.5 rounded-2xl shadow-sm transition"
        >
          {pending ? "در حال انتشار..." : "ذخیره و انتشار تمام تغییرات"}
        </button>
      </div>
    </form>
  );
}
