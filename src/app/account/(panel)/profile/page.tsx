import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import ProfileSettings from "@/components/profile-settings";

export const dynamic = "force-dynamic";

export default async function AccountProfilePage() {
  const user = await getCurrentUser();
  if (!user) redirect("/account/login?next=/account/profile");

  const [ordersCount, addressesCount, defaultAddress] = await Promise.all([
    db.order.count({ where: { userId: user.id } }),
    db.address.count({ where: { userId: user.id } }),
    db.address.findFirst({
      where: { userId: user.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
      select: { title: true, province: true, city: true, address: true, receiverPhone: true },
    }),
  ]);

  return (
    <ProfileSettings
      user={{
        ...user,
        createdAt: user.createdAt.toISOString(),
      }}
      stats={{
        ordersCount,
        addressesCount,
        defaultAddress,
      }}
    />
  );
}
