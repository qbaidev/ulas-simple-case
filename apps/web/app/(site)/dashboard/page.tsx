"use client"
import { useEffect, useState } from "react"
import { Users, FileText, Clock, Banknote, CheckCircle, AlertTriangle, TrendingUp, Award } from "lucide-react"

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3016/api"

export default function DashboardPage() {
  const [stats, setStats] = useState<any>({})
  const [caseStats, setCaseStats] = useState<any>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch(`${API}/v1/lawyers/stats`, { credentials: "include" }).then(r => r.json()),
      fetch(`${API}/v1/cases/stats`, { credentials: "include" }).then(r => r.json()),
    ]).then(([ls, cs]) => { setStats(ls); setCaseStats(cs) }).finally(() => setLoading(false))
  }, [])

  const cards = [
    { label: "Total Lawyers", value: stats.total ?? 0, icon: Users, color: "text-blue-600", bg: "bg-blue-50 dark:bg-blue-950" },
    { label: "Compliant", value: stats.compliant ?? 0, icon: CheckCircle, color: "text-green-600", bg: "bg-green-50 dark:bg-green-950" },
    { label: "In Progress", value: stats.inProgress ?? 0, icon: TrendingUp, color: "text-yellow-600", bg: "bg-yellow-50 dark:bg-yellow-950" },
    { label: "Deficient", value: stats.deficient ?? 0, icon: AlertTriangle, color: "text-red-600", bg: "bg-red-50 dark:bg-red-950" },
    { label: "Total Cases", value: caseStats.total ?? 0, icon: FileText, color: "text-purple-600", bg: "bg-purple-50 dark:bg-purple-950" },
    { label: "Active Cases", value: caseStats.active ?? 0, icon: Clock, color: "text-indigo-600", bg: "bg-indigo-50 dark:bg-indigo-950" },
    { label: "Closed Cases", value: caseStats.closed ?? 0, icon: Award, color: "text-teal-600", bg: "bg-teal-50 dark:bg-teal-950" },
    { label: "Excluded Lawyers", value: stats.excluded ?? 0, icon: Banknote, color: "text-gray-600", bg: "bg-gray-50 dark:bg-gray-950" },
  ]

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Dashboard</h1>
        <p className="text-muted-foreground text-sm">ULAS Office Overview — Compliance Period: Jan 1, 2025 – Dec 31, 2027</p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {cards.map(c => (
          <div key={c.label} className={`rounded-xl border p-4 ${c.bg}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-medium text-muted-foreground">{c.label}</span>
              <c.icon className={`h-4 w-4 ${c.color}`} />
            </div>
            <div className={`text-3xl font-bold ${c.color}`}>{loading ? "—" : c.value}</div>
          </div>
        ))}
      </div>
      <div className="rounded-xl border p-5 bg-card">
        <h2 className="font-semibold mb-1">Compliance Period</h2>
        <p className="text-sm text-muted-foreground">January 1, 2025 – December 31, 2027 (36 months)</p>
        <div className="mt-3 flex gap-4 text-sm">
          <span className="text-green-600 font-medium">Required: 60 hours pro bono service</span>
          <span className="text-yellow-600 font-medium">Minimum personal: 25% (15 hrs)</span>
          <span className="text-red-600 font-medium">Grace period: 60 days after notice</span>
        </div>
      </div>
    </div>
  )
}
