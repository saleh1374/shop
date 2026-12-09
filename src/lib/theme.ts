function pickSetting(s: Record<string, string>, key: string, fallback = ""): string {
  const v = s[key];
  return v !== undefined && v !== "" ? v : fallback;
}

export type ThemePresetId =
  | "minimal"
  | "luxury"
  | "fashion"
  | "rose"
  | "espresso"
  | "tech"
  | "botanical"
  | "ocean"
  | "nordic"
  | "royal"
  | "midnight"
  | "obsidian";

export type StoreLayoutMode = "multi" | "fashion" | "jewelry" | "single" | "catalog" | "brand";
export type CardAspectMode = "square" | "portrait" | "landscape";
export type RadiusStyle = "sharp" | "soft" | "rounded";
export type ImageRadiusMode = "none" | "subtle" | "soft" | "rounded" | "extra";
export type CardStyleMode = "bordered" | "elevated" | "minimal";
export type HeaderStyleMode = "classic" | "centered";
export type GridColumnsMode = "3" | "4" | "5";
export type GridGapMode = "compact" | "normal" | "airy";

export type ThemePreset = {
  id: ThemePresetId;
  name: string;
  tag: string;
  subtitle: string;
  idealFor: string;
  dark: boolean;
  vars: {
    bg: string;
    surface: string;
    surfaceAlt: string;
    ink: string;
    muted: string;
    border: string;
    brand: string;
    brandHover: string;
    brandFg: string;
    accentSoft: string;
    accentText: string;
    footerBg: string;
    footerInk: string;
  };
};

