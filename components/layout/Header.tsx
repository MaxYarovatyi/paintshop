import Link from "next/link";
import { SHOP_NAME } from "@/lib/brand";
import Nav from "./Nav";
import PageContainer from "./PageContainer";

export default function Header() {
    return (
        <header className="relative z-40 border-b border-canvas-border py-4">
            <PageContainer className="relative flex items-center justify-between">
                <Link href="/" className="inline-flex min-h-11 items-center text-lead font-medium text-ink">
                    {SHOP_NAME}
                </Link>
                <Nav />
            </PageContainer>
        </header>
    );
}
