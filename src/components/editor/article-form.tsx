"use client"

import { useState } from "react"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { articleSchema } from "@/lib/validations/article"
import { z } from "zod"
import { createArticleAction, updateArticleAction, deleteArticleAction } from "@/actions/article"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tiptap } from "./tiptap"
import { useRouter } from "next/navigation"
import { uploadImageAction } from "@/actions/image"
import { useRef } from "react"
import { Loader2, UploadCloud, SplitSquareHorizontal, Eye, PenLine } from "lucide-react"
import DOMPurify from "isomorphic-dompurify"

type ArticleFormProps = {
  article?: {
    id: string
    title: string
    excerpt: string | null
    content: string | null
    status: string
    tags: { name: string }[]
    coverImageUrl: string | null
    coverImagePublicId: string | null
    seoTitle: string | null
    seoDescription: string | null
    canonicalUrl: string | null
  }
}

export function ArticleForm({ article }: ArticleFormProps) {
  const router = useRouter()
  const [isPending, setIsPending] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [showSettings, setShowSettings] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [viewMode, setViewMode] = useState<"edit" | "preview" | "split">("edit")
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const form = useForm<z.infer<typeof articleSchema>>({
    resolver: zodResolver(articleSchema),
    defaultValues: {
      title: article?.title || "",
      excerpt: article?.excerpt || "",
      content: article?.content || "",
      status: (article?.status as "DRAFT" | "PUBLISHED" | "ARCHIVED") || "DRAFT",
      coverImageUrl: article?.coverImageUrl || "",
      coverImagePublicId: article?.coverImagePublicId || "",
      seoTitle: article?.seoTitle || "",
      seoDescription: article?.seoDescription || "",
      canonicalUrl: article?.canonicalUrl || "",
      tags: article?.tags.map(t => t.name).join(", ") || "",
    }
  })

  const handleCoverImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    setError(null)
    const formData = new FormData()
    formData.append("file", file)

    const res = await uploadImageAction(formData)
    setIsUploading(false)

    if (res?.url) {
      form.setValue("coverImageUrl", res.url)
      if (res.publicId) {
        form.setValue("coverImagePublicId", res.publicId)
      }
    } else {
      setError(res?.error || "Failed to upload image. You can still paste a URL manually.")
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ""
    }
  }

  const onSubmit = async (values: z.infer<typeof articleSchema>) => {
    setIsPending(true)
    setError(null)

    try {
      if (article) {
        const res = await updateArticleAction(article.id, values)
        if (res.error) setError(res.error)
        else router.push("/dashboard")
      } else {
        const res = await createArticleAction(values)
        if (res.error) setError(res.error)
        else router.push("/dashboard")
      }
    } catch {
      setError("An unexpected error occurred.")
    } finally {
      setIsPending(false)
    }
  }

  const handleDelete = async () => {
    if (!article) return
    if (!confirm("Are you sure you want to delete this story? This action cannot be undone.")) return
    
    setIsPending(true)
    try {
      const res = await deleteArticleAction(article.id)
      if (res.error) setError(res.error)
      else router.push("/dashboard")
    } catch {
      setError("Failed to delete.")
    } finally {
      setIsPending(false)
    }
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className={`mx-auto space-y-8 pb-24 ${viewMode === 'split' && !showSettings ? 'max-w-[1600px] w-full px-4' : 'max-w-7xl'}`}>
      {/* Editor Header / Controls */}
      <div className="flex items-center justify-between sticky top-0 bg-background/95 backdrop-blur z-30 py-4 border-b border-border">
        <div className="flex items-center gap-4">
          <Button type="button" variant="ghost" onClick={() => router.push("/dashboard")} disabled={isPending} className="text-muted-foreground hover:text-foreground">
            ← Back
          </Button>
          <span className="text-sm font-medium text-muted-foreground hidden sm:inline-block">
            {form.watch("status") === "DRAFT" ? "Draft" : "Published"}
          </span>
        </div>
        <div className="flex items-center gap-2 lg:gap-3">
          <div className="flex bg-secondary/50 rounded-sm p-1">
            <Button type="button" variant="ghost" size="sm" onClick={() => setViewMode("edit")} className={`h-8 px-3 rounded-sm ${viewMode === "edit" ? "bg-background shadow-sm" : ""}`} title="Edit">
              <PenLine className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Edit</span>
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setViewMode("preview")} className={`h-8 px-3 rounded-sm ${viewMode === "preview" ? "bg-background shadow-sm" : ""}`} title="Preview">
              <Eye className="h-4 w-4 sm:mr-2" />
              <span className="hidden sm:inline">Preview</span>
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => setViewMode("split")} className={`h-8 px-3 rounded-sm hidden lg:flex ${viewMode === "split" ? "bg-background shadow-sm" : ""}`} title="Split View">
              <SplitSquareHorizontal className="h-4 w-4 mr-2" />
              <span>Split</span>
            </Button>
          </div>
          <Button type="button" variant="outline" size="sm" onClick={() => setShowSettings(!showSettings)} disabled={isPending} className="h-9">
            {showSettings ? "Hide Settings" : "Settings"}
          </Button>
          <Button type="submit" disabled={isPending} className="h-9 bg-primary text-primary-foreground px-5 rounded-full hover:bg-primary/90 text-sm font-medium">
            {isPending ? "Saving..." : "Save Story"}
          </Button>
        </div>
      </div>

      {error && (
        <div className="bg-destructive/10 text-destructive p-4 rounded-sm border border-destructive/20 text-sm font-medium">
          {error}
        </div>
      )}

      <div className="flex flex-col lg:flex-row gap-8 lg:gap-12 relative">
        {/* Main Writing Area (WYSIWYG) */}
        {(viewMode === "edit" || viewMode === "split") && (
          <div className={`flex-1 transition-all duration-300 ${showSettings ? "lg:max-w-2xl" : (viewMode === "split" ? "lg:max-w-[50%]" : "max-w-3xl mx-auto w-full")}`}>
            
            <div className="mb-6 md:mb-8">
              <Controller
                control={form.control}
                name="title"
                render={({ field }) => (
                  <input
                    {...field}
                    placeholder="Story Title"
                    className="w-full bg-transparent text-4xl md:text-5xl lg:text-[3.5rem] font-serif font-medium leading-[1.15] tracking-tight text-foreground border-none outline-none placeholder:text-muted-foreground/40 resize-none focus:ring-0 p-0"
                    disabled={isPending}
                  />
                )}
              />
              {form.formState.errors.title && (
                <p className="text-sm text-destructive mt-2">{form.formState.errors.title.message}</p>
              )}
            </div>

            <div className="mb-10">
              <Controller
                control={form.control}
                name="excerpt"
                render={({ field }) => (
                  <textarea
                    {...field}
                    placeholder="Write a brief excerpt or subtitle..."
                    className="w-full bg-transparent text-xl md:text-2xl text-muted-foreground leading-relaxed font-serif border-none outline-none placeholder:text-muted-foreground/40 resize-none focus:ring-0 p-0 min-h-[80px]"
                    disabled={isPending}
                  />
                )}
              />
              {form.formState.errors.excerpt && (
                <p className="text-sm text-destructive mt-2">{form.formState.errors.excerpt.message}</p>
              )}
            </div>

            {form.watch("coverImageUrl") && (
              <figure className="aspect-[16/9] w-full overflow-hidden bg-muted rounded-md mb-10">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={form.watch("coverImageUrl")} alt="Cover Preview" className="w-full h-full object-cover" />
              </figure>
            )}

            <div className="">
              <Controller
                control={form.control}
                name="content"
                render={({ field }) => (
                  <Tiptap content={field.value || ""} onChange={field.onChange} />
                )}
              />
            </div>
          </div>
        )}

        {/* Live Preview Area */}
        {(viewMode === "preview" || viewMode === "split") && (
          <div className={`flex-1 transition-all duration-300 border-l border-border pl-0 lg:pl-8 ${showSettings ? "hidden" : "block"} ${viewMode === "preview" ? "max-w-3xl mx-auto w-full border-none pl-0" : ""}`}>
            <div className="sticky top-24 pt-2">
              <div className="mb-6 opacity-60 flex items-center gap-2">
                <span className="text-xs uppercase tracking-wider font-semibold">Live Preview</span>
              </div>
              <article className="max-h-[calc(100vh-140px)] overflow-y-auto pr-4 custom-scrollbar">
                <header className="mb-8 md:mb-12">
                  <h1 className="text-4xl md:text-5xl lg:text-[3.5rem] font-serif font-medium leading-[1.15] tracking-tight text-foreground mb-6 md:mb-8 text-balance">
                    {form.watch("title") || "Story Title"}
                  </h1>
                  {form.watch("excerpt") && (
                    <p className="text-xl md:text-2xl text-muted-foreground leading-relaxed font-serif mb-10 text-balance">
                      {form.watch("excerpt")}
                    </p>
                  )}
                  {form.watch("coverImageUrl") && (
                    <figure className="aspect-[16/9] w-full overflow-hidden bg-muted rounded-md mb-10 mt-8">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={form.watch("coverImageUrl")} alt="Cover Preview" className="w-full h-full object-cover" />
                    </figure>
                  )}
                </header>
                
                <div 
                  className="article-prose"
                  dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(form.watch("content") || "<p className='text-muted-foreground italic'>Start writing to see the preview...</p>", { ADD_TAGS: ['iframe'], ADD_ATTR: ['allow', 'allowfullscreen', 'frameborder', 'scrolling', 'data-youtube-video', 'style'] }) }}
                />
              </article>
            </div>
          </div>
        )}

        {/* Settings Sidebar */}
        {showSettings && (
          <aside className="w-full lg:w-80 shrink-0 space-y-8 border-t lg:border-t-0 lg:border-l border-border pt-8 lg:pt-0 lg:pl-8">
            <div className="space-y-6">
              <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Publishing</h3>
              
              <div className="space-y-3">
                <Label htmlFor="status" className="text-sm">Status</Label>
                <select
                  id="status"
                  {...form.register("status")}
                  disabled={isPending}
                  className="w-full h-10 px-3 border border-input rounded-sm bg-background text-sm focus:outline-none focus:ring-1 focus:ring-ring"
                >
                  <option value="DRAFT">Draft</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>
              
              <div className="space-y-3">
                <Label htmlFor="tags" className="text-sm">Tags</Label>
                <Input id="tags" placeholder="e.g. Technology, Design" {...form.register("tags")} disabled={isPending} className="rounded-sm h-10" />
                <p className="text-xs text-muted-foreground">Comma separated values</p>
              </div>
            </div>

            <div className="space-y-6 pt-6 border-t border-border">
              <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Meta & SEO</h3>
              
              <div className="space-y-3">
                <Label htmlFor="seoTitle" className="text-sm">SEO Title</Label>
                <Input id="seoTitle" {...form.register("seoTitle")} disabled={isPending} className="rounded-sm h-10" placeholder="Custom SEO Title" />
              </div>
              
              <div className="space-y-3">
                <Label htmlFor="seoDescription" className="text-sm">SEO Description</Label>
                <textarea
                  id="seoDescription"
                  className="w-full border border-input rounded-sm bg-background px-3 py-2 text-sm min-h-[80px] focus:outline-none focus:ring-1 focus:ring-ring"
                  {...form.register("seoDescription")}
                  disabled={isPending}
                  placeholder="Custom SEO Description"
                />
              </div>
              
              <div className="space-y-3">
                <Label htmlFor="canonicalUrl" className="text-sm">Canonical URL</Label>
                <Input id="canonicalUrl" type="url" {...form.register("canonicalUrl")} disabled={isPending} className="rounded-sm h-10" placeholder="https://" />
              </div>
              
              <div className="space-y-3">
                <Label htmlFor="coverImageUrl" className="text-sm">Cover Image URL</Label>
                <div className="flex gap-2">
                  <Input id="coverImageUrl" type="url" {...form.register("coverImageUrl")} disabled={isPending} className="rounded-sm h-10 flex-1" placeholder="https://" />
                  <input type="file" accept="image/*" className="hidden" ref={fileInputRef} onChange={handleCoverImageUpload} />
                  <Button type="button" variant="outline" size="icon" className="h-10 w-10 shrink-0" onClick={() => fileInputRef.current?.click()} disabled={isUploading || isPending} title="Upload Cover Image">
                    {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />}
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground">Upload an image or paste a URL directly.</p>
              </div>
            </div>

            {article && (
              <div className="pt-8 mt-8 border-t border-border">
                <Button type="button" variant="destructive" onClick={handleDelete} disabled={isPending} className="w-full rounded-sm">
                  Delete Story
                </Button>
                <p className="text-xs text-muted-foreground mt-3 text-center">This action is permanent.</p>
              </div>
            )}
          </aside>
        )}
      </div>
    </form>
  )
}
