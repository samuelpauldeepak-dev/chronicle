import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import Link from "next/link"
import { formatDistanceToNow } from "date-fns"

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>
}) {
  const { tab } = await searchParams;
  const session = await auth()
  
  if (!session?.user) return null

  const currentTab = tab || "all"

  const whereClause: { authorId: string; status?: "DRAFT" | "PUBLISHED" } = { authorId: session.user.id! }
  if (currentTab === "drafts") whereClause.status = "DRAFT"
  if (currentTab === "published") whereClause.status = "PUBLISHED"

  const articles = await prisma.article.findMany({
    where: whereClause,
    orderBy: { updatedAt: "desc" }
  })

  // Get counts for tabs
  const allCount = await prisma.article.count({ where: { authorId: session.user.id } })
  const draftCount = await prisma.article.count({ where: { authorId: session.user.id, status: "DRAFT" } })
  const publishedCount = await prisma.article.count({ where: { authorId: session.user.id, status: "PUBLISHED" } })

  return (
    <div className="space-y-10 max-w-4xl">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between border-b border-border pb-6 gap-6">
        <div>
          <h1 className="text-4xl font-serif font-medium tracking-tight mb-6">Your stories</h1>
          
          <div className="flex items-center gap-6 text-sm font-medium">
            <Link 
              href="/dashboard" 
              className={`pb-2 border-b-2 transition-colors ${currentTab === "all" ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              All {allCount > 0 && <span className="ml-1.5 opacity-60 font-normal">{allCount}</span>}
            </Link>
            <Link 
              href="/dashboard?tab=drafts" 
              className={`pb-2 border-b-2 transition-colors ${currentTab === "drafts" ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              Drafts {draftCount > 0 && <span className="ml-1.5 opacity-60 font-normal">{draftCount}</span>}
            </Link>
            <Link 
              href="/dashboard?tab=published" 
              className={`pb-2 border-b-2 transition-colors ${currentTab === "published" ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
            >
              Published {publishedCount > 0 && <span className="ml-1.5 opacity-60 font-normal">{publishedCount}</span>}
            </Link>
          </div>
        </div>
        
        <Link 
          href="/dashboard/editor" 
          className="bg-primary text-primary-foreground px-5 py-2.5 rounded-full text-sm font-medium hover:bg-primary/90 transition-colors shrink-0 flex items-center justify-center sm:w-auto w-full mb-2"
        >
          Write a story
        </Link>
      </div>

      {articles.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <span className="font-serif italic text-4xl text-muted-foreground/30 mb-6">Chronicle</span>
          <h2 className="text-xl font-medium text-foreground mb-2">
            {currentTab === "all" ? "You haven't written any stories yet." : `You have no ${currentTab} stories.`}
          </h2>
          <p className="text-muted-foreground mb-8">Start your first draft and share your ideas with the world.</p>
          <Link 
            href="/dashboard/editor" 
            className="border border-border text-foreground px-6 py-2 rounded-full text-sm font-medium hover:bg-muted transition-colors"
          >
            Start writing
          </Link>
        </div>
      ) : (
        <div className="flex flex-col divide-y divide-border">
          {articles.map((article) => (
            <div key={article.id} className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 group">
              <div className="flex-1 min-w-0 pr-4">
                <Link href={`/dashboard/editor/${article.id}`} className="block">
                  <h3 className="text-xl font-serif font-medium text-foreground truncate group-hover:text-muted-foreground transition-colors">
                    {article.title || "Untitled story"}
                  </h3>
                  {article.excerpt && (
                    <p className="text-muted-foreground text-sm truncate mt-1">
                      {article.excerpt}
                    </p>
                  )}
                </Link>
                <div className="flex items-center gap-3 mt-3 text-xs text-muted-foreground font-medium">
                  {article.status === "PUBLISHED" ? (
                    <span className="text-green-700 bg-green-50 px-2 py-0.5 rounded-sm border border-green-200">
                      Published
                    </span>
                  ) : (
                    <span className="text-amber-700 bg-amber-50 px-2 py-0.5 rounded-sm border border-amber-200">
                      Draft
                    </span>
                  )}
                  <span>Last edited {formatDistanceToNow(article.updatedAt, { addSuffix: true })}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 shrink-0">
                <Link 
                  href={`/dashboard/editor/${article.id}`}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Edit
                </Link>
                <span className="text-border">•</span>
                <Link 
                  href={`/articles/${article.slug}`}
                  className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
                >
                  Preview
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
