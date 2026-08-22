import Link from "next/link";
import { auth } from "@/lib/auth";
import { Search } from "lucide-react";
import { prisma } from "@/lib/prisma";
import { UserNav } from "@/components/layout/user-nav";

export async function SiteHeader() {
  const session = await auth();
  
  // Fetch topics for the sub-navigation
  const topics = await prisma.tag.findMany({
    take: 10,
    orderBy: { articles: { _count: 'desc' } }
  });

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center space-x-2">
            <span className="font-serif italic font-bold tracking-tight text-2xl text-primary">
              Chronicle<span className="text-brand">.</span>
            </span>
          </Link>
          <div className="hidden md:flex items-center relative">
            <form action="/search" method="GET" className="relative group">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              <input 
                type="search" 
                name="q" 
                placeholder="Search stories..." 
                className="h-10 pl-9 pr-4 rounded-full bg-muted/50 border border-transparent focus:bg-background focus:border-brand focus:outline-none focus:ring-1 focus:ring-brand text-sm transition-all w-[200px] focus:w-[300px]"
                required
              />
            </form>
          </div>
        </div>
        
        <nav className="flex items-center space-x-6 text-sm font-medium">
          <Link href="/search" className="md:hidden text-muted-foreground hover:text-foreground">
            <Search className="h-5 w-5" />
          </Link>
          
          {session ? (
            <>
              <Link href="/dashboard" className="transition-colors hover:text-foreground/80 text-foreground/60 hidden sm:inline-block mr-2">
                Dashboard
              </Link>
              <Link href="/dashboard/editor" className="text-primary-foreground bg-primary px-4 py-2 rounded-full hover:bg-primary/90 transition-colors hidden sm:inline-block">
                Write
              </Link>
              <UserNav user={session.user} />
            </>
          ) : (
            <>
              <Link href="/login" className="transition-colors hover:text-foreground/80 text-foreground/60 hidden sm:inline-block">
                Sign In
              </Link>
              <Link href="/register" className="text-primary-foreground bg-primary px-4 py-2 rounded-full hover:bg-primary/90 transition-colors">
                Get Started
              </Link>
            </>
          )}
        </nav>
      </div>
      
      {/* Topic Navigation */}
      <div className="container mx-auto px-4">
        <nav className="flex items-center gap-6 overflow-x-auto py-3 scrollbar-none border-t border-border/20 text-sm">
          <Link href="/" className="shrink-0 text-muted-foreground hover:text-brand transition-colors font-medium">
            For You
          </Link>
          {topics.map(topic => (
            <Link key={topic.id} href={`/topics/${topic.slug}`} className="shrink-0 text-muted-foreground hover:text-brand transition-colors">
              {topic.name}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}
