export const config = {
  runtime: "nodejs",
};
import { Resend } from "resend";
// Use explicit .js extension for ESM runtime after TS transpilation
import { contactSchema } from "./contactSchema.js";
import { notificationEmail, thankYouEmail } from "./_emails.js";

const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000; // 1 hour
const MAX_REQUESTS_PER_WINDOW = 2;
const ipRequests = new Map<string, { count: number; timestamp: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const requestData = ipRequests.get(ip);

  if (!requestData) {
    ipRequests.set(ip, { count: 1, timestamp: now });
    return true;
  }

  // Check if window has expired
  if (now - requestData.timestamp > RATE_LIMIT_WINDOW_MS) {
    ipRequests.set(ip, { count: 1, timestamp: now });
    return true;
  }

  if (requestData.count >= MAX_REQUESTS_PER_WINDOW) {
    return false;
  }

  requestData.count += 1;
  return true;
}

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method Not Allowed" });
  }

  // Extract IP for rate limiting
  const forwardedFor = req.headers["x-forwarded-for"];
  const ip = typeof forwardedFor === "string" 
    ? forwardedFor.split(",")[0] 
    : (req.socket?.remoteAddress || "unknown");

  if (ip !== "unknown" && !checkRateLimit(ip)) {
    return res.status(429).json({ error: "Too many requests. Please try again later." });
  }

  const parsed = contactSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ errors: parsed.error.flatten() });
  }

  const { name, email, title, message } = parsed.data;

  if (!process.env.RESEND_API_KEY) {
    return res.status(500).json({ error: "Missing RESEND_API_KEY" });
  }
  const resend = new Resend(process.env.RESEND_API_KEY);

  const FROM_EMAIL =
    process.env.CONTACT_FROM_EMAIL || "contact@yourdomain.tech";
  const FROM_NAME =
    process.env.CONTACT_FROM_NAME || process.env.SITE_NAME || "Portfolio";
  const TO_EMAIL = process.env.CONTACT_TO_EMAIL || "you@yourdomain.tech";

  try {
    // Notify me
    const note = notificationEmail({ name, email, title, message });
    await resend.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to: [TO_EMAIL],
      replyTo: email,
      subject: note.subject,
      html: note.html,
      text: note.text,
    });

    // Thank the sender; their replies come straight to me
    const thanks = thankYouEmail({ name, title, message });
    await resend.emails.send({
      from: `${FROM_NAME} <${FROM_EMAIL}>`,
      to: [email],
      replyTo: TO_EMAIL,
      subject: thanks.subject,
      html: thanks.html,
      text: thanks.text,
    });

    return res.status(200).json({ success: true });
  } catch (err) {
    console.error("Resend error:", err);
    return res.status(500).json({ error: "Email failed to send" });
  }
}
