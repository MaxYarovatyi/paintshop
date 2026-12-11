"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ABOUT_BODY } from "@/lib/brand";

const links = [
    { href: "/gallery", label: "Works", match: ["/gallery", "/paintings"] },
    { href: "/about", label: "About", match: ["/about"] },
    { href: "/contact", label: "Contact", match: ["/contact"] },
].filter((l) => l.href !== "/about" || ABOUT_BODY !== null);

export default function Nav() {
    const pathname = usePathname();
    const [open, setOpen] = useState(false);
    const isActive = (match: string[]) => match.some((m) => pathname === m || pathname.startsWith(`${m}/`));

    return (
        <>
            <nav aria-label="Main" className="hidden gap-8 sm:flex">
                {links.map((l) => {
                    const active = isActive(l.match);
                    return (
                        <Link
                            key={l.href}
                            href={l.href}
                            aria-current={active ? "page" : undefined}
                            className={`inline-flex min-h-11 items-center ${active ? "text-ink" : "text-ink-muted hover:text-ink"}`}
                        >
                            {l.label}
                        </Link>
                    );
                })}
            </nav>

            <button
                type="button"
                onClick={() => setOpen(!open)}
                className="-mx-2 inline-flex min-h-11 items-center px-2 text-ink sm:hidden"
                aria-expanded={open}
                aria-controls="mobile-menu"
            >
                {open ? "Close" : "Menu"}
            </button>

            {open && (
                <div id="mobile-menu" className="absolute left-0 right-0 top-full z-50 border-b border-canvas-border bg-canvas sm:hidden">
                    <nav aria-label="Main" className="flex flex-col px-6 py-2">
                        {links.map((l) => {
                            const active = isActive(l.match);
                            return (
                                <Link
                                    key={l.href}
                                    href={l.href}
                                    onClick={() => setOpen(false)}
                                    aria-current={active ? "page" : undefined}
                                    className={`flex min-h-11 items-center ${active ? "text-ink" : "text-ink-muted"}`}
                                >
                                    {l.label}
                                </Link>
                            );
                        })}
                    </nav>
                </div>
            )}
        </>
    );
}