export const THEME_PRESETS: Record<ThemePresetId, ThemePreset> = {
  minimal: {
    id: "minimal",
    name: "مینیمال مدرن",
    tag: "پرطرفدار",
    subtitle: "ساده، خلوت و تمرکز کامل روی محصول",
    idealFor: "فروشگاه‌های مدرن، دکوراسیون، اکسسوری و برندهای مینیمال",
    dark: false,
    vars: {
      bg: "#fafaf9",
      surface: "#ffffff",
      surfaceAlt: "#f4f4f2",
      ink: "#18181b",
      muted: "#71717a",
      border: "#e5e5e2",
      brand: "#18181b",
      brandHover: "#27272a",
      brandFg: "#ffffff",
      accentSoft: "#f4f4f5",
      accentText: "#18181b",
      footerBg: "#141416",
      footerInk: "#d4d4d8",
    },
  },
  luxury: {
    id: "luxury",
    name: "لوکس و طلایی",
    tag: "بدلیجات و طلا",
    subtitle: "عاجی گرم با جزئیات طلایی شامپاینی",
    idealFor: "بدلیجات، طلا و نقره، ساعت، عطر و هدایای لوکس",
    dark: false,
    vars: {
      bg: "#fbf9f5",
      surface: "#ffffff",
      surfaceAlt: "#f3ede2",
      ink: "#1c1917",
      muted: "#78716c",
      border: "#e7dfd1",
      brand: "#8f6f42",
      brandHover: "#765a34",
      brandFg: "#ffffff",
      accentSoft: "#f6efe3",
      accentText: "#7a5c32",
      footerBg: "#171412",
      footerInk: "#d6cec2",
    },
  },
  fashion: {
    id: "fashion",
    name: "فشن و بوتیک",
    tag: "پوشاک و کفش",
    subtitle: "کرم کتانی با رنگ مکمل آجری گرم",
    idealFor: "کیف و کفش، پوشاک زنانه و مردانه، مانتو و استایل",
    dark: false,
    vars: {
      bg: "#f8f6f2",
      surface: "#ffffff",
      surfaceAlt: "#efebe4",
      ink: "#231f20",
      muted: "#6e6763",
      border: "#e5dfd5",
      brand: "#a84832",
      brandHover: "#8d3a27",
      brandFg: "#ffffff",
      accentSoft: "#faece8",
      accentText: "#9c3f2a",
      footerBg: "#1e1a19",
      footerInk: "#d6cfc8",
    },
  },
  rose: {
    id: "rose",
    name: "رزگلد و آرایشی",
    tag: "زیبایی و عطر",
    subtitle: "پودری لطیف با رز چرک و شیک",
    idealFor: "لوازم آرایشی، مراقبت پوست، عطر زنانه، شال و بدلیجات",
    dark: false,
    vars: {
      bg: "#fdf8f7",
      surface: "#ffffff",
      surfaceAlt: "#f7ecea",
      ink: "#2a1d1f",
      muted: "#7c6568",
      border: "#eeddd9",
      brand: "#9f4a5a",
      brandHover: "#853a49",
      brandFg: "#ffffff",
      accentSoft: "#fbefef",
      accentText: "#913f4f",
      footerBg: "#211618",
      footerInk: "#decdd0",
    },
  },
  espresso: {
    id: "espresso",
    name: "چرم و اسپرسو",
    tag: "چرم و کیف",
    subtitle: "کتان گرم با قهوه‌ای شکلاتی دست‌دوز",
    idealFor: "کیف و کفش چرم، کمربند، قهوه، عینک و هدایای مردانه",
    dark: false,
    vars: {
      bg: "#f7f4ef",
      surface: "#ffffff",
      surfaceAlt: "#ede6dc",
      ink: "#261c15",
      muted: "#6f6054",
      border: "#e2d8cb",
      brand: "#5c3a21",
      brandHover: "#462b18",
      brandFg: "#ffffff",
      accentSoft: "#f3ebe2",
      accentText: "#5c3a21",
      footerBg: "#1b140f",
      footerInk: "#d5cabf",
    },
  },
  tech: {
    id: "tech",
    name: "دیجیتال و تکنولوژی",
    tag: "کالای دیجیتال",
    subtitle: "شفاف، تمیز و مدرن با آبی کبالت",
    idealFor: "موبایل، لپ‌تاپ، لوازم جانبی، هدفون و گجت هوشمند",
    dark: false,
    vars: {
      bg: "#f5f7fa",
      surface: "#ffffff",
      surfaceAlt: "#edf1f7",
      ink: "#0f172a",
      muted: "#64748b",
      border: "#e2e8f0",
      brand: "#1d4ed8",
      brandHover: "#1e40af",
      brandFg: "#ffffff",
      accentSoft: "#eff6ff",
      accentText: "#1d4ed8",
      footerBg: "#0f172a",
      footerInk: "#cbd5e1",
    },
  },
  botanical: {
    id: "botanical",
    name: "طبیعی و ارگانیک",
    tag: "ارگانیک و گیاه",
    subtitle: "سبز کاج آرام‌بخش روی پس‌زمینه کتان",
    idealFor: "محصولات ارگانیک، گل و گیاه، دمنوش، شمع و صنایع دستی",
    dark: false,
    vars: {
      bg: "#f6f8f5",
      surface: "#ffffff",
      surfaceAlt: "#ebf0ea",
      ink: "#182820",
      muted: "#5f7066",
      border: "#dce4db",
      brand: "#1f4d3a",
      brandHover: "#163b2c",
      brandFg: "#ffffff",
      accentSoft: "#e9f3ee",
      accentText: "#1f4d3a",
      footerBg: "#13241d",
      footerInk: "#c8d6ce",
    },
  },
  ocean: {
    id: "ocean",
    name: "اقیانوس و اسپرت",
    tag: "ورزشی و کتونی",
    subtitle: "سفید یخی با آبی دریایی پرانرژی",
    idealFor: "کتونی، پوشاک ورزشی، لوازم کوهنوردی و سفر",
    dark: false,
    vars: {
      bg: "#f4f8fb",
      surface: "#ffffff",
      surfaceAlt: "#e8f1f7",
      ink: "#0c2233",
      muted: "#536d80",
      border: "#d7e5ef",
      brand: "#0369a1",
      brandHover: "#075985",
      brandFg: "#ffffff",
      accentSoft: "#e0f2fe",
      accentText: "#0369a1",
      footerBg: "#081c2b",
      footerInk: "#bdd5e6",
    },
  },
  nordic: {
    id: "nordic",
    name: "نوردیک و خانگی",
    tag: "خانه و دکور",
    subtitle: "سنگ گرم اسکاندیناوی با زیتونی دودی",
    idealFor: "لوازم خانه، ظروف سرامیکی، اکسسوری منزل و مبلمان",
    dark: false,
    vars: {
      bg: "#f5f5f0",
      surface: "#ffffff",
      surfaceAlt: "#eaeae2",
      ink: "#22241e",
      muted: "#6b6e63",
      border: "#deded3",
      brand: "#4d5d42",
      brandHover: "#3c4a33",
      brandFg: "#ffffff",
      accentSoft: "#edf1ea",
      accentText: "#3f4f36",
      footerBg: "#1a1c17",
      footerInk: "#cfd2c8",
    },
  },
  royal: {
    id: "royal",
    name: "سرمه‌ای سلطنتی",
    tag: "رسمی و کلاسیک",
    subtitle: "عاجی شفاف با سرمه‌ای لاجوردی اصیل",
    idealFor: "کت‌وشلوار، پوشاک رسمی، ساعت کلاسیک و برندهای سازمانی",
    dark: false,
    vars: {
      bg: "#f8f9fc",
      surface: "#ffffff",
      surfaceAlt: "#edf0f7",
      ink: "#101935",
      muted: "#5a6684",
      border: "#dce2f0",
      brand: "#1e3a5f",
      brandHover: "#152b48",
      brandFg: "#ffffff",
      accentSoft: "#ebf0f8",
      accentText: "#1e3a5f",
      footerBg: "#0b1326",
      footerInk: "#c4cde0",
    },
  },
  midnight: {
    id: "midnight",
    name: "تیره پرمیوم",
    tag: "حالت شب",
    subtitle: "مشکی مات مدرن با کنتراست طلایی کهربایی",
    idealFor: "ساعت، گیمینگ، گجت‌های خاص و برندهای پرمیوم تیره",
    dark: true,
    vars: {
      bg: "#0b0d11",
      surface: "#141821",
      surfaceAlt: "#1c2230",
      ink: "#f8fafc",
      muted: "#94a3b8",
      border: "#252c3d",
      brand: "#d97706",
      brandHover: "#b45309",
      brandFg: "#ffffff",
      accentSoft: "#261f16",
      accentText: "#fbbf24",
      footerBg: "#07090d",
      footerInk: "#94a3b8",
    },
  },
  obsidian: {
    id: "obsidian",
    name: "تیره زمردی",
    tag: "حالت شب",
    subtitle: "ذغالی عمیق با رنگ شاخص زمردی",
    idealFor: "تجهیزات حرفه‌ای، کلکسیون خاص، ساعت و تکنولوژی",
    dark: true,
    vars: {
      bg: "#090d0c",
      surface: "#111917",
      surfaceAlt: "#182421",
      ink: "#f1f5f3",
      muted: "#8ea39b",
      border: "#22332e",
      brand: "#10b981",
      brandHover: "#059669",
      brandFg: "#062018",
      accentSoft: "#112b23",
      accentText: "#34d399",
      footerBg: "#050807",
      footerInk: "#8ea39b",
    },
  },
};

