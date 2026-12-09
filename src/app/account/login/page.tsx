import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isGoogleAuthConfigured } from "@/lib/google-auth";
import { safeRedirectPath } from "@/lib/format";
import { LoginForm } from "@/components/auth-forms";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string; error?: string }>;
}) {
  const { next, error } = await searchParams;
  const nextPath = safeRedirectPath(next, "/account");
  const [user, googleEnabled] = await Promise.all([getCurrentUser(), isGoogleAuthConfigured()]);
  if (user) redirect(nextPath);

  return (
    <LoginForm
      nextPath={nextPath}
      initialError={error}
      googleEnabled={googleEnabled}
    />
  );
}
