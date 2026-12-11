import sharp from "sharp";

export type ImagePreset = "product" | "category" | "banner" | "avatar" | "logo";

const PRESETS: Record<ImagePreset, { width: number; height: number; fit: "inside" | "cover"; quality: number }> = {
  product: { width: 1200, height: 1200, fit: "inside", quality: 82 },
  category: { width: 600, height: 600, fit: "cover", quality: 82 },
  banner: { width: 1600, height: 900, fit: "inside", quality: 84 },
  avatar: { width: 320, height: 320, fit: "cover", quality: 82 },
  logo: { width: 400, height: 400, fit: "inside", quality: 90 },
};

const ALLOWED_FORMATS = new Set(["jpeg", "png", "webp", "gif", "avif", "tiff"]);

/**
 * اعتبارسنجی، حذف متادیتای EXIF، تغییر اندازه هوشمند و تبدیل خودکار تصویر به WebP کم‌حجم
 */
export async function optimizeImageToWebp(input: Buffer, preset: ImagePreset) {
  const cfg = PRESETS[preset];

  const meta = await sharp(input, { limitInputPixels: 40_000_000 }).metadata();
  if (!meta.format || !ALLOWED_FORMATS.has(meta.format)) {
    throw new Error("فرمت تصویر معتبر نیست (فقط jpg, png, webp, gif, avif مجاز است)");
  }

  const out = await sharp(input, { limitInputPixels: 40_000_000 })
    .rotate() // اعمال جهت EXIF و سپس حذف کامل EXIF در خروجی
    .resize({
      width: cfg.width,
      height: cfg.height,
      fit: cfg.fit,
      withoutEnlargement: true,
    })
    .webp({
      quality: cfg.quality,
      effort: 6,
      smartSubsample: true,
    })
    .toBuffer({ resolveWithObject: true });

  return {
    buffer: out.data,
    width: out.info.width,
    height: out.info.height,
    sizeBytes: out.info.size,
  };
}

// ---------------- تولید تصاویر WebP باکیفیت و کم‌حجم برای محصولات ----------------

type VisualKind =
  | "phone"
  | "tablet"
  | "laptop"
  | "monitor"
  | "headphone"
  | "earbuds"
  | "speaker"
  | "tv"
  | "washer"
  | "fridge"
  | "microwave"
  | "shirt"
  | "coat"
  | "shoe"
  | "watch"
  | "camera"
  | "powerbank"
  | "keyboard"
  | "mouse"
  | "console";

function detectKind(name: string): VisualKind {
  const n = name.toLowerCase();
  if (n.includes("تبلت") || n.includes("tab")) return "tablet";
  if (n.includes("موبایل") || n.includes("آیفون") || n.includes("گلکسی") || n.includes("ردمی نوت")) return "phone";
  if (n.includes("لپ‌تاپ") || n.includes("zenbook") || n.includes("aspire")) return "laptop";
  if (n.includes("مونیتور") || n.includes("مانیتور")) return "monitor";
  if (n.includes("ایرپاد") || n.includes("هندزفری") || n.includes("بادز")) return "earbuds";
  if (n.includes("هدفون")) return "headphone";
  if (n.includes("اسپیکر")) return "speaker";
  if (n.includes("تلویزیون")) return "tv";
  if (n.includes("لباسشویی")) return "washer";
  if (n.includes("یخچال")) return "fridge";
  if (n.includes("مایکروویو")) return "microwave";
  if (n.includes("پیراهن")) return "shirt";
  if (n.includes("مانتو")) return "coat";
  if (n.includes("کفش")) return "shoe";
  if (n.includes("ساعت") || n.includes("واچ")) return "watch";
  if (n.includes("دوربین")) return "camera";
  if (n.includes("پاوربانک")) return "powerbank";
  if (n.includes("کیبورد")) return "keyboard";
  if (n.includes("ماوس")) return "mouse";
  if (n.includes("پلی‌استیشن") || n.includes("کنسول")) return "console";
  return "phone";
}

