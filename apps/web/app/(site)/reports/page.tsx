"use client"
import { useEffect, useState } from "react"
import { BarChart3, Users, FileText, Banknote, Award, AlertTriangle } from "lucide-react"

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3016/api"

export default function ReportsPage() {
  const [lawyerStats, setLawyerStats] = useState<any>({})
  const [caseStats, setCaseStats] = useState<any>({})
  const [fundBalance, setFundBalance] = useState<any>({})
  const [lawyers, setLawyers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      fetch(`${API}/v1/lawyers/stats`, { credentials: "include" }).then(r => r.json()),
      fetch(`${API}/v1/cases/stats`, { credentials: "include" }).then(r => r.json()),
      fetch(`${API}/v1/contributions/fund-balance`, { credentials: "include" }).then(r => r.json()),
      fetch(`${API}/v1/lawyers`, { credentials: "include" }).then(r => r.json()),
    ]).then(([ls, cs, fb, lw]) => {
      setLawyerStats(ls); setCaseStats(cs); setFundBalance(fb)
      setLawyers(Array.isArray(lw) ? lw : [])
    }).finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="text-muted-foreground text-sm p-8">Loading reports...</div>

  const complianceRate = lawyerStats.total > 0 ? ((lawyerStats.compliant / lawyerStats.total) * 100).toFixed(1) : "0"

  return (
    <div className="space-y-6">
      <div><h1 className="text-2xl font-bold">Reports & Analytics</h1><p className="text-muted-foreground text-sm">Compliance period: January 1, 2025 – December 31, 2027</p></div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground mb-1">Compliance Rate</p><p className="text-3xl font-bold text-green-600">{complianceRate}%</p><p className="text-xs text-muted-foreground mt-1">{lawyerStats.compliant ?? 0} of {lawyerStats.total ?? 0} lawyers</p></div>
        <div className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground mb-1">Deficient Lawyers</p><p className="text-3xl font-bold text-red-600">{lawyerStats.deficient ?? 0}</p><p className="text-xs text-muted-foreground mt-1">Require attention</p></div>
        <div className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground mb-1">Total Cases</p><p className="text-3xl font-bold text-blue-600">{caseStats.total ?? 0}</p><p className="text-xs text-muted-foreground mt-1">{caseStats.active ?? 0} active</p></div>
        <div className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground mb-1">ULAS Fund Total</p><p className="text-3xl font-bold text-yellow-600">₱{parseFloat(fundBalance.totalContributions ?? 0).toLocaleString()}</p><p className="text-xs text-muted-foreground mt-1">Contributions received</p></div>
      </div>

      {/* Case status breakdown */}
      <div className="rounded-xl border bg-card p-5">
        <h2 className="font-semibold mb-4 flex items-center gap-2"><FileText className="h-4 w-4" />Case Status Breakdown</h2>
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
          {[["Open", caseStats.open, "blue"], ["Active", caseStats.active, "green"], ["On Hold", caseStats.on_hold, "yellow"], ["Closed", caseStats.closed, "gray"], ["Terminated", caseStats.terminated, "red"]].map(([label, val, color]) => (
            <div key={label as string} className={`rounded-lg p-3 bg-${color}-50 dark:bg-${color}-950/20`}>
              <p className={`text-2xl font-bold text-${color}-600`}>{val ?? 0}</p>
              <p className="text-xs text-muted-foreground">{label as string}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Lawyer compliance table */}
      <div className="rounded-xl border bg-card overflow-hidden">
        <div className="p-4 border-b"><h2 className="font-semibold flex items-center gap-2"><Users className="h-4 w-4" />Lawyer Compliance Report</h2></div>
        <table className="w-full text-sm">
          <thead className="bg-muted/50"><tr>{["Lawyer","IBP No.","Region","Hours Rendered","Progress","Status"].map(h=><th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">{h}</th>)}</tr></thead>
          <tbody className="divide-y">
            {lawyers.map(l => {
              const hrs = parseFloat(l.hoursRendered ?? 0)
              const pct = Math.min((hrs / 60) * 100, 100)
              return (
                <tr key={l.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{l.fullName}</td>
                  <td className="px-4 py-3 font-mono text-xs">{l.ibpNumber}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{l.region ?? "—"}</td>
                  <td className="px-4 py-3 text-xs">{hrs.toFixed(1)} / 60 hrs</td>
                  <td className="px-4 py-3 w-32">
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-muted rounded-full h-1.5"><div className={`h-1.5 rounded-full ${pct >= 100 ? "bg-green-500" : pct >= 50 ? "bg-yellow-500" : "bg-red-500"}`} style={{width:`${pct}%`}} /></div>
                      <span className="text-xs text-muted-foreground w-8">{pct.toFixed(0)}%</span>
                    </div>
                  </td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${l.complianceStatus==="compliant"?"text-green-600 bg-green-50":l.complianceStatus==="deficient"?"text-red-600 bg-red-50":l.exclusionStatus?"text-gray-600 bg-gray-100":"text-yellow-600 bg-yellow-50"}`}>{l.complianceStatus?.replace("_"," ")}</span></td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
