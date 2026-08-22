import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { Metadata } from "next"
import Link from "next/link"

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tag = await prisma.tag.findUnique({
    where: { slug }
  })

  if (!tag) return {}

  return {
    title: `${tag.name} Stories | Chronicle`,
    description: `Read the latest stories and insights about ${tag.name} on Chronicle.`,
    alternates: {
      canonical: `/topics/${tag.slug}`,
    },
    openGraph: {
      title: `${tag.name} | Chronicle`,
      description: `Read the latest stories and insights about ${tag.name}.`,
      type: "website",
    }
  }
}

export default async function TopicPage({ params }: Props) {
  const { slug } = await params;
  
  const tag = await prisma.tag.findUnique({
    where: { slug },
    include: {
      articles: {
        where: { status: "PUBLISHED" },
        orderBy: { publishedAt: "desc" },
        include: { author: { select: { name: true, image: true } }, tags: true },
        take: 20
      }
    }
  })

  if (!tag) notFound()

  const articles = tag.articles

  return (
    <div className="container mx-auto px-4 py-12 md:py-16 max-w-4xl min-h-[60vh]">
      <div className="mb-12 border-b border-border pb-8 text-center">
        <h1 className="text-4xl md:text-5xl font-serif font-medium tracking-tight mb-4">
          {tag.name}
        </h1>
        <p className="text-xl text-muted-foreground font-serif">
          Stories, ideas, and perspectives on {tag.name}.
        </p>
        <div className="mt-6 inline-flex items-center justify-center px-3 py-1 rounded-full bg-muted text-sm text-muted-foreground font-medium">
          {articles.length} {articles.length === 1 ? 'story' : 'stories'}
        </div>
      </div>

      {articles.length === 0 ? (
        <div className="py-20 text-center">
          <p className="text-xl text-muted-foreground font-serif">No stories published in this topic yet.</p>
        </div>
      ) : (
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
                        {article.tags.slice(0, 2).map((t: { id: string, name: string, slug: string }) => (
                          <Link key={t.id} href={`/topics/${t.slug}`} className={`hover:text-foreground hover:underline px-2 py-0.5 rounded-full transition-colors ${t.id === tag.id ? 'bg-secondary text-secondary-foreground' : 'bg-muted'}`}>
                            {t.name}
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
      )}
    </div>
  )
}
