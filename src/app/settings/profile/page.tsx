import { auth } from "@/lib/auth"
import { prisma } from "@/lib/prisma"
import { ProfileForm } from "./profile-form"
import Link from "next/link"

export default async function ProfileSettingsPage() {
  const session = await auth()
  
  const user = await prisma.user.findUnique({
    where: { id: session?.user?.id }
  })

  return (
    <div className="max-w-2xl">
      <div className="mb-8 border-b border-border pb-6 flex items-start justify-between">
        <div>
          <h2 className="text-2xl font-serif font-medium tracking-tight">Public Profile</h2>
          <p className="text-muted-foreground mt-1 text-sm">This information will be displayed publicly so be careful what you share.</p>
        </div>
        {user?.username && (
          <Link 
            href={`/${user.username}`} 
            className="text-sm font-medium px-4 py-2 bg-secondary text-secondary-foreground rounded-md hover:bg-secondary/80 transition-colors"
          >
            View Public Profile
          </Link>
        )}
      </div>
      
      <ProfileForm user={user} />
    </div>
  )
}
