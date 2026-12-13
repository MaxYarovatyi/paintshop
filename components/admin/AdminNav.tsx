"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const links = [
  { href: "/admin", label: "Paintings", match: (p: string) => p === "/admin" || p.startsWith("/admin/paintings") },
  { href: "/admin/series", label: "Series", match: (p: string) => p.startsWith("/admin/series") },
  { href: "/admin/inquiries", label: "Inquiries", match: (p: string) => p.startsWith("/admin/inquiries") },
];

export default function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex items-center gap-1">
      {links.map((l) => {
        const active = l.match(pathname);
        return (
          <Link
            key={l.href}
            href={l.href}
            aria-current={active ? "page" : undefined}
            className={`inline-flex min-h-10 items-center rounded-md px-3 text-sm font-medium ${
              active ? "bg-ink text-canvas" : "text-ink-muted hover:bg-canvas-muted hover:text-ink"
            }`}
          >
            {l.label}
          </Link>
        );
      })}
    </nav>
  );
}
