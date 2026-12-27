import { configured } from "../shared/integrations/http";
import { sendEmail } from "../shared/integrations/email";
import { AppError } from "../shared/http";

export async function sendLoginCode(email: string, code: string) {
  if (!configured("BREVO_API_KEY", "EMAIL_FROM")) {
    // local testing only: without Brevo keys the code is printed in the terminal
    if (process.env.NODE_ENV === "development") return console.log(`Login code for ${email}: ${code}`);
    throw new AppError("Email is not set up", 500);
  }
  await sendEmail(email, "Your ClownMart login code", `Your login code is ${code}. It works for 10 minutes. Do not share it.`);
}
