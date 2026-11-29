"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS: { href: string; label: string; short?: string }[] = [
  { href: "/", label: "Home Check" },
  { href: "/evidence", label: "Evidence" },
  { href: "/eval", label: "How the AI was tested", short: "AI testing" },
];

export default function Tabs() {
  const path = usePathname();
  return (
    <nav className="tabs" aria-label="Sections">
      <div className="tabs-inner">
        {TABS.map((t) => (
          <Link key={t.href} href={t.href} className="tab" aria-current={path === t.href ? "page" : undefined}>{t.short ? <><span className="tab-long">{t.label}</span><span className="tab-short">{t.short}</span></> : t.label}</Link>
        ))}
      </div>
    </nav>
  );
}
