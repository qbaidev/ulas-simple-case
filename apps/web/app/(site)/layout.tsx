"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import { Scale, Users, BookOpen, FileText, Clock, Banknote, Award, AlertTriangle, BarChart3, ClipboardList, LogOut, Menu, X } from "lucide-react"
import { authClient } from "@/services/better-auth/auth-client"

const navItems = [
  { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
  { href: "/lawyers", label: "Lawyer Registry", icon: Users },
  { href: "/beneficiaries", label: "Beneficiaries", icon: BookOpen },
  { href: "/cases", label: "Cases", icon: FileText },
  { href: "/service-logs", label: "Service Logs", icon: Clock },
  { href: "/contributions", label: "Contributions", icon: Banknote },
  { href: "/disbursements", label: "Disbursements", icon: ClipboardList },
  { href: "/certificates", label: "Certificates", icon: Award },
  { href: "/notices", label: "Notices", icon: AlertTriangle },
  { href: "/reports", label: "Reports", icon: BarChart3 },
  { href: "/audit-logs", label: "Audit Logs", icon: ClipboardList },
]

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const router = useRouter()
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [mounted, setMounted] = useState(false)

  useEffect(() => { setMounted(true) }, [])

  const handleLogout = async () => {
    await authClient.signOut()
    router.push("/login")
  }

  return (
    <div className="min-h-screen bg-background flex">
      {/* Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-50 w-64 bg-card border-r transform transition-transform md:relative md:translate-x-0 md:flex md:flex-col ${sidebarOpen ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="p-4 border-b flex items-center gap-2">
          <Scale className="h-6 w-6 text-primary" />
          <div>
            <div className="font-bold text-sm">ULAS CMS</div>
            <div className="text-xs text-muted-foreground">ULASO Portal</div>
          </div>
          <button className="ml-auto md:hidden" onClick={() => setSidebarOpen(false)}><X className="h-4 w-4" /></button>
        </div>
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || pathname.startsWith(href + "/")
            return (
              <Link key={href} href={href} onClick={() => setSidebarOpen(false)}
                className={`flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors ${active ? "bg-primary text-primary-foreground" : "hover:bg-accent hover:text-accent-foreground"}`}>
                <Icon className="h-4 w-4 shrink-0" />
                {label}
              </Link>
            )
          })}
        </nav>
        <div className="p-3 border-t">
          <button onClick={handleLogout} className="flex items-center gap-2 w-full rounded-md px-3 py-2 text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors">
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Overlay */}
      {sidebarOpen && <div className="fixed inset-0 z-40 bg-black/50 md:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="border-b bg-card px-4 py-3 flex items-center gap-3 md:hidden">
          <button onClick={() => setSidebarOpen(true)}><Menu className="h-5 w-5" /></button>
          <Scale className="h-5 w-5 text-primary" />
          <span className="font-semibold text-sm">ULAS CMS</span>
        </header>
        <main className="flex-1 p-6 overflow-auto">{children}</main>
      </div>
    </div>
  )
}
