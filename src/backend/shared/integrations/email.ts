import { call, configured, env } from "./http";

export async function sendEmail(to: string, subject: string, textContent: string) {
  await call("Brevo", "https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": env("BREVO_API_KEY"), "content-type": "application/json" },
    body: JSON.stringify({ sender: { email: env("EMAIL_FROM"), name: process.env.EMAIL_FROM_NAME || "ClownMart" }, to: [{ email: to }], subject, textContent }),
  });
}

/** An order must never fail because an email failed. */
export async function notify(to: string | null | undefined, subject: string, text: string) {
  if (!to || !configured("BREVO_API_KEY", "EMAIL_FROM")) return;
  await sendEmail(to, subject, text).catch((e) => console.error("Email failed", e));
}
