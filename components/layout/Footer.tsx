import Link from "next/link";
import { cacheLife } from "next/cache";
import { CONTACT_EMAIL, CONTACT_TELEGRAM_URL, CONTACT_WHATSAPP_URL, SHIPPING_LINE, SHOP_NAME } from "@/lib/brand";

const linkClass = "inline-flex min-h-11 items-center text-ink underline-offset-4 hover:underline";

export default async function Footer() {
    "use cache";
    cacheLife("days");
    // A contact link is shown only when its value is set in lib/brand.ts.
    const contacts = [
        { label: CONTACT_EMAIL, href: `mailto:${CONTACT_EMAIL}` },
        CONTACT_TELEGRAM_URL && { label: "Telegram", href: CONTACT_TELEGRAM_URL },
        CONTACT_WHATSAPP_URL && { label: "WhatsApp", href: CONTACT_WHATSAPP_URL },
    ].filter((c): c is { label: string; href: string } => Boolean(c));

    return (
        <footer className="mt-24 border-t border-canvas-border">
            <div className="mx-auto flex max-w-content flex-col gap-6 px-6 py-10 text-caption md:flex-row md:items-start md:justify-between md:px-10">
                <ul className="flex flex-wrap gap-x-6">
                    {contacts.map((c) => (
                        <li key={c.href}>
                            <a href={c.href} className={linkClass} rel={c.href.startsWith("http") ? "noopener noreferrer" : undefined}>
                                {c.label}
                            </a>
                        </li>
                    ))}
                </ul>
                <div className="flex flex-col gap-1 md:items-end">
                    <p className="text-ink-muted">{SHIPPING_LINE}</p>
                    <Link href="/shipping-returns" className={linkClass}>Shipping and returns</Link>
                    <p className="text-ink-muted">&copy; {new Date().getFullYear()} {SHOP_NAME}</p>
                </div>
            </div>
        </footer>
    );
}
