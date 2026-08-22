"use server"

import { auth } from "@/lib/auth"
import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3"

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL

const s3Client = new S3Client({
  region: "auto",
  endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
  credentials: {
    accessKeyId: R2_ACCESS_KEY_ID || "",
    secretAccessKey: R2_SECRET_ACCESS_KEY || "",
  },
})

export async function uploadImageAction(formData: FormData) {
  const session = await auth()
  if (!session?.user?.id) return { error: "Unauthorized" }

  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME || !R2_PUBLIC_URL) {
    console.error("Missing R2 environment variables")
    return { error: "Storage configuration error" }
  }

  const file = formData.get("file") as File
  if (!file) return { error: "No file provided" }

  // Restrict file type
  if (!file.type.startsWith("image/")) {
    return { error: "File must be an image" }
  }

  // Restrict file size (e.g., 5MB)
  if (file.size > 5 * 1024 * 1024) {
    return { error: "File must be less than 5MB" }
  }

  const arrayBuffer = await file.arrayBuffer()
  const buffer = Buffer.from(arrayBuffer)
  
  // Create a unique file name
  const extension = file.type.split('/')[1] || "png"
  const fileName = `${globalThis.crypto.randomUUID()}.${extension}`
  const folder = "publishing_platform"
  const fileKey = `${folder}/${fileName}`

  try {
    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: fileKey,
      Body: buffer,
      ContentType: file.type,
    })

    await s3Client.send(command)

    // Construct the public URL
    // Ensure R2_PUBLIC_URL doesn't end with a slash for clean concatenation
    const baseUrl = R2_PUBLIC_URL.replace(/\/$/, "")
    const url = `${baseUrl}/${fileKey}`

    return { 
      success: true, 
      url,
      publicId: fileKey 
    }
  } catch (error) {
    console.error("R2 upload error:", error)
    return { error: "Failed to upload image" }
  }
}
