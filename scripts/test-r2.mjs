import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import dotenv from "dotenv";

// Load environment variables from .env
dotenv.config();

const R2_ACCOUNT_ID = process.env.R2_ACCOUNT_ID;
const R2_ACCESS_KEY_ID = process.env.R2_ACCESS_KEY_ID;
const R2_SECRET_ACCESS_KEY = process.env.R2_SECRET_ACCESS_KEY;
const R2_BUCKET_NAME = process.env.R2_BUCKET_NAME;
const R2_PUBLIC_URL = process.env.R2_PUBLIC_URL;

async function testR2() {
  console.log("Starting R2 connection test...");

  if (!R2_ACCOUNT_ID || !R2_ACCESS_KEY_ID || !R2_SECRET_ACCESS_KEY || !R2_BUCKET_NAME || !R2_PUBLIC_URL) {
    console.error("❌ Missing required R2 environment variables in .env");
    process.exit(1);
  }

  const s3Client = new S3Client({
    region: "auto",
    endpoint: `https://${R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
  });

  const testFileKey = `test/ping-${Date.now()}.txt`;
  const testContent = "Hello from Chronicle! Cloudflare R2 connection is working.";
  const buffer = Buffer.from(testContent, "utf-8");

  try {
    console.log(`\n1. Writing test file to bucket '${R2_BUCKET_NAME}' at key '${testFileKey}'...`);
    const command = new PutObjectCommand({
      Bucket: R2_BUCKET_NAME,
      Key: testFileKey,
      Body: buffer,
      ContentType: "text/plain",
    });

    await s3Client.send(command);
    console.log("✅ Successfully wrote to R2!");

    const baseUrl = R2_PUBLIC_URL.replace(/\/$/, "");
    const publicUrl = `${baseUrl}/${testFileKey}`;
    
    console.log(`\n2. Verifying public read access via: ${publicUrl}`);
    // Wait a couple of seconds for DNS/Cache propagation if needed, though R2 is usually instant
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    const response = await fetch(publicUrl);
    if (!response.ok) {
      throw new Error(`Failed to read from public URL. Status: ${response.status} ${response.statusText}`);
    }
    
    const readContent = await response.text();
    console.log("✅ Successfully read from R2 public URL!");
    console.log(`\n--- CONTENT ---`);
    console.log(readContent);
    console.log(`---------------\n`);

    if (readContent === testContent) {
      console.log("🎉 SUCCESS: Data matched perfectly!");
    } else {
      console.log("⚠️ WARNING: Data read did not match data written.");
    }

  } catch (error) {
    console.error("\n❌ R2 Test Failed:");
    console.error(error);
  }
}

testR2();
