import * as z from "zod"

export const articleSchema = z.object({
  title: z.string().min(1, { message: "Title is required." }).max(150),
  excerpt: z.string().max(300).optional(),
  content: z.string().optional(), // HTML content from TipTap
  coverImageUrl: z.string().url().optional().or(z.literal("")),
  coverImagePublicId: z.string().optional(),
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"]),
  seoTitle: z.string().max(100).optional(),
  seoDescription: z.string().max(200).optional(),
  canonicalUrl: z.string().url().optional().or(z.literal("")),
  tags: z.string().optional() // Comma separated for simplified form handling
})
