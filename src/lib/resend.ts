import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;

if (!apiKey) {
  console.warn("Missing RESEND_API_KEY environment variable. Emails will not be sent.");
}

export const resend = new Resend(apiKey || "dummy");

export const EMAIL_FROM = process.env.EMAIL_FROM || "Chronicle <noreply@chronicle.com>";
