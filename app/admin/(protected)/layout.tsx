// app/admin/(protected)/layout.tsx
import { Suspense } from "react";
import Link from "next/link";
import { signOut } from "@/lib/actions/auth";
import AdminNav from "@/components/admin/AdminNav";
import { btn } from "@/components/admin/ui";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-canvas-muted">
      <header className="sticky top-0 z-30 border-b border-canvas-border bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 md:px-8">
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/admin" className="text-lead font-medium text-ink">
              Admin
            </Link>
            {/* The active tab reads the URL, which is request-time data. */}
            <Suspense fallback={<div className="h-10" />}>
              <AdminNav />
            </Suspense>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/" target="_blank" className={btn.ghost}>
              View site
            </Link>
            <form action={signOut}>
              <button type="submit" className={btn.ghost}>
                Log out
              </button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 md:px-8 md:py-10">
        {/* Admin pages read the session, which is request-time data. */}
        <Suspense fallback={<p className="text-ink-muted">Loading…</p>}>{children}</Suspense>
      </main>
    </div>
  );
}
