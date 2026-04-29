import { redirect } from "next/navigation"
import { getSession } from "@/services/better-auth/auth-server"

export default async function HomePage() {
  const session = await getSession()
  if (session) {
    redirect("/dashboard")
  } else {
    redirect("/login")
  }
}
