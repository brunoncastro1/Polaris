"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { href: "/portal", label: "Overview", key: "overview" },
  { href: "/portal/visits", label: "Visits & photos", key: "visits" },
  { href: "/portal/team", label: "Team", key: "team" },
  { href: "/portal/safety", label: "Safety & quality", key: "safety" },
  { href: "/portal/billing", label: "Billing", key: "billing" },
  { href: "/portal/account", label: "My info", key: "account" },
  { href: "/portal/products", label: "Products used", key: "products" },
  { href: "/portal/feedback", label: "Share feedback", key: "feedback" },
] as const;

export type PreviewTab = (typeof tabs)[number]["key"];

export default function Tabs({ preview }: { preview?: { href: string; tab?: PreviewTab } }) {
  const path = usePathname();
  return (
    <nav className="tabs" aria-label="Portal sections"><div className="wrap">
      {tabs.map((t) => {
        if (preview) {
          const href = t.key === "overview" ? preview.href : `${preview.href}?tab=${t.key}`;
          return <Link key={t.href} href={href} aria-current={t.key === (preview.tab ?? "overview") ? "page" : undefined}>{t.label}</Link>;
        }
        const active = t.key === "overview" ? path === "/portal" : path.startsWith(t.href);
        return <Link key={t.href} href={t.href} aria-current={active ? "page" : undefined}>{t.label}</Link>;
      })}
    </div></nav>
  );
}
