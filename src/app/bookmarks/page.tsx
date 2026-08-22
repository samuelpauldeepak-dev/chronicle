import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { redirect } from "next/navigation"

export default async function BookmarksPage() {
  const session = await auth()
  
  if (!session?.user?.id) {
    redirect("/login")
  }

  const bookmarks = await prisma.bookmark.findMany({
    where: { userId: session.user.id },
    include: {
      article: {
        include: {
          author: { select: { name: true, image: true, username: true } },
          tags: true
        }
      }
    },
    orderBy: { createdAt: "desc" }
  })

  return (
    <div className="container mx-auto px-4 py-12 md:py-16 max-w-4xl min-h-[60vh]">
      <div className="mb-12 border-b border-border pb-8">
        <h1 className="text-4xl md:text-5xl font-serif font-medium tracking-tight mb-4">
          Bookmarks
        </h1>
        <p className="text-xl text-muted-foreground font-serif">
          Stories you&apos;ve saved to read later.
        </p>
      </div>

      {bookmarks.length === 0 ? (
        <div className="py-20 text-center text-muted-foreground">
          <p className="text-xl font-serif mb-2">Your reading list is empty.</p>
          <p>When you find a story you like, click the bookmark icon to save it here.</p>
          <Link href="/" className="inline-block mt-6 px-6 py-2 bg-primary text-primary-foreground rounded-full font-medium hover:bg-primary/90 transition-colors">
            Discover stories
          </Link>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-border">
          {bookmarks.map(({ article, id }) => (
            <article key={id} className="py-8 group flex flex-col md:flex-row gap-6 md:gap-10 items-start">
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
                  <Link href={article.author.username ? `/${article.author.username}` : '#'} className="text-sm font-medium hover:underline">
                    {article.author.name || "Anonymous"}
                  </Link>
                </div>
                
                <Link href={`/articles/${article.slug}`} className="block">
                  <h2 className="text-2xl font-serif font-medium leading-tight mb-3 group-hover:text-muted-foreground transition-colors">
                    {article.title}
                  </h2>
                  {article.excerpt && (
                    <p className="text-muted-foreground line-clamp-2 leading-relaxed mb-4 font-serif">
                      {article.excerpt}
                    </p>
                  )}
                </Link>
                
                <div className="flex items-center flex-wrap gap-3 text-xs text-muted-foreground">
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
                          <Link key={tag.id} href={`/topics/${tag.slug}`} className="hover:text-brand hover:underline px-2 py-0.5 bg-muted rounded-full transition-colors">
                            {tag.name}
                          </Link>
                        ))}
                      </div>
                    </>
                  )}
                </div>
              </div>
              
              {article.coverImageUrl && (
                <div className="order-1 md:order-2 w-full md:w-48 lg:w-56 shrink-0 aspect-[16/9] md:aspect-square overflow-hidden bg-muted rounded-md">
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
      )}
    </div>
  )
}
