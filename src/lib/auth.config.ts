import type { NextAuthConfig } from "next-auth"
import Credentials from "next-auth/providers/credentials"
import bcryptjs from "bcryptjs"
import { prisma } from "./prisma"

export default {
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null

        // In edge runtime, Prisma might struggle, but Credentials usually runs on Node if not in middleware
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
          // Cast the user to match the NextAuth user type strictly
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
  pages: {
    signIn: '/login',
  }
} satisfies NextAuthConfig
