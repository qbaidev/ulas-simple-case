import { LoginForm } from "@/features/auth/login/components/login-form"
import { Scale } from "lucide-react"

export default function LoginPage() {
  return (
    <section className="flex flex-1 flex-col items-center justify-center gap-6">
      <div className="text-center">
        <div className="flex items-center justify-center gap-2 mb-2">
          <Scale className="h-8 w-8 text-primary" />
          <h1 className="text-2xl font-bold">ULAS CMS</h1>
        </div>
        <p className="text-muted-foreground text-sm">Unified Legal Aid Service — Case Management System</p>
        <p className="text-muted-foreground text-xs mt-1">ULAS Office (ULASO) Portal</p>
      </div>
      <LoginForm className="w-full max-w-sm" />
      <div className="text-center text-xs text-muted-foreground">
        <p>Demo accounts: admin@demo.local / DevAccess123!</p>
      </div>
    </section>
  )
}
