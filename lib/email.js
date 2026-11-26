import "server-only";
import nodemailer from "nodemailer";

export function emailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);
}

export async function sendEmail({ to, subject, text, html }) {
  if (!emailConfigured()) {
    // Never log secrets in production; in development print the message so flows are testable.
    if (process.env.NODE_ENV !== "production") {
      console.log(`\n[email:dev] To: ${to}\nSubject: ${subject}\n${text}\n`);
    } else {
      console.warn("[email] SMTP is not configured; email to", to, "was not sent.");
    }
    return { sent: false };
  }
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
  });
  await transport.sendMail({ from: process.env.EMAIL_FROM || process.env.SMTP_USER, to, subject, text, html });
  return { sent: true };
}
