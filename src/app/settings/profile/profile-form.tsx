"use client"

import { useState, useRef } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { toast } from "sonner"
import { updateProfileAction } from "@/actions/user"
import { uploadImageAction } from "@/actions/image"
import { Avatar } from "@/components/ui/avatar"
import { Loader2 } from "lucide-react"
import { useRouter } from "next/navigation"

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50).optional().or(z.literal("")),
  username: z.string()
    .min(3, "Username must be at least 3 characters")
    .max(30)
    .regex(/^[a-zA-Z0-9_]+$/, "Only letters, numbers, and underscores allowed")
    .optional().or(z.literal("")),
  bio: z.string().max(160, "Bio must be less than 160 characters").optional().or(z.literal("")),
  website: z.string().url("Please enter a valid URL (e.g. https://example.com)").optional().or(z.literal("")),
})

type ProfileValues = z.infer<typeof profileSchema>

export function ProfileForm({ user }: { user: { name: string | null; username: string | null; bio: string | null; website: string | null; image: string | null } | null }) {
  const [isPending, setIsPending] = useState(false)
  const [isUploading, setIsUploading] = useState(false)
  const [avatarUrl, setAvatarUrl] = useState<string | null>(user?.image || null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const form = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      name: user?.name || "",
      username: user?.username || "",
      bio: user?.bio || "",
      website: user?.website || "",
    },
  })

  async function onSubmit(data: ProfileValues) {
    setIsPending(true)
    const res = await updateProfileAction({
      ...data,
      image: avatarUrl || undefined,
    })
    setIsPending(false)

    if (res?.error) {
      toast.error(res.error)
    } else {
      toast.success("Profile updated successfully")
    }
  }

  const router = useRouter()

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    setIsUploading(true)
    const formData = new FormData()
    formData.append("file", file)

    const res = await uploadImageAction(formData)
    
    if (res?.url) {
      setAvatarUrl(res.url)
      
      // Auto-save the avatar so it is instantly dynamic
      const currentValues = form.getValues()
      await updateProfileAction({
        ...currentValues,
        image: res.url,
      })
      
      toast.success("Avatar updated successfully!")
      router.refresh() // Silently reload server components to update the global navbar
    } else {
      toast.error(res?.error || "Failed to upload image")
    }
    
    setIsUploading(false)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
      
      {/* Avatar Section */}
      <div className="flex items-center gap-6">
        <Avatar src={avatarUrl} alt={user?.name || "Avatar"} size="xl" />
        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
            className="px-4 py-2 bg-secondary text-secondary-foreground text-sm font-medium rounded-md hover:bg-secondary/80 transition-colors inline-flex items-center"
          >
            {isUploading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
            Change avatar
          </button>
          <p className="text-xs text-muted-foreground">JPG, GIF or PNG. Max size of 4MB.</p>
          <input 
            type="file" 
            accept="image/*" 
            className="hidden" 
            ref={fileInputRef}
            onChange={handleImageUpload}
          />
        </div>
      </div>

      <div className="space-y-6 pt-4 border-t border-border">
        {/* Name */}
        <div className="space-y-2">
          <label htmlFor="name" className="text-sm font-medium">Display Name</label>
          <input
            {...form.register("name")}
            id="name"
            className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            placeholder="John Doe"
          />
          {form.formState.errors.name && (
            <p className="text-[0.8rem] font-medium text-destructive">{form.formState.errors.name.message}</p>
          )}
        </div>

        {/* Username */}
        <div className="space-y-2">
          <label htmlFor="username" className="text-sm font-medium">Username</label>
          <div className="relative">
            <span className="absolute left-3 top-2.5 text-muted-foreground text-sm">@</span>
            <input
              {...form.register("username")}
              id="username"
              className="flex h-10 w-full rounded-md border border-input bg-transparent pl-8 pr-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="johndoe"
            />
          </div>
          {form.formState.errors.username && (
            <p className="text-[0.8rem] font-medium text-destructive">{form.formState.errors.username.message}</p>
          )}
          <p className="text-[0.8rem] text-muted-foreground">This is your public URL namespace.</p>
        </div>

        {/* Bio */}
        <div className="space-y-2">
          <label htmlFor="bio" className="text-sm font-medium">Bio</label>
          <textarea
            {...form.register("bio")}
            id="bio"
            className="flex min-h-[80px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 resize-none font-serif"
            placeholder="Tell us a little bit about yourself..."
          />
          <div className="flex justify-between items-center text-[0.8rem]">
            {form.formState.errors.bio ? (
              <p className="font-medium text-destructive">{form.formState.errors.bio.message}</p>
            ) : <span />}
            <span className="text-muted-foreground">{form.watch("bio")?.length || 0} / 160</span>
          </div>
        </div>

        {/* Website */}
        <div className="space-y-2">
          <label htmlFor="website" className="text-sm font-medium">Website</label>
          <input
            {...form.register("website")}
            id="website"
            className="flex h-10 w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            placeholder="https://example.com"
          />
          {form.formState.errors.website && (
            <p className="text-[0.8rem] font-medium text-destructive">{form.formState.errors.website.message}</p>
          )}
        </div>
      </div>

      <div className="pt-6">
        <button
          type="submit"
          disabled={isPending}
          className="inline-flex items-center justify-center rounded-full bg-primary px-8 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 transition-colors"
        >
          {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
          Save profile changes
        </button>
      </div>
    </form>
  )
}
