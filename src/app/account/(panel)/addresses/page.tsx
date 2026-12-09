import { requireUser, getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import AddressBook from "@/components/address-book";

export const dynamic = "force-dynamic";

export default async function AccountAddressesPage() {
  const session = await requireUser("/account/addresses");
  const [user, addresses] = await Promise.all([
    getCurrentUser(),
    db.address.findMany({
      where: { userId: session.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    }),
  ]);

  return (
    <AddressBook
      addresses={addresses}
      defaultName={user?.name ?? ""}
      defaultPhone={user?.phone ?? ""}
    />
  );
}
