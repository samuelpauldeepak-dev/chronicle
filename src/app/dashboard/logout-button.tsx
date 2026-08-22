"use client"

import { logoutAction } from "@/actions/auth"
import { Button } from "@/components/ui/button"
import { useRouter } from "next/navigation"

export function LogoutButton() {
  const router = useRouter()

  return (
    <Button 
      variant="ghost" 
      size="sm" 
      onClick={async () => {
        await logoutAction()
        router.push("/")
        router.refresh()
      }}
    >
      Sign out
    </Button>
  )
}