function escapeXml(s: string) {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function renderProductShape(kind: VisualKind, accent: string, accent2: string, angle: number): string {
  const rot = angle === 1 ? -6 : angle === 2 ? 6 : 0;
  const scale = angle === 1 ? 0.96 : angle === 2 ? 1.03 : 1;
  const transform = `translate(400 375) rotate(${rot}) scale(${scale}) translate(-400 -375)`;

  let body = "";
  switch (kind) {
    case "phone":
      body = `
        <rect x="295" y="145" width="210" height="430" rx="34" fill="#0f172a" stroke="#334155" stroke-width="5"/>
        <rect x="309" y="160" width="182" height="400" rx="24" fill="url(#screenGrad)"/>
        <rect x="366" y="172" width="68" height="16" rx="8" fill="#0f172a"/>
        <circle cx="348" cy="220" r="24" fill="rgba(255,255,255,0.22)"/>
        <circle cx="442" cy="465" r="46" fill="rgba(255,255,255,0.14)"/>
        <rect x="355" y="544" width="90" height="5" rx="2.5" fill="rgba(255,255,255,0.65)"/>
      `;
      break;
    case "tablet":
      body = `
        <rect x="210" y="185" width="380" height="290" rx="24" fill="#0f172a" stroke="#475569" stroke-width="5"/>
        <rect x="226" y="201" width="348" height="258" rx="14" fill="url(#screenGrad)"/>
        <circle cx="556" cy="330" r="5" fill="#64748b"/>
        <rect x="275" y="492" width="250" height="12" rx="6" fill="${accent}"/>
      `;
      break;
    case "laptop":
      body = `
        <rect x="200" y="185" width="400" height="255" rx="18" fill="#1e293b" stroke="#475569" stroke-width="5"/>
        <rect x="218" y="203" width="364" height="220" rx="8" fill="url(#screenGrad)"/>
        <path d="M145 450 L655 450 L625 480 L175 480 Z" fill="#cbd5e1" stroke="#94a3b8" stroke-width="3"/>
        <rect x="350" y="454" width="100" height="8" rx="4" fill="#94a3b8"/>
      `;
      break;
    case "monitor":
      body = `
        <rect x="175" y="170" width="450" height="275" rx="16" fill="#0f172a" stroke="#334155" stroke-width="6"/>
        <rect x="192" y="187" width="416" height="240" rx="8" fill="url(#screenGrad)"/>
        <rect x="372" y="445" width="56" height="55" fill="#64748b"/>
        <rect x="305" y="495" width="190" height="16" rx="8" fill="#475569"/>
      `;
      break;
    case "headphone":
      body = `
        <path d="M245 365 C245 215, 555 215, 555 365" fill="none" stroke="#1e293b" stroke-width="26" stroke-linecap="round"/>
        <path d="M262 355 C262 232, 538 232, 538 355" fill="none" stroke="${accent}" stroke-width="10" stroke-linecap="round"/>
        <rect x="215" y="340" width="68" height="145" rx="34" fill="#0f172a" stroke="${accent2}" stroke-width="4"/>
        <rect x="517" y="340" width="68" height="145" rx="34" fill="#0f172a" stroke="${accent2}" stroke-width="4"/>
        <rect x="275" y="358" width="22" height="110" rx="11" fill="#475569"/>
        <rect x="503" y="358" width="22" height="110" rx="11" fill="#475569"/>
      `;
      break;
    case "earbuds":
      body = `
        <rect x="275" y="255" width="250" height="225" rx="64" fill="#ffffff" stroke="#cbd5e1" stroke-width="6"/>
        <line x1="278" y1="335" x2="522" y2="335" stroke="#e2e8f0" stroke-width="4"/>
        <circle cx="400" cy="368" r="7" fill="#10b981"/>
        <circle cx="345" cy="220" r="34" fill="#f8fafc" stroke="${accent}" stroke-width="6"/>
        <rect x="335" y="245" width="18" height="62" rx="9" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="3"/>
        <circle cx="455" cy="220" r="34" fill="#f8fafc" stroke="${accent}" stroke-width="6"/>
        <rect x="447" y="245" width="18" height="62" rx="9" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="3"/>
      `;
      break;
    case "speaker":
      body = `
        <rect x="200" y="255" width="400" height="180" rx="85" fill="#1e293b" stroke="${accent}" stroke-width="6"/>
        <circle cx="290" cy="345" r="56" fill="#0f172a" stroke="${accent2}" stroke-width="5"/>
        <circle cx="290" cy="345" r="22" fill="${accent}"/>
        <circle cx="510" cy="345" r="56" fill="#0f172a" stroke="${accent2}" stroke-width="5"/>
        <circle cx="510" cy="345" r="22" fill="${accent}"/>
        <rect x="372" y="330" width="56" height="30" rx="10" fill="${accent}"/>
      `;
      break;
    case "tv":
      body = `
        <rect x="145" y="175" width="510" height="295" rx="14" fill="#0f172a" stroke="#334155" stroke-width="6"/>
        <rect x="160" y="190" width="480" height="265" rx="6" fill="url(#screenGrad)"/>
        <path d="M250 470 L215 512 M550 470 L585 512" stroke="#475569" stroke-width="10" stroke-linecap="round"/>
      `;
      break;
    case "washer":
      body = `
        <rect x="255" y="150" width="290" height="390" rx="22" fill="#ffffff" stroke="#cbd5e1" stroke-width="6"/>
        <rect x="255" y="150" width="290" height="72" rx="22" fill="#f1f5f9"/>
        <circle cx="495" cy="186" r="18" fill="${accent}"/>
        <rect x="285" y="174" width="90" height="24" rx="8" fill="#1e293b"/>
        <circle cx="400" cy="375" r="102" fill="#334155" stroke="#94a3b8" stroke-width="14"/>
        <circle cx="400" cy="375" r="76" fill="url(#screenGrad)"/>
      `;
      break;
    case "fridge":
      body = `
        <rect x="260" y="135" width="280" height="425" rx="22" fill="#e2e8f0" stroke="#94a3b8" stroke-width="6"/>
        <line x1="400" y1="135" x2="400" y2="560" stroke="#64748b" stroke-width="5"/>
        <rect x="286" y="220" width="84" height="125" rx="12" fill="#1e293b"/>
        <rect x="304" y="242" width="48" height="38" rx="6" fill="${accent}"/>
        <rect x="380" y="255" width="8" height="110" rx="4" fill="#475569"/>
        <rect x="412" y="255" width="8" height="110" rx="4" fill="#475569"/>
      `;
      break;
    case "microwave":
      body = `
        <rect x="195" y="220" width="410" height="255" rx="22" fill="#1e293b" stroke="#475569" stroke-width="6"/>
        <rect x="220" y="248" width="265" height="198" rx="12" fill="url(#screenGrad)"/>
        <rect x="505" y="252" width="76" height="44" rx="8" fill="#0f172a"/>
        <circle cx="543" cy="340" r="20" fill="${accent}"/>
        <circle cx="543" cy="405" r="20" fill="#64748b"/>
      `;
      break;
    case "shirt":
      body = `
        <path d="M320 175 L400 220 L480 175 L575 235 L540 315 L495 290 L495 520 L305 520 L305 290 L260 315 L225 235 Z" fill="url(#screenGrad)" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/>
        <line x1="400" y1="220" x2="400" y2="520" stroke="rgba(255,255,255,0.5)" stroke-width="4"/>
        <circle cx="400" cy="275" r="5" fill="#ffffff"/>
        <circle cx="400" cy="335" r="5" fill="#ffffff"/>
        <circle cx="400" cy="395" r="5" fill="#ffffff"/>
      `;
      break;
    case "coat":
      body = `
        <path d="M335 160 L400 215 L465 160 L555 235 L535 520 L265 520 L245 235 Z" fill="url(#screenGrad)" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/>
        <path d="M335 160 L375 290 L400 215 L425 290 L465 160" fill="rgba(255,255,255,0.22)"/>
        <rect x="305" y="340" width="190" height="18" rx="9" fill="rgba(15,23,42,0.35)"/>
      `;
      break;
    case "shoe":
      body = `
        <path d="M210 410 C220 315, 290 280, 345 280 L410 345 C475 350, 565 360, 585 415 L585 455 L205 455 Z" fill="url(#screenGrad)" stroke="#ffffff" stroke-width="5" stroke-linejoin="round"/>
        <rect x="198" y="448" width="398" height="32" rx="16" fill="#ffffff" stroke="#cbd5e1" stroke-width="4"/>
        <line x1="355" y1="315" x2="415" y2="335" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>
        <line x1="375" y1="342" x2="435" y2="360" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>
      `;
      break;
    case "watch":
      body = `
        <rect x="348" y="135" width="104" height="470" rx="34" fill="#1e293b"/>
        <rect x="302" y="245" width="196" height="235" rx="46" fill="#0f172a" stroke="#64748b" stroke-width="8"/>
        <rect x="320" y="263" width="160" height="199" rx="34" fill="url(#screenGrad)"/>
        <circle cx="400" cy="362" r="46" fill="none" stroke="rgba(255,255,255,0.85)" stroke-width="8"/>
        <path d="M400 362 L400 330 M400 362 L426 374" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>
        <rect x="502" y="310" width="14" height="44" rx="6" fill="#475569"/>
      `;
      break;
    case "camera":
      body = `
        <rect x="200" y="235" width="400" height="250" rx="28" fill="#1e293b" stroke="#475569" stroke-width="6"/>
        <path d="M310 235 L340 185 L460 185 L490 235 Z" fill="#0f172a"/>
        <circle cx="400" cy="362" r="96" fill="#0f172a" stroke="#94a3b8" stroke-width="10"/>
        <circle cx="400" cy="362" r="66" fill="url(#screenGrad)"/>
        <circle cx="378" cy="338" r="18" fill="rgba(255,255,255,0.35)"/>
        <rect x="235" y="210" width="46" height="25" rx="6" fill="${accent}"/>
      `;
      break;
    case "powerbank":
      body = `
        <rect x="285" y="165" width="230" height="390" rx="34" fill="#1e293b" stroke="#475569" stroke-width="6"/>
        <rect x="315" y="205" width="170" height="70" rx="14" fill="url(#screenGrad)"/>
        <circle cx="350" cy="500" r="8" fill="#10b981"/>
        <circle cx="383" cy="500" r="8" fill="#10b981"/>
        <circle cx="416" cy="500" r="8" fill="#10b981"/>
        <circle cx="449" cy="500" r="8" fill="#10b981"/>
      `;
      break;
    case "keyboard":
      body = `
        <rect x="145" y="265" width="510" height="190" rx="22" fill="#0f172a" stroke="${accent}" stroke-width="6"/>
        <rect x="172" y="292" width="456" height="26" rx="6" fill="#334155"/>
        <rect x="172" y="330" width="456" height="26" rx="6" fill="url(#screenGrad)"/>
        <rect x="172" y="368" width="456" height="26" rx="6" fill="#334155"/>
        <rect x="255" y="406" width="290" height="26" rx="6" fill="${accent2}"/>
      `;
      break;
    case "mouse":
      body = `
        <rect x="305" y="180" width="190" height="340" rx="95" fill="#0f172a" stroke="${accent}" stroke-width="7"/>
        <line x1="400" y1="184" x2="400" y2="305" stroke="#334155" stroke-width="5"/>
        <rect x="387" y="230" width="26" height="58" rx="13" fill="url(#screenGrad)"/>
        <path d="M350 420 Q400 455 450 420" fill="none" stroke="${accent2}" stroke-width="8" stroke-linecap="round"/>
      `;
      break;
    case "console":
      body = `
        <path d="M290 155 L345 140 L345 530 L275 530 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="5"/>
        <path d="M510 155 L455 140 L455 530 L525 530 Z" fill="#ffffff" stroke="#cbd5e1" stroke-width="5"/>
        <rect x="342" y="155" width="116" height="375" fill="#0f172a"/>
        <line x1="348" y1="175" x2="348" y2="495" stroke="#3b82f6" stroke-width="7" stroke-linecap="round"/>
        <line x1="452" y1="175" x2="452" y2="495" stroke="#3b82f6" stroke-width="7" stroke-linecap="round"/>
      `;
      break;
  }

  return `<g transform="${transform}">${body}</g>`;
}

const STUDIO_PALETTES: [string, string, string][] = [
  ["#eef2ff", "#4f46e5", "#818cf8"],
  ["#f0fdfa", "#0d9488", "#2dd4bf"],
  ["#fef2f2", "#dc2626", "#f87171"],
  ["#fff7ed", "#ea580c", "#fb923c"],
  ["#f5f3ff", "#7c3aed", "#a78bfa"],
  ["#ecfdf5", "#059669", "#34d399"],
  ["#eff6ff", "#2563eb", "#60a5fa"],
  ["#fdf2f8", "#db2777", "#f472b6"],
  ["#ecfeff", "#0891b2", "#22d3ee"],
  ["#fffbeb", "#d97706", "#fbbf24"],
];

/**
 * تولید تصویر استودیویی سبک با فرمت WebP (حدود 10 تا 20 کیلوبایت) برای محصولات نمونه
 */
export async function generateStudioProductWebp(params: {
  name: string;
  brand?: string | null;
  colorIndex: number;
  angle: number;
}): Promise<Buffer> {
  const [bgLight, accent, accent2] = STUDIO_PALETTES[(params.colorIndex + params.angle) % STUDIO_PALETTES.length];
  const kind = detectKind(params.name);
  const brandLabel = escapeXml((params.brand || "SHOP").toUpperCase().slice(0, 18));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="800" viewBox="0 0 800 800">
    <defs>
      <radialGradient id="bgGrad" cx="50%" cy="42%" r="65%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="100%" stop-color="${bgLight}"/>
      </radialGradient>
      <linearGradient id="screenGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${accent}"/>
        <stop offset="100%" stop-color="${accent2}"/>
      </linearGradient>
    </defs>
    <rect width="800" height="800" fill="url(#bgGrad)"/>
    <circle cx="400" cy="360" r="245" fill="${accent}" opacity="0.07"/>
    <ellipse cx="400" cy="600" rx="195" ry="26" fill="#0f172a" opacity="0.11"/>
    ${renderProductShape(kind, accent, accent2, params.angle)}
    <rect x="44" y="44" width="156" height="42" rx="21" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>
    <text x="122" y="71" font-family="Arial, sans-serif" font-size="16" font-weight="bold" fill="${accent}" text-anchor="middle">${brandLabel}</text>
  </svg>`;

  return sharp(Buffer.from(svg))
    .resize(800, 800)
    .webp({ quality: 82, effort: 6, smartSubsample: true })
    .toBuffer();
}
