import { prisma } from "@/lib/prisma"
import Link from "next/link"

export default async function HomePage() {
  const articles = await prisma.article.findMany({
    where: { status: "PUBLISHED" },
    orderBy: { publishedAt: "desc" },
    include: { 
      author: { select: { name: true, image: true } },
      tags: true 
    },
    take: 20
  })

  const featuredArticle = articles[0];
  const secondaryArticles = articles.slice(1, 4);
  const latestArticles = articles.slice(4);

  const isTextOnlyHero = featuredArticle && !featuredArticle.coverImageUrl;

  return (
    <div className="flex flex-col container mx-auto px-4 py-8 md:py-12 space-y-16">
      
      {/* Editorial Hero Area */}
      {(featuredArticle || secondaryArticles.length > 0) && (
        <section className={`grid gap-8 lg:gap-12 ${isTextOnlyHero ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-12'}`}>
          
          {/* Primary Featured Story */}
          {featuredArticle && (
            <div className={isTextOnlyHero ? 'col-span-1 max-w-5xl mx-auto w-full py-10 md:py-16' : `col-span-1 ${secondaryArticles.length > 0 ? 'lg:col-span-8' : 'lg:col-span-12'}`}>
              <Link href={`/articles/${featuredArticle.slug}`} className="group block">
                <article className={`flex flex-col ${isTextOnlyHero ? 'items-center text-center' : ''}`}>
                  {featuredArticle.coverImageUrl && (
                    <div className="aspect-[16/9] w-full overflow-hidden bg-muted mb-6 rounded-md">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img 
                        src={featuredArticle.coverImageUrl} 
                        alt={featuredArticle.title} 
                        className="object-cover w-full h-full transition-transform duration-700 ease-out group-hover:scale-105"
                      />
                    </div>
                  )}
                  
                  <div className={`flex flex-col mt-2 w-full ${isTextOnlyHero ? 'items-center' : ''}`}>
                    <div className={`flex flex-wrap items-center gap-3 text-xs tracking-wider uppercase text-muted-foreground font-semibold mb-5 ${isTextOnlyHero ? 'justify-center' : ''}`}>
                      {featuredArticle.tags.length > 0 && (
                        <span className="text-brand">{featuredArticle.tags[0].name}</span>
                      )}
                      {featuredArticle.tags.length > 0 && <span>•</span>}
                      <time dateTime={featuredArticle.publishedAt?.toISOString()}>
                        {featuredArticle.publishedAt?.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}
                      </time>
                    </div>
                    
                    <h1 className={`${isTextOnlyHero ? 'text-5xl md:text-6xl lg:text-[4.5rem]' : 'text-4xl md:text-5xl'} font-serif font-medium leading-[1.1] tracking-tight text-foreground group-hover:text-muted-foreground transition-colors duration-300 mb-6 ${isTextOnlyHero ? 'max-w-4xl text-balance' : ''}`}>
                      {featuredArticle.title}
                    </h1>
                    
                    {featuredArticle.excerpt && (
                      <p className={`text-lg md:text-xl text-muted-foreground leading-relaxed font-serif mb-8 ${isTextOnlyHero ? 'max-w-2xl text-balance' : 'line-clamp-3'}`}>
                        {featuredArticle.excerpt}
                      </p>
                    )}
                    
                    <div className={`mt-2 flex items-center ${isTextOnlyHero ? '' : 'pt-4 border-t border-border/40'}`}>
                      <div className="h-10 w-10 rounded-full bg-muted mr-3 flex items-center justify-center overflow-hidden">
                         {featuredArticle.author.image ? (
                            /* eslint-disable-next-line @next/next/no-img-element */
                            <img src={featuredArticle.author.image} alt={featuredArticle.author.name || ""} className="h-full w-full object-cover" />
                         ) : (
                            <span className="text-sm font-serif italic text-muted-foreground">{featuredArticle.author.name?.charAt(0) || "A"}</span>
                         )}
                      </div>
                      <div className={`flex flex-col ${isTextOnlyHero ? 'text-left' : ''}`}>
                        <span className="text-sm font-medium">{featuredArticle.author.name || "Anonymous"}</span>
                        <span className="text-xs text-muted-foreground">{Math.max(1, Math.ceil((featuredArticle.content?.split(' ').length || 0) / 200))} min read</span>
                      </div>
                    </div>
                  </div>
                </article>
              </Link>
            </div>
          )}

          {/* Secondary Stories Sidebar / Row */}
          {secondaryArticles.length > 0 && (
            <div className={isTextOnlyHero 
              ? 'col-span-1 grid grid-cols-1 md:grid-cols-3 gap-8 pt-12 mt-4 border-t border-border' 
              : 'col-span-1 lg:col-span-4 flex flex-col gap-8 border-t lg:border-t-0 lg:border-l border-border pt-8 lg:pt-0 lg:pl-12'
            }>
              {secondaryArticles.map((article) => (
                <article key={article.id} className="group">
                  <Link href={`/articles/${article.slug}`} className="block h-full flex flex-col">
                    {article.coverImageUrl && (
                      <div className={`w-full overflow-hidden bg-muted mb-4 rounded-md ${isTextOnlyHero ? 'aspect-[3/2]' : 'aspect-[2/1] hidden md:block lg:hidden xl:block'}`}>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img 
                          src={article.coverImageUrl} 
                          alt={article.title} 
                          className="object-cover w-full h-full transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      </div>
                    )}
                    
                    <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted-foreground font-semibold mb-2">
                        <span className="text-brand">{article.tags[0].name}</span>
                    </div>
                    
                    <h3 className="text-xl font-serif leading-tight font-medium mb-3 group-hover:text-muted-foreground transition-colors duration-200">
                      {article.title}
                    </h3>
                    
                    <div className="flex items-center text-xs text-muted-foreground gap-2 mt-auto pt-2">
                      <span className="font-medium text-foreground">{article.author.name || "Anonymous"}</span>
                      <span>•</span>
                      <time dateTime={article.publishedAt?.toISOString()}>
                        {article.publishedAt?.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </time>
                    </div>
                  </Link>
                </article>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Divider */}
      {featuredArticle && latestArticles.length > 0 && (
        <hr className="border-border" />
      )}

      {/* Latest Stories Feed (Rows) */}
      {latestArticles.length > 0 && (
        <section>
          <div className="mb-10 flex items-baseline justify-between">
            <h2 className="text-2xl font-serif font-medium tracking-tight">More stories</h2>
          </div>
          
          <div className="flex flex-col divide-y divide-border">
            {latestArticles.map((article) => (
              <article key={article.id} className="py-8 group flex flex-col md:flex-row gap-6 md:gap-10 items-start">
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
                    <h2 className="text-2xl md:text-3xl font-serif font-medium leading-tight mb-3 group-hover:text-muted-foreground transition-colors">
                      {article.title}
                    </h2>
                    {article.excerpt && (
                      <p className="text-muted-foreground line-clamp-2 leading-relaxed mb-4 font-serif text-lg">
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
                            <Link key={tag.id} href={`/topics/${tag.slug}`} className="hover:text-brand hover:underline px-2 py-0.5 bg-secondary text-secondary-foreground rounded-full transition-colors">
                              {tag.name}
                            </Link>
                          ))}
                        </div>
                      </>
                    )}
                  </div>
                </div>
                
                {article.coverImageUrl && (
                  <div className="order-1 md:order-2 w-full md:w-56 lg:w-72 shrink-0 aspect-[16/9] md:aspect-square lg:aspect-[4/3] overflow-hidden bg-muted rounded-md">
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
        </section>
      )}

      {articles.length === 0 && (
        <div className="flex flex-col items-center justify-center py-32 text-center">
          <span className="font-serif italic text-4xl text-muted-foreground/30 mb-6">Chronicle</span>
          <h2 className="text-2xl font-serif text-muted-foreground">No stories have been published yet.</h2>
          <p className="text-muted-foreground mt-2">Check back soon for our first editorial piece.</p>
        </div>
      )}
      
    </div>
  )
}
