import { type DefaultSession } from "next-auth"

export type ExtendedUser = DefaultSession["user"] & {
  role: "USER" | "ADMIN"
  username?: string | null
  image?: string | null
}

declare module "next-auth" {
  interface Session {
    user: ExtendedUser
  }
  interface User {
    role: "USER" | "ADMIN"
    username?: string | null
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string
    role?: "USER" | "ADMIN"
    username?: string | null
  }
}
