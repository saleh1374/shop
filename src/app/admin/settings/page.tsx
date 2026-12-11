import { requireAdmin } from "@/lib/auth";
import { getSettings } from "@/lib/settings";
import AdminSettingsForm from "@/components/admin-settings-form";

export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const [admin, allSettings] = await Promise.all([requireAdmin(), getSettings()]);
  const hasSmtpPass = Boolean(allSettings.smtp_pass);
  const hasGoogleSecret = Boolean(
    allSettings.google_client_secret?.trim() || process.env.GOOGLE_CLIENT_SECRET?.trim()
  );
  const hasSmsApiKey = Boolean(
    allSettings.sms_api_key?.trim() || process.env.SMS_API_KEY?.trim()
  );
  const safeSettings = { ...allSettings };
  delete safeSettings.smtp_pass;
  delete safeSettings.google_client_secret;
  delete safeSettings.sms_api_key;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl font-black text-slate-900">تنظیمات فروشگاه</h1>
        <p className="text-xs text-slate-500 mt-0.5">
          مدیریت برند، سئو، پرداخت واقعی، ورود با موبایل (OTP) و جیمیل، هزینه ارسال و ایمیل
        </p>
      </div>
      <AdminSettingsForm
        settings={safeSettings}
        adminEmail={admin.email}
        hasSmtpPass={hasSmtpPass}
        hasGoogleSecret={hasGoogleSecret}
        hasSmsApiKey={hasSmsApiKey}
        envGoogleClientId={process.env.GOOGLE_CLIENT_ID ?? ""}
      />
    </div>
  );
}
