import { AuthPage } from "@/components/auth/auth-page.jsx";
import { getCurrentUser } from "@/lib/auth.js";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export default async function Page() {
  const user = await getCurrentUser();

  if (user) {
    redirect("/dashboard");
  }

  return <AuthPage />;
}
