import Link from "next/link";
import { auth } from "@/lib/auth";

export async function SiteFooter() {
  const session = await auth();
  return (
    <footer className="border-t border-border mt-auto">
      <div className="container mx-auto px-4 py-8 md:py-12 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-2">
          <span className="font-serif italic font-bold tracking-tight text-xl text-primary">
            Chronicle<span className="text-brand">.</span>
          </span>
        </div>
        <p className="text-center text-sm leading-loose text-muted-foreground md:text-left">
          Built for writers. A premium editorial experience.
        </p>
        <nav className="flex gap-4 text-sm text-muted-foreground">
          {session ? (
            <>
              <Link href="/dashboard" className="hover:text-primary transition-colors">
                Dashboard
              </Link>
              <Link href="/settings/profile" className="hover:text-primary transition-colors">
                Settings
              </Link>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-primary transition-colors">
                Sign In
              </Link>
              <Link href="/register" className="hover:text-primary transition-colors">
                Create Account
              </Link>
            </>
          )}
        </nav>
      </div>
    </footer>
  );
}
