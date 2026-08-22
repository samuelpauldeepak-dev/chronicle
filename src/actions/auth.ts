"use server"

import { signIn, signOut } from "@/lib/auth"
import { AuthError } from "next-auth"
import { loginSchema, registerSchema } from "@/lib/validations/auth"
import { prisma } from "@/lib/prisma"
import bcryptjs from "bcryptjs"
import { z } from "zod"

export async function loginAction(values: z.infer<typeof loginSchema>) {
  const validatedFields = loginSchema.safeParse(values)
  if (!validatedFields.success) {
    return { error: "Invalid fields!" }
  }

  const { email, password } = validatedFields.data

  try {
    await signIn("credentials", {
      email,
      password,
      redirect: false,
    })
    return { success: "Logged in successfully!" }
  } catch (error) {
    if (error instanceof AuthError) {
      switch (error.type) {
        case "CredentialsSignin":
          return { error: "Invalid credentials." }
        default:
          if (error.message.includes("unverified")) {
            return { error: "unverified", email }
          }
          return { error: "Something went wrong." }
      }
    }
    throw error 
  }
}

export async function registerAction(values: z.infer<typeof registerSchema>) {
  const validatedFields = registerSchema.safeParse(values)
  
  if (!validatedFields.success) {
    return { error: "Invalid fields!" }
  }

  const { email, password, name } = validatedFields.data
  
  try {
    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      if (!existingUser.emailVerified) {
        // User exists but is unverified. Return success so they are redirected to /verify
        return { success: "Account pending verification.", email: existingUser.email }
      }
      return { error: "Email already in use." }
    }

    const passwordHash = await bcryptjs.hash(password, 10)

    await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
      }
    })

    return { success: "Account created! You can now log in." }
  } catch (error) {
    console.error(error)
    return { error: "An unexpected error occurred." }
  }
}

export async function logoutAction() {
  await signOut({ redirect: false })
}
