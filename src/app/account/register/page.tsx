import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isGoogleAuthConfigured } from "@/lib/google-auth";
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
  const [user, googleEnabled] = await Promise.all([getCurrentUser(), isGoogleAuthConfigured()]);
  if (user) redirect(nextPath);

  return <RegisterForm nextPath={nextPath} googleEnabled={googleEnabled} />;
}
