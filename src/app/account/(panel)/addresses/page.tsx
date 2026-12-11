import { requireUser, getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import AddressBook from "@/components/address-book";
import { toFa } from "@/lib/format";

export const dynamic = "force-dynamic";

function stripLocationPrefix(fullAddress: string, province?: string | null, city?: string | null): string {
  let clean = fullAddress.trim();
  const prefixes = [
    province && city ? `${province}، ${city}،` : "",
    province && city ? `${province}, ${city},` : "",
    province ? `${province}،` : "",
    city ? `${city}،` : "",
  ].filter(Boolean);
  for (const pre of prefixes) {
    if (clean.startsWith(pre)) clean = clean.slice(pre.length).trim();
  }
  return clean;
}

export default async function AccountAddressesPage() {
  const session = await requireUser("/account/addresses");
  const [user, addresses, pastOrders] = await Promise.all([
    getCurrentUser(),
    db.address.findMany({
      where: { userId: session.id },
      orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
    }),
    db.order.findMany({
      where: { userId: session.id, address: { not: null } },
      select: {
        id: true,
        orderNumber: true,
        customerName: true,
        customerPhone: true,
        province: true,
        city: true,
        address: true,
        postalCode: true,
      },
      orderBy: { createdAt: "desc" },
      take: 15,
    }),
  ]);

  // استخراج آدرس‌های خریدهای قبلی که هنوز در دفترچه آدرس ذخیره نشده‌اند
  const normKey = (p: string, c: string, a: string) =>
    `${p}|${c}|${a}`.replace(/\s+/g, " ").trim().toLowerCase();
  const seen = new Set(addresses.map((a) => normKey(a.province, a.city, a.address)));

  const orderAddresses: {
    id: string;
    title: string;
    receiverName: string;
    receiverPhone: string;
    province: string;
    city: string;
    address: string;
    postalCode: string | null;
  }[] = [];

  for (const o of pastOrders) {
    if (!o.address) continue;
    const prov = o.province ?? "";
    const city = o.city ?? "";
    const street = stripLocationPrefix(o.address, prov, city);
    if (!street) continue;
    const key = normKey(prov, city, street);
    if (seen.has(key)) continue;
    seen.add(key);
    orderAddresses.push({
      id: o.id,
      title: `آدرس سفارش #${toFa(o.orderNumber)}`,
      receiverName: o.customerName,
      receiverPhone: o.customerPhone,
      province: prov,
      city,
      address: street,
      postalCode: o.postalCode,
    });
  }

  return (
    <AddressBook
      addresses={addresses}
      previousOrderAddresses={orderAddresses}
      defaultName={user?.name ?? ""}
      defaultPhone={user?.phone ?? ""}
    />
  );
}
