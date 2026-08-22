import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { Search as SearchIcon } from "lucide-react"

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>
}) {
  const { q } = await searchParams;
  const query = q || ""
  
  let articles: {
    id: string;
    title: string;
    slug: string;
    excerpt: string | null;
    content: string | null;
    coverImageUrl: string | null;
    publishedAt: Date | null;
    author: { name: string | null; image: string | null };
    tags: { id: string; name: string; slug: string }[];
  }[] = []
  
  if (query.trim()) {
    articles = await prisma.article.findMany({
      where: {
        status: "PUBLISHED",
        OR: [
          { title: { contains: query } },
          { excerpt: { contains: query } },
          { content: { contains: query } },
          { tags: { some: { name: { contains: query } } } }
        ]
      },
      include: { 
        author: { select: { name: true, image: true } },
        tags: true
      },
      orderBy: { publishedAt: "desc" },
      take: 20
    })
  }

  return (
    <div className="container mx-auto px-4 py-12 md:py-16 max-w-4xl min-h-[60vh]">
      <div className="mb-12">
        <form action="/search" method="GET" className="relative max-w-2xl">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-6 w-6 text-muted-foreground" />
          <input 
            type="search" 
            name="q" 
            defaultValue={query}
            placeholder="Search for stories, topics, or authors..." 
            className="w-full h-16 pl-14 pr-6 rounded-full bg-muted/30 border border-border focus:bg-background focus:border-border focus:outline-none focus:ring-1 focus:ring-ring text-lg transition-all"
            required
            autoFocus
          />
        </form>
      </div>

      {query && (
        <div className="mb-8 border-b border-border pb-4">
          <h1 className="text-3xl font-serif font-medium tracking-tight">
            Results for <span className="italic">&ldquo;{query}&rdquo;</span>
          </h1>
          <p className="text-muted-foreground mt-2">{articles.length} stories found</p>
        </div>
      )}

      {query && articles.length === 0 && (
        <div className="py-20 text-center">
          <p className="text-xl text-muted-foreground font-serif">We couldn&apos;t find any stories matching your search.</p>
          <p className="text-muted-foreground mt-2">Try different keywords or browse our topics.</p>
        </div>
      )}

      {!query && (
        <div className="py-20 text-center text-muted-foreground">
          <SearchIcon className="h-12 w-12 mx-auto mb-4 opacity-20" />
          <p className="text-lg">Enter a search term to find stories.</p>
        </div>
      )}

      <div className="flex flex-col divide-y divide-border">
        {articles.map((article) => (
          <article key={article.id} className="py-8 group flex flex-col md:flex-row gap-8 items-start">
            <div className="flex-1 order-2 md:order-1">
              <div className="flex items-center gap-2 mb-3">
                {article.author.image ? (
                  /* eslint-disable-next-line @next/next/no-img-element */
                  <img src={article.author.image} alt={article.author.name || ""} className="w-6 h-6 rounded-full object-cover" />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-muted flex items-center justify-center">
                    <span className="text-xs font-serif">{article.author.name?.charAt(0) || "A"}</span>
                  </div>
                )}
                <span className="text-sm font-medium">{article.author.name || "Anonymous"}</span>
              </div>
              
              <Link href={`/articles/${article.slug}`} className="block">
                <h2 className="text-2xl font-serif font-medium leading-tight mb-2 group-hover:text-muted-foreground transition-colors">
                  {article.title}
                </h2>
                {article.excerpt && (
                  <p className="text-muted-foreground line-clamp-2 leading-relaxed mb-4">
                    {article.excerpt}
                  </p>
                )}
              </Link>
              
              <div className="flex items-center flex-wrap gap-4 text-xs text-muted-foreground">
                <time dateTime={article.publishedAt?.toISOString()}>
                  {article.publishedAt?.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </time>
                <span>·</span>
                <span>{Math.max(1, Math.ceil((article.content?.split(' ').length || 0) / 200))} min read</span>
                
                {article.tags.length > 0 && (
                  <>
                    <span>·</span>
                    <div className="flex gap-2">
                      {article.tags.slice(0, 2).map((tag: { id: string, name: string, slug: string }) => (
                        <Link key={tag.id} href={`/topics/${tag.slug}`} className="hover:text-foreground hover:underline px-2 py-0.5 bg-muted rounded-full transition-colors">
                          {tag.name}
                        </Link>
                      ))}
                    </div>
                  </>
                )}
              </div>
            </div>
            
            {article.coverImageUrl && (
              <div className="order-1 md:order-2 w-full md:w-48 shrink-0 aspect-[16/9] md:aspect-square overflow-hidden bg-muted rounded-sm">
                <Link href={`/articles/${article.slug}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={article.coverImageUrl} 
                    alt={article.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                </Link>
              </div>
            )}
          </article>
        ))}
      </div>
    </div>
  )
}
