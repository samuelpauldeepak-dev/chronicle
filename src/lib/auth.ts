import NextAuth from "next-auth"
import { PrismaAdapter } from "@auth/prisma-adapter"
import Credentials from "next-auth/providers/credentials"
import bcryptjs from "bcryptjs"
import { prisma } from "./prisma"
import authConfig from "./auth.config"

export const { handlers, signIn, signOut, auth, unstable_update } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  ...authConfig,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string }
        })

        if (!user || !user.passwordHash) return null
        
        if (!user.emailVerified) {
          throw new Error("unverified")
        }

        const passwordsMatch = await bcryptjs.compare(
          credentials.password as string,
          user.passwordHash
        )

        if (passwordsMatch) {
          return {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role as "USER" | "ADMIN",
            username: user.username,
            image: user.image,
          }
        }

        return null
      }
    })
  ],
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
