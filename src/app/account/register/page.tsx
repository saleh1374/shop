import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isGoogleAuthConfigured } from "@/lib/google-auth";
import { getSettings, setting } from "@/lib/settings";
import { resolveSmsConfig } from "@/lib/sms";
import { safeRedirectPath } from "@/lib/format";
import { RegisterForm } from "@/components/auth-forms";

export const dynamic = "force-dynamic";

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;
  const nextPath = safeRedirectPath(next, "/account");
  const [user, googleEnabled, settings] = await Promise.all([
    getCurrentUser(),
    isGoogleAuthConfigured(),
    getSettings(),
  ]);
  if (user) redirect(nextPath);

  const smsCfg = resolveSmsConfig(settings);

  return (
    <RegisterForm
      nextPath={nextPath}
      googleEnabled={googleEnabled}
      otpEnabled={smsCfg.otpEnabled}
      otpReady={smsCfg.ready}
      storeName={setting(settings, "store_name", "فروشگاه")}
      storeTagline={setting(settings, "store_tagline", "")}
      logoUrl={setting(settings, "store_logo", "")}
    />
  );
}
