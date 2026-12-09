import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import ProfileSettings from "@/components/profile-settings";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/account/login?next=/account/profile");

  return (
    <ProfileSettings
      user={{
        ...user,
        createdAt: user.createdAt.toISOString(),
      }}
    />
  );
}
