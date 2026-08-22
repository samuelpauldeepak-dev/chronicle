import { ArticleForm } from "@/components/editor/article-form"
import { prisma } from "@/lib/prisma"
import { notFound, redirect } from "next/navigation"
import { auth } from "@/lib/auth"

export default async function EditArticlePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth()
  if (!session?.user) redirect("/login")

  const article = await prisma.article.findUnique({
    where: { id },
    include: { tags: true }
  })

  if (!article) notFound()

  if (article.authorId !== session.user.id && session.user.role !== "ADMIN") {
    redirect("/dashboard")
  }

  return (
    <div className="py-6">
      <ArticleForm article={article} />
    </div>
  )
}
