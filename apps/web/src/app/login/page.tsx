import Link from "next/link";
import { Logo } from "@/components/site/logo";
import { LoginForm } from "@/components/auth/login-form";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export const metadata = { title: "Log in" };

export default function LoginPage() {
  const configured = isSupabaseConfigured();
  return (
    <div className="relative grid min-h-screen place-items-center px-6">
      <div className="absolute inset-0 rusty-grid opacity-30" />
      <div className="relative w-full max-w-md">
        <div className="mb-8 flex justify-center">
          <Link href="/">
            <Logo className="text-2xl" />
          </Link>
        </div>
        <LoginForm configured={configured} />
        <p className="mt-6 text-center text-xs text-muted-foreground">
          By continuing you agree this is an unofficial tool, not affiliated with Facepunch or
          Microsoft.
        </p>
      </div>
    </div>
  );
}
