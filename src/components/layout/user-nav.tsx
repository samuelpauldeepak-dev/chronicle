"use client"

import * as React from "react"
import * as DropdownMenuPrimitive from "@radix-ui/react-dropdown-menu"
import { signOut } from "next-auth/react"
import Link from "next/link"
import { Avatar } from "@/components/ui/avatar"

export function UserNav({ user }: { user: { name?: string | null; email?: string | null; image?: string | null; username?: string | null } }) {
  return (
    <DropdownMenuPrimitive.Root>
      <DropdownMenuPrimitive.Trigger asChild>
        <button className="flex items-center justify-center outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-full ring-offset-background transition-opacity hover:opacity-80">
          <Avatar src={user.image} alt={user.name} />
        </button>
      </DropdownMenuPrimitive.Trigger>
      
      <DropdownMenuPrimitive.Portal>
        <DropdownMenuPrimitive.Content
          align="end"
          sideOffset={8}
          className="z-50 w-56 rounded-md border border-border bg-popover p-1 text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 font-sans"
        >
          <div className="flex flex-col space-y-1 p-2 border-b border-border mb-1">
            <p className="text-sm font-medium leading-none">{user.name || "User"}</p>
            <p className="text-xs leading-none text-muted-foreground">
              {user.email}
            </p>
          </div>
          
          <div className="py-1">
            <DropdownMenuPrimitive.Item asChild className="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-muted focus:bg-muted focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50">
              <Link href={user.username ? `/${user.username}` : "/settings/profile"}>View Profile</Link>
            </DropdownMenuPrimitive.Item>
            <DropdownMenuPrimitive.Item asChild className="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-muted focus:bg-muted focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50">
              <Link href="/dashboard">Dashboard</Link>
            </DropdownMenuPrimitive.Item>
            <DropdownMenuPrimitive.Item asChild className="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-muted focus:bg-muted focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50">
              <Link href="/dashboard/editor">Write a story</Link>
            </DropdownMenuPrimitive.Item>
            <DropdownMenuPrimitive.Item asChild className="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-muted focus:bg-muted focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50">
              <Link href="/bookmarks">Bookmarks</Link>
            </DropdownMenuPrimitive.Item>
            <DropdownMenuPrimitive.Item asChild className="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-muted focus:bg-muted focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50">
              <Link href="/settings/profile">Settings</Link>
            </DropdownMenuPrimitive.Item>
          </div>
          
          <DropdownMenuPrimitive.Separator className="-mx-1 my-1 h-px bg-border" />
          
          <div className="py-1">
            <DropdownMenuPrimitive.Item 
              onClick={() => signOut({ callbackUrl: '/' })}
              className="relative flex cursor-pointer select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none transition-colors hover:bg-muted focus:bg-muted focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50"
            >
              Sign Out
            </DropdownMenuPrimitive.Item>
          </div>
        </DropdownMenuPrimitive.Content>
      </DropdownMenuPrimitive.Portal>
    </DropdownMenuPrimitive.Root>
  )
}
