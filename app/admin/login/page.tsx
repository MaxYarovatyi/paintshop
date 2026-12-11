// app/admin/login/page.tsx
import { Suspense } from "react";
import { signIn } from "@/lib/actions/auth";
import { btn, card, field } from "@/components/admin/ui";

export default function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense>
      <LoginForm searchParams={searchParams} />
    </Suspense>
  );
}

async function LoginForm({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas-muted px-4">
      <form action={signIn} className={`${card} w-full max-w-sm space-y-4 p-6`}>
        <h1 className="text-title font-medium text-ink">Admin login</h1>
        {error && <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <div>
          <label htmlFor="login-email" className={field.label}>Email</label>
          <input id="login-email" name="email" type="email" autoComplete="username" required className={field.input} />
        </div>
        <div>
          <label htmlFor="login-password" className={field.label}>Password</label>
          <input id="login-password" name="password" type="password" autoComplete="current-password" required className={field.input} />
        </div>
        <button type="submit" className={`${btn.primary} w-full`}>
          Log in
        </button>
      </form>
    </div>
  );
}