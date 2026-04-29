"use client"

import { useForm } from "@tanstack/react-form"
import { Scale, Gavel, BookOpen, Users } from "lucide-react"

import { Button } from "@/core/components/ui/button"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/core/components/ui/field"
import { Input } from "@/core/components/ui/input"
import { cn } from "@/core/lib/utils"
import { PasswordInput } from "@/features/auth/components/password-input"

import { useLoginMutation } from "../api/login.hooks"
import { LoginSchema } from "../api/login.schema"

const DEMO_ACCOUNTS = [
  { email: "admin@demo.local", role: "ULAS Office Admin" },
  { email: "dev@demo.local", role: "Covered Lawyer" },
  { email: "manager@demo.local", role: "Board Member" },
  { email: "viewer@demo.local", role: "Auditor" },
]

export function LoginForm({ className, ...props }: React.ComponentProps<"div">) {
  const { mutateAsync: login, isPending, isError, error } = useLoginMutation()

  const form = useForm({
    defaultValues: { email: "", password: "" },
    validators: { onSubmit: LoginSchema },
    onSubmit: async ({ value }) => { await login(value) },
  })

  const fillDemo = (email: string) => {
    form.setFieldValue("email", email)
    form.setFieldValue("password", "DevAccess123!")
  }

  return (
    <div className={cn("w-full", className)} {...props}>
      <div className="grid min-h-screen md:grid-cols-2">

        {/* Left — branding panel */}
        <div className="hidden md:flex flex-col justify-between bg-primary text-primary-foreground p-10">
          <div className="flex items-center gap-3">
            <Scale className="h-8 w-8" />
            <div>
              <div className="font-bold text-lg">ULAS CMS</div>
              <div className="text-xs opacity-70">Unified Legal Aid Service</div>
            </div>
          </div>

          <div className="space-y-8">
            <div>
              <h2 className="text-3xl font-bold leading-tight">
                Digitizing Legal Aid.<br />Empowering Access to Justice.
              </h2>
              <p className="mt-4 text-sm opacity-80 leading-relaxed">
                The ULAS Case Management System streamlines pro bono compliance tracking,
                beneficiary registration, and case management for covered lawyers under
                A.M. No. 22-11-01-SC.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: Users, label: "Lawyer Registry", desc: "Track compliance & hours" },
                { icon: BookOpen, label: "Case Management", desc: "Legal aid cases & logs" },
                { icon: Gavel, label: "ULAS Fund", desc: "Contributions & disbursements" },
              ].map(({ icon: Icon, label, desc }) => (
                <div key={label} className="rounded-xl bg-white/10 p-3">
                  <Icon className="h-5 w-5 mb-2 opacity-80" />
                  <p className="text-xs font-semibold">{label}</p>
                  <p className="text-xs opacity-60 mt-0.5">{desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="text-xs opacity-50">
            Supreme Court of the Philippines · ULAS Office (ULASO)<br />
            Compliance Period: January 1, 2025 – December 31, 2027
          </div>
        </div>

        {/* Right — login form */}
        <div className="flex flex-col items-center justify-center p-8 bg-background">
          {/* Mobile logo */}
          <div className="flex md:hidden items-center gap-2 mb-8">
            <Scale className="h-7 w-7 text-primary" />
            <div>
              <div className="font-bold">ULAS CMS</div>
              <div className="text-xs text-muted-foreground">ULASO Portal</div>
            </div>
          </div>

          <div className="w-full max-w-sm space-y-6">
            <div>
              <h1 className="text-2xl font-bold">Sign in</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Enter your credentials to access the ULAS portal
              </p>
            </div>

            {isError && (
              <div className="bg-destructive/10 text-destructive rounded-lg p-3 text-sm">
                {error instanceof Error ? error.message : "Invalid email or password"}
              </div>
            )}

            <form
              onSubmit={e => { e.preventDefault(); form.handleSubmit() }}
              className="space-y-4"
            >
              <form.Field name="email">
                {field => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Email address</FieldLabel>
                      <Input
                        id={field.name}
                        name={field.name}
                        type="email"
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        placeholder="you@example.com"
                        autoComplete="email"
                        required
                        disabled={isPending}
                        className="mt-1"
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <form.Field name="password">
                {field => {
                  const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid
                  return (
                    <Field data-invalid={isInvalid}>
                      <FieldLabel htmlFor={field.name}>Password</FieldLabel>
                      <PasswordInput
                        id={field.name}
                        name={field.name}
                        value={field.state.value}
                        onBlur={field.handleBlur}
                        onChange={e => field.handleChange(e.target.value)}
                        required
                        autoComplete="current-password"
                        disabled={isPending}
                        className="mt-1"
                      />
                      {isInvalid && <FieldError errors={field.state.meta.errors} />}
                    </Field>
                  )
                }}
              </form.Field>

              <Button type="submit" disabled={isPending} className="w-full">
                {isPending ? "Signing in..." : "Sign in"}
              </Button>
            </form>

            {/* Demo accounts */}
            <div className="border rounded-xl p-4 space-y-2 bg-muted/30">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">Demo Accounts</p>
              <div className="grid grid-cols-2 gap-1.5">
                {DEMO_ACCOUNTS.map(({ email, role }) => (
                  <button
                    key={email}
                    type="button"
                    onClick={() => fillDemo(email)}
                    className="text-left rounded-md px-2 py-1.5 text-xs hover:bg-accent hover:text-accent-foreground transition-colors border border-transparent hover:border-border"
                  >
                    <p className="font-medium truncate">{role}</p>
                    <p className="text-muted-foreground truncate">{email}</p>
                  </button>
                ))}
              </div>
              <p className="text-xs text-muted-foreground">All use password: <code className="bg-muted rounded px-1">DevAccess123!</code></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
