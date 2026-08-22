import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { Metadata } from "next"
import Link from "next/link"
import { auth } from "@/lib/auth"
import DOMPurify from 'isomorphic-dompurify'
import { Avatar } from "@/components/ui/avatar"
import { BookmarkButton } from "@/components/ui/bookmark-button"

type Props = {
  params: Promise<{ slug: string }>
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const article = await prisma.article.findUnique({
    where: { slug },
    include: { author: true }
  })

  if (!article) return {}

  return {
    title: article.seoTitle || `${article.title} | Chronicle`,
    description: article.seoDescription || article.excerpt || article.content?.replace(/<[^>]*>?/gm, '').substring(0, 160) || "",
    alternates: {
      canonical: article.canonicalUrl || `${process.env.NEXT_PUBLIC_APP_URL || 'https://chronicle.example.com'}/articles/${article.slug}`,
    },
    robots: {
      index: !article.noIndex && article.status === "PUBLISHED",
      follow: !article.noIndex && article.status === "PUBLISHED",
    },
    openGraph: {
      title: article.seoTitle || article.title,
      description: article.seoDescription || article.excerpt || article.content?.replace(/<[^>]*>?/gm, '').substring(0, 160) || "",
      type: "article",
      publishedTime: article.publishedAt?.toISOString(),
      authors: [article.author.name || "Anonymous"],
      images: article.coverImageUrl ? [article.coverImageUrl] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: article.seoTitle || article.title,
      description: article.seoDescription || article.excerpt || article.content?.replace(/<[^>]*>?/gm, '').substring(0, 160) || "",
      images: article.coverImageUrl ? [article.coverImageUrl] : [],
    }
  }
}

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;
  const session = await auth()
  
  const article = await prisma.article.findUnique({
    where: { slug },
    include: { author: true, tags: true }
  })

  if (!article) notFound()
  if (article.status !== "PUBLISHED") {
    // Only allow owner or admin to see drafts
    if (!session?.user || (article.authorId !== session.user.id && session.user.role !== "ADMIN")) {
      notFound()
    }
  }

  // Fetch related articles based on shared tags
  const tagIds = article.tags.map(t => t.id)
  let relatedArticles: { id: string; title: string; slug: string; coverImageUrl: string | null; publishedAt: Date | null; author: { name: string | null; image: string | null; username: string | null } }[] = []
  if (tagIds.length > 0 && article.status === "PUBLISHED") {
    relatedArticles = await prisma.article.findMany({
      where: {
        status: "PUBLISHED",
        id: { not: article.id },
        tags: { some: { id: { in: tagIds } } }
      },
      include: { author: { select: { name: true, image: true, username: true } }, tags: true },
      orderBy: { publishedAt: "desc" },
      take: 3
    })
  }

  // Check if current user bookmarked it
  let initialBookmarked = false
  if (session?.user?.id) {
    const bookmark = await prisma.bookmark.findUnique({
      where: {
        userId_articleId: {
          userId: session.user.id,
          articleId: article.id
        }
      }
    })
    initialBookmarked = !!bookmark
  }

  // Generate JSON-LD Structured Data
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    image: article.coverImageUrl ? [article.coverImageUrl] : [],
    datePublished: article.publishedAt?.toISOString(),
    dateModified: article.updatedAt?.toISOString(),
    author: [{
      '@type': 'Person',
      name: article.author.name || "Anonymous",
      url: article.author.username ? `${process.env.NEXT_PUBLIC_APP_URL || 'https://chronicle.example.com'}/${article.author.username}` : undefined
    }],
    publisher: {
      '@type': 'Organization',
      name: 'Chronicle',
      logo: {
        '@type': 'ImageObject',
        url: `${process.env.NEXT_PUBLIC_APP_URL || 'https://chronicle.example.com'}/favicon.ico`
      }
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': `${process.env.NEXT_PUBLIC_APP_URL || 'https://chronicle.example.com'}/articles/${article.slug}`
    }
  }

  return (
    <article className="mx-auto w-full px-4 py-12 md:py-20 lg:py-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      {/* Draft Warning */}
      {article.status !== "PUBLISHED" && (
        <div className="max-w-2xl mx-auto mb-12 p-4 bg-amber-50 text-amber-800 border border-amber-200 rounded-sm font-medium text-center shadow-sm">
          This is a {article.status.toLowerCase()} preview. It is not visible to the public.
          {session?.user?.id === article.authorId && (
            <div className="mt-2">
              <Link href={`/dashboard/editor/${article.id}`} className="underline hover:text-amber-900">
                Return to Editor
              </Link>
            </div>
          )}
        </div>
      )}
      
      {/* Article Header */}
      <header className="max-w-3xl mx-auto mb-12 md:mb-16">
        <h1 className="text-4xl md:text-5xl lg:text-[3.5rem] font-serif font-medium leading-[1.15] tracking-tight text-foreground mb-6 md:mb-8 text-balance">
          {article.title}
        </h1>
        
        {article.excerpt && (
          <p className="text-xl md:text-2xl text-muted-foreground leading-relaxed font-serif mb-10 text-balance">
            {article.excerpt}
          </p>
        )}

        <div className="flex items-center gap-4 py-6 border-y border-border/60">
          <Avatar src={article.author.image} alt={article.author.name || ""} size="lg" />
          <div className="flex flex-col">
            <Link href={article.author.username ? `/${article.author.username}` : '#'} className="font-medium text-foreground hover:underline">
              {article.author.name || "Anonymous"}
            </Link>
            <div className="flex items-center text-sm text-muted-foreground gap-2">
              <time dateTime={article.publishedAt?.toISOString()}>
                {article.publishedAt?.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) || "Unpublished"}
              </time>
              <span>·</span>
              <span>{Math.max(1, Math.ceil((article.content?.split(' ').length || 0) / 200))} min read</span>
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            {session?.user && (
              <BookmarkButton articleId={article.id} initialBookmarked={initialBookmarked} pathToRevalidate={`/articles/${article.slug}`} />
            )}
          </div>
        </div>
      </header>

      {/* Hero Image */}
      {article.coverImageUrl && (
        <figure className="max-w-5xl mx-auto mb-16 md:mb-24">
          <div className="aspect-[16/9] w-full overflow-hidden bg-muted rounded-md">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img 
              src={article.coverImageUrl} 
              alt={article.title} 
              className="w-full h-full object-cover"
            />
          </div>
        </figure>
      )}

      {/* Article Body */}
      <div className="max-w-[760px] mx-auto">
        <div 
          className="article-prose"
          dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(article.content || "", { ADD_TAGS: ['iframe'], ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling', 'data-youtube-video', 'style'] }) }}
        />

        {/* Tags */}
        {article.tags.length > 0 && (
          <div className="mt-16 pt-8 border-t border-border flex flex-wrap gap-2">
            {article.tags.map(tag => (
              <Link key={tag.id} href={`/topics/${tag.slug}`} className="px-4 py-1.5 bg-secondary text-secondary-foreground rounded-sm text-sm font-medium hover:bg-secondary/80 hover:text-brand cursor-pointer transition-colors">
                {tag.name}
              </Link>
            ))}
          </div>
        )}

        {/* Author Card */}
        <div className="mt-16 pt-8 border-t border-border flex flex-col md:flex-row gap-6 items-center">
          <Avatar src={article.author.image} alt={article.author.name || ""} size="xl" />
          <div className="flex flex-col justify-center">
            <h3 className="text-xl font-serif font-medium mb-1">
              Written by {article.author.name || "Anonymous"}
            </h3>
            {article.author.bio && (
              <p className="text-muted-foreground leading-relaxed mb-4 text-sm max-w-xl">
                {article.author.bio}
              </p>
            )}
            <Link href={article.author.username ? `/${article.author.username}` : '#'} className="text-sm font-medium hover:text-brand transition-colors hover:underline">
              View Profile
            </Link>
          </div>
        </div>
      </div>

      {/* Related Stories */}
      {relatedArticles.length > 0 && (
        <div className="max-w-5xl mx-auto mt-24 pt-16 border-t border-border">
          <h3 className="text-2xl font-serif font-medium tracking-tight mb-8">Related stories</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {relatedArticles.map(related => (
              <article key={related.id} className="group flex flex-col h-full">
                {related.coverImageUrl ? (
                  <div className="aspect-[3/2] w-full overflow-hidden bg-muted mb-4 rounded-md">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img 
                      src={related.coverImageUrl} 
                      alt={related.title} 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                ) : (
                  <div className="aspect-[3/2] w-full bg-muted flex items-center justify-center mb-4 rounded-md">
                    <span className="font-serif italic text-muted-foreground/30 text-center px-4">{related.title}</span>
                  </div>
                )}
                
                <Link href={`/articles/${related.slug}`} className="block flex-1">
                  <h4 className="text-lg font-serif font-medium leading-tight mb-2 group-hover:text-muted-foreground transition-colors">
                    {related.title}
                  </h4>
                </Link>
                
                <div className="flex items-center text-xs text-muted-foreground mt-4 pt-4 border-t border-border/50">
                  <Link href={related.author.username ? `/${related.author.username}` : '#'} className="font-medium text-foreground hover:underline">
                    {related.author.name || "Anonymous"}
                  </Link>
                  <span className="mx-2">•</span>
                  <time dateTime={related.publishedAt?.toISOString()}>
                    {related.publishedAt?.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                  </time>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </article>
  )
}
