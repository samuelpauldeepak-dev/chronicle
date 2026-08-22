import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import { prisma } from "./prisma"
import authConfig from "./auth.config"

export const { handlers, signIn, signOut, auth, unstable_update } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  ...authConfig,
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // Initial sign in
      if (user) {
        token.id = user.id
        token.role = user.role
        token.username = user.username
        token.image = user.image
      }
      
      // Update session when triggered from client
      if (trigger === "update" && session) {
        if (session.user?.username !== undefined) token.username = session.user.username
        if (session.user?.image !== undefined) token.image = session.user.image
        
        // Also support flat structure just in case
        if (session.username !== undefined) token.username = session.username
        if (session.image !== undefined) token.image = session.image
      }
      
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        session.user.role = token.role as "USER" | "ADMIN"
        session.user.username = token.username as string | null
        session.user.image = token.image as string | null
      }
      return session
    }
  }
})