export const LAYOUT_MODES: { id: StoreLayoutMode; name: string; tag: string; desc: string }[] = [
  {
    id: "multi",
    name: "فروشگاه چندمحصولی (ادیتوریال)",
    tag: "همه‌کاره",
    desc: "چیدمان متعادل با هیروی دوتکه عکاسی، دسته‌بندی‌ها، منتخب‌ها و تازه‌ترین کالاها",
  },
  {
    id: "fashion",
    name: "بوتیک پوشاک، کیف و کفش",
    tag: "Lookbook",
    desc: "کارت‌های قدی (۳:۴)، تمرکز کامل روی عکاسی استایل و نمایش شیک کالکشن‌ها",
  },
  {
    id: "jewelry",
    name: "گالری بدلیجات، طلا و اکسسوری",
    tag: "لوکس و خلوت",
    desc: "فضای آرام و گالری‌محور با قاب‌های ظریف، تایپوگرافی شاخص و ویترین گزینشی",
  },
  {
    id: "single",
    name: "فروشگاه تک‌محصولی (لندینگ اختصاصی)",
    tag: "تک‌محصول",
    desc: "صفحه اول تبدیل به صفحه معرفی کامل، مشخصات، نظرات و خرید مستقیم محصول شاخص شما می‌شود",
  },
  {
    id: "catalog",
    name: "کاتالوگ سریع و پرمحصول",
    tag: "پرفروش",
    desc: "هدر جمع‌وجور با نوار دسترسی سریع دسته‌بندی‌ها و نمایش متراکم کالاها برای خرید سریع",
  },
  {
    id: "brand",
    name: "برند اختصاصی و استوری‌محور",
    tag: "داستان برند",
    desc: "هیروی تمام‌عرض سینمایی همراه با بخش معرفی اصالت برند — عالی برای تولیدی‌ها و صنایع دستی",
  },
];

