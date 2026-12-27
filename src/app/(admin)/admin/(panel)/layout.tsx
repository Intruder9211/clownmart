import { Shell } from "@/frontend/admin/Shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <Shell>{children}</Shell>;
}
