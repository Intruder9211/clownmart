import "@/frontend/client/dashboard/account.scss";
import Login from "@/frontend/client/dashboard/Login";

export const dynamic = "force-dynamic";

export default function Page() {
  return <Login google={!!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)} />;
}
export const metadata = { title: "Login" };
