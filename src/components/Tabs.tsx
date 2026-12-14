"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/portal", label: "Overview" },
  { href: "/portal/visits", label: "Visits & photos" },
  { href: "/portal/billing", label: "Billing" },
  { href: "/portal/account", label: "My info" },
  { href: "/portal/feedback", label: "Share feedback" },
];

export default function Tabs({ preview }: { preview?: { href: string; visits: boolean } }) {
  const path = usePathname();
  return (
    <nav className="tabs" aria-label="Portal sections"><div className="wrap">
      {tabs.map((t) => {
        if (preview) {
          const overview = t.href === "/portal";
          const visits = t.href === "/portal/visits";
          return overview || visits
            ? <Link key={t.href} href={preview.href + (visits ? "?tab=visits" : "")} aria-current={visits === preview.visits ? "page" : undefined}>{t.label}</Link>
            : <a key={t.href} aria-disabled="true">{t.label}</a>;
        }
        const active = t.href === "/portal" ? path === "/portal" : path.startsWith(t.href);
        return <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined}>{t.label}</Link>;
      })}
    </div></nav>
  );
}