export const RADIUS_MAP: Record<RadiusStyle, { card: string; btn: string; badge: string }> = {
  sharp: { card: "4px", btn: "4px", badge: "4px" },
  soft: { card: "14px", btn: "10px", badge: "8px" },
  rounded: { card: "24px", btn: "16px", badge: "999px" },
};

export const IMAGE_RADIUS_MAP: Record<ImageRadiusMode, { px: string; label: string }> = {
  none: { px: "0px", label: "تیز (۰px)" },
  subtle: { px: "8px", label: "ظریف (۸px)" },
  soft: { px: "16px", label: "متعادل (۱۶px)" },
  rounded: { px: "24px", label: "نرم (۲۴px)" },
  extra: { px: "32px", label: "فوق‌نرم (۳۲px)" },
};

export function isValidHexColor(val: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(val.trim());
}

function darkenHex(hex: string, amount = 22): string {
  const clean = hex.replace("#", "");
  const r = Math.max(0, parseInt(clean.slice(0, 2), 16) - amount);
  const g = Math.max(0, parseInt(clean.slice(2, 4), 16) - amount);
  const b = Math.max(0, parseInt(clean.slice(4, 6), 16) - amount);
  return `#${r.toString(16).padStart(2, "0")}${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
}

function contrastFg(hex: string): string {
  const clean = hex.replace("#", "");
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.62 ? "#111827" : "#ffffff";
}

export type StoreThemeConfig = {
  preset: ThemePreset;
  layoutMode: StoreLayoutMode;
  cardAspect: CardAspectMode;
  radiusStyle: RadiusStyle;
  radius: { card: string; btn: string; badge: string };
  imageRadius: ImageRadiusMode;
  imageRadiusPx: string;
  cardStyle: CardStyleMode;
  headerStyle: HeaderStyleMode;
  gridColumns: GridColumnsMode;
  gridGap: GridGapMode;
  // رنگ‌های قابل سفارشی‌سازی برای هر بخش سایت
  customBrandColor: string;
  customBgColor: string;
  customSurfaceColor: string;
  customInkColor: string;
  announcementBgColor: string;
  headerBgColor: string;
  headerTextColor: string;
  footerBgColor: string;
  footerTextColor: string;
  // تصاویر و متن‌های قابل ویرایش هدر، هیرو و کل صفحه
  headerBgImage: string;
  headerBgOverlay: number;
  heroImageUrl: string;
  heroEyebrow: string;
  heroTitle: string;
  heroSubtitle: string;
  heroButtonText: string;
  heroButtonLink: string;
  heroSecondaryText: string;
  bottomBannerImage: string;
  bottomBannerTitle: string;
  bottomBannerSubtitle: string;
  bottomBannerButton: string;
  categoriesTitle: string;
  featuredTitle: string;
  latestTitle: string;
  perks: { title: string; desc: string }[];
  footerCopyright: string;
  brandStory: string;
  featuredProductId: string;
  announcementText: string;
  showAnnouncement: boolean;
  showCategories: boolean;
  showPerks: boolean;
  showFeatured: boolean;
  showLatest: boolean;
  showBottomBanner: boolean;
  showCardBrand: boolean;
  showQuickAdd: boolean;
};

function pickHex(s: Record<string, string>, key: string): string {
  const val = pickSetting(s, key, "").trim();
  return isValidHexColor(val) ? val : "";
}

export function resolveThemeConfig(s: Record<string, string>): StoreThemeConfig {
  const rawPreset = pickSetting(s, "theme_preset", "minimal") as ThemePresetId;
  const preset = THEME_PRESETS[rawPreset] ?? THEME_PRESETS.minimal;

  const rawLayout = pickSetting(s, "store_layout", "multi") as StoreLayoutMode;
  const layoutMode: StoreLayoutMode = ["multi", "fashion", "jewelry", "single", "catalog", "brand"].includes(rawLayout)
    ? rawLayout
    : "multi";

  const defaultAspect: CardAspectMode = layoutMode === "fashion" ? "portrait" : "square";
  const rawAspect = pickSetting(s, "card_aspect", defaultAspect) as CardAspectMode;
  const cardAspect: CardAspectMode = ["square", "portrait", "landscape"].includes(rawAspect)
    ? rawAspect
    : defaultAspect;

  const defaultRadius: RadiusStyle = layoutMode === "jewelry" ? "sharp" : "soft";
  const rawRadius = pickSetting(s, "radius_style", defaultRadius) as RadiusStyle;
  const radiusStyle: RadiusStyle = ["sharp", "soft", "rounded"].includes(rawRadius)
    ? rawRadius
    : defaultRadius;

  const rawImageRadius = pickSetting(s, "image_radius", "none") as ImageRadiusMode;
  const imageRadius: ImageRadiusMode = ["none", "subtle", "soft", "rounded", "extra"].includes(rawImageRadius)
    ? rawImageRadius
    : "none";

  const rawCardStyle = pickSetting(s, "card_style", "bordered") as CardStyleMode;
  const cardStyle: CardStyleMode = ["bordered", "elevated", "minimal"].includes(rawCardStyle)
    ? rawCardStyle
    : "bordered";

  const defaultHeader: HeaderStyleMode = layoutMode === "jewelry" ? "centered" : "classic";
  const rawHeaderStyle = pickSetting(s, "header_style", defaultHeader) as HeaderStyleMode;
  const headerStyle: HeaderStyleMode = ["classic", "centered"].includes(rawHeaderStyle)
    ? rawHeaderStyle
    : defaultHeader;

  const defaultCols: GridColumnsMode = layoutMode === "catalog" ? "5" : layoutMode === "jewelry" ? "3" : "4";
  const rawCols = pickSetting(s, "grid_columns", defaultCols) as GridColumnsMode;
  const gridColumns: GridColumnsMode = ["3", "4", "5"].includes(rawCols) ? rawCols : defaultCols;

  const defaultGap: GridGapMode = layoutMode === "jewelry" ? "airy" : layoutMode === "catalog" ? "compact" : "normal";
  const rawGap = pickSetting(s, "grid_gap", defaultGap) as GridGapMode;
  const gridGap: GridGapMode = ["compact", "normal", "airy"].includes(rawGap) ? rawGap : defaultGap;

  const overlayRaw = Number(pickSetting(s, "header_bg_overlay", "55"));
  const headerBgOverlay = Number.isFinite(overlayRaw) ? Math.max(0, Math.min(85, Math.round(overlayRaw))) : 55;

  return {
    preset,
    layoutMode,
    cardAspect,
    radiusStyle,
    radius: RADIUS_MAP[radiusStyle],
    imageRadius,
    imageRadiusPx: IMAGE_RADIUS_MAP[imageRadius].px,
    cardStyle,
    headerStyle,
    gridColumns,
    gridGap,
    customBrandColor: pickHex(s, "custom_brand_color"),
    customBgColor: pickHex(s, "custom_bg_color"),
    customSurfaceColor: pickHex(s, "custom_surface_color"),
    customInkColor: pickHex(s, "custom_ink_color"),
    announcementBgColor: pickHex(s, "announcement_bg_color"),
    headerBgColor: pickHex(s, "header_bg_color"),
    headerTextColor: pickHex(s, "header_text_color"),
    footerBgColor: pickHex(s, "footer_bg_color"),
    footerTextColor: pickHex(s, "footer_text_color"),
    headerBgImage: pickSetting(s, "header_bg_image", ""),
    headerBgOverlay,
    heroImageUrl: pickSetting(s, "hero_image_url", ""),
    heroEyebrow: pickSetting(s, "hero_eyebrow", ""),
    heroTitle: pickSetting(s, "hero_title", ""),
    heroSubtitle: pickSetting(s, "hero_subtitle", ""),
    heroButtonText: pickSetting(s, "hero_button_text", ""),
    heroButtonLink: pickSetting(s, "hero_button_link", ""),
    heroSecondaryText: pickSetting(s, "hero_secondary_text", ""),
    bottomBannerImage: pickSetting(s, "bottom_banner_image", ""),
    bottomBannerTitle: pickSetting(s, "bottom_banner_title", ""),
    bottomBannerSubtitle: pickSetting(s, "bottom_banner_subtitle", ""),
    bottomBannerButton: pickSetting(s, "bottom_banner_button", ""),
    categoriesTitle: pickSetting(s, "categories_title", ""),
    featuredTitle: pickSetting(s, "featured_title", ""),
    latestTitle: pickSetting(s, "latest_title", ""),
    perks: [
      { title: pickSetting(s, "perk_1_title", "ارسال سریع و ایمن"), desc: pickSetting(s, "perk_1_desc", "تحویل به سراسر کشور") },
      { title: pickSetting(s, "perk_2_title", "ضمانت اصالت کالا"), desc: pickSetting(s, "perk_2_desc", "بررسی کیفی پیش از ارسال") },
      { title: pickSetting(s, "perk_3_title", "پرداخت مطمئن"), desc: pickSetting(s, "perk_3_desc", "درگاه شاپرک و تایید امن") },
      { title: pickSetting(s, "perk_4_title", "پشتیبانی پاسخگو"), desc: pickSetting(s, "perk_4_desc", "همراه شما در تمام مراحل خرید") },
    ],
    footerCopyright: pickSetting(s, "footer_copyright", ""),
    brandStory: pickSetting(
      s,
      "brand_story",
      "ما هر محصول را با وسواس در کیفیت ساخت، اصالت مواد اولیه و جزئیات طراحی انتخاب می‌کنیم تا تجربه‌ای ماندگار از خرید آنلاین بسازیم."
    ),
    featuredProductId: pickSetting(s, "featured_product_id", ""),
    announcementText: pickSetting(
      s,
      "announcement_text",
      "ارسال رایگان برای سفارش‌های بالای ۳ میلیون تومان — ضمانت اصالت و ۷ روز بازگشت کالا"
    ),
    showAnnouncement: pickSetting(s, "show_announcement", "true") !== "false",
    showCategories: pickSetting(s, "show_categories", "true") !== "false",
    showPerks: pickSetting(s, "show_perks", "true") !== "false",
    showFeatured: pickSetting(s, "show_featured", "true") !== "false",
    showLatest: pickSetting(s, "show_latest", "true") !== "false",
    showBottomBanner: pickSetting(s, "show_bottom_banner", "true") !== "false",
    showCardBrand: pickSetting(s, "show_card_brand", "true") !== "false",
    showQuickAdd: pickSetting(s, "show_quick_add", "true") !== "false",
  };
}

export function gridClasses(cfg: StoreThemeConfig): string {
  const cols =
    cfg.gridColumns === "3"
      ? "grid-cols-2 sm:grid-cols-2 lg:grid-cols-3"
      : cfg.gridColumns === "5"
      ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-5"
      : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4";
  const gap =
    cfg.gridGap === "compact"
      ? "gap-3"
      : cfg.gridGap === "airy"
      ? "gap-5 sm:gap-7"
      : "gap-4 sm:gap-5";
  return `grid ${cols} ${gap}`;
}

export function themeCssVariables(cfg: StoreThemeConfig): Record<string, string> {
  const v = cfg.preset.vars;
  const bg = cfg.customBgColor || v.bg;
  const surface = cfg.customSurfaceColor || v.surface;
  const ink = cfg.customInkColor || v.ink;
  const brand = cfg.customBrandColor || v.brand;
  const brandHover = cfg.customBrandColor ? darkenHex(cfg.customBrandColor, 20) : v.brandHover;
  const brandFg = cfg.customBrandColor ? contrastFg(cfg.customBrandColor) : v.brandFg;
  const accentText = cfg.customBrandColor || v.accentText;
  const announcementBg = cfg.announcementBgColor || brand;
  const announcementFg = cfg.announcementBgColor ? contrastFg(cfg.announcementBgColor) : brandFg;
  const headerBg = cfg.headerBgColor || surface;
  const headerInk = cfg.headerTextColor || (cfg.headerBgColor ? contrastFg(cfg.headerBgColor) : ink);
  const footerBg = cfg.footerBgColor || v.footerBg;
  const footerInk = cfg.footerTextColor || (cfg.footerBgColor ? contrastFg(cfg.footerBgColor) : v.footerInk);

  return {
    "--background": bg,
    "--foreground": ink,
    "--surface": surface,
    "--surface-alt": v.surfaceAlt,
    "--ink": ink,
    "--muted": v.muted,
    "--border-color": v.border,
    "--brand": brand,
    "--brand-hover": brandHover,
    "--brand-fg": brandFg,
    "--accent-soft": cfg.customBrandColor ? `color-mix(in srgb, ${brand} 11%, ${surface})` : v.accentSoft,
    "--accent-text": accentText,
    "--announcement-bg": announcementBg,
    "--announcement-fg": announcementFg,
    "--header-bg": headerBg,
    "--header-ink": headerInk,
    "--footer-bg": footerBg,
    "--footer-ink": footerInk,
    "--radius-card": cfg.radius.card,
    "--radius-btn": cfg.radius.btn,
    "--radius-badge": cfg.radius.badge,
    "--radius-img": cfg.imageRadiusPx,
  };
}
