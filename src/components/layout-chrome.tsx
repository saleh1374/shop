"use client";

import { usePathname } from "next/navigation";

export default function LayoutChrome({
  header,
  footer,
  children,
}: {
  header: React.ReactNode;
  footer: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const isStandaloneShell = pathname.startsWith("/admin") || pathname.startsWith("/invoice");

  if (isStandaloneShell) {
    return <div className="min-h-screen flex flex-col">{children}</div>;
  }

  return (
    <>
      {header}
      <main className="flex-1">{children}</main>
      {footer}
    </>
  );
}
