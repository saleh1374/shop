import type { MetadataRoute } from "next";
import { getSettings, setting } from "@/lib/settings";

export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const s = await getSettings().catch(() => ({}));
  const name = setting(s, "store_name", "فروشگاه نمونه");
  const description = setting(s, "store_description", "فروشگاه اینترنتی با ارسال سریع و ضمانت اصالت کالا");

  return {
    name,
    short_name: name,
    description,
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#4f46e5",
    dir: "rtl",
    lang: "fa",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
