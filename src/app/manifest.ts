import type { MetadataRoute } from "next";
import { getSettings, setting } from "@/lib/settings";
import { resolveThemeConfig } from "@/lib/theme";

export const dynamic = "force-dynamic";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const s = await getSettings().catch(() => ({}));
  const name = setting(s, "store_name", "فروشگاه آنلاین");
  const description = setting(s, "store_description", `${name} — خرید آنلاین با ارسال سریع و ضمانت اصالت کالا`);
  const theme = resolveThemeConfig(s);

  return {
    name,
    short_name: name,
    description,
    start_url: "/",
    display: "standalone",
    background_color: theme.preset.vars.bg,
    theme_color: theme.preset.vars.brand,
    dir: "rtl",
    lang: "fa",
    icons: [
      {
        src: setting(s, "store_logo") || "/icon.svg",
        sizes: "any",
        type: setting(s, "store_logo") ? "image/webp" : "image/svg+xml",
      },
    ],
  };
}
