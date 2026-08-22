"use server"

import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { z } from "zod"
import { revalidatePath } from "next/cache"

const profileSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters").max(50, "Name must be less than 50 characters").optional().or(z.literal("")),
  username: z.string()
    .min(3, "Username must be at least 3 characters")
    .max(30, "Username must be less than 30 characters")
    .regex(/^[a-zA-Z0-9_]+$/, "Username can only contain letters, numbers, and underscores")
    .optional().or(z.literal("")),
  bio: z.string().max(160, "Bio must be less than 160 characters").optional().or(z.literal("")),
  website: z.string().url("Please enter a valid URL").optional().or(z.literal("")),
  image: z.string().url().optional().or(z.literal("")),
})

export async function updateProfileAction(values: z.infer<typeof profileSchema>) {
  const session = await auth()
  if (!session?.user?.id) {
    return { error: "Unauthorized" }
  }

  const validatedFields = profileSchema.safeParse(values)
  if (!validatedFields.success) {
    return { error: "Invalid fields provided" }
  }

  const { name, username, bio, website, image } = validatedFields.data

  try {
    // If updating username, check for uniqueness
    if (username) {
      const existingUser = await prisma.user.findUnique({
        where: { username }
      })

      if (existingUser && existingUser.id !== session.user.id) {
        return { error: "Username is already taken" }
      }
    }

    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: name || null,
        username: username || null,
        bio: bio || null,
        website: website || null,
        image: image || null,
      }
    })

    if (username) {
      revalidatePath(`/${username}`)
    }
    revalidatePath("/settings/profile")
    
    // Update the NextAuth session so it instantly reflects in the UI
    try {
      const { unstable_update } = await import("@/lib/auth")
      await unstable_update({
        user: {
          username: username || session.user.username,
          image: image || session.user.image,
        }
      })
    } catch (e) {
      console.error("Failed to update session:", e)
    }
    
    return { success: true }
  } catch (error) {
    console.error("Error updating profile:", error)
    return { error: "An unexpected error occurred while saving your profile" }
  }
}
