"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Briefcase, FileText } from "lucide-react";

const TABS = [
  { href: "/vault", label: "Dokumen", icon: FileText },
  { href: "/vault/jobs", label: "Job Tracker", icon: Briefcase },
];

export function VaultTabs() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Menu Vault"
      className="mb-6 flex gap-5 border-b border-[var(--hairline)]"
    >
      {TABS.map(({ href, label, icon: Icon }) => {
        const active = pathname === href;
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={`-mb-px h-11 inline-flex items-center gap-2 border-b-2 text-sm font-medium transition-colors ${
              active
                ? "border-[var(--accent)] text-[var(--ink)]"
                : "border-transparent text-[var(--ink-muted)] hover:text-[var(--ink)]"
            }`}
          >
            <Icon className="w-4 h-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
