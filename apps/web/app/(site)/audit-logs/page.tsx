"use client"
import { useEffect, useState } from "react"
import { ClipboardList } from "lucide-react"

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3016/api"

export default function AuditLogsPage() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${API}/v1/audit-logs`, { credentials: "include" })
      .then(r => r.json()).then(d => setData(Array.isArray(d) ? d : []))
      .finally(() => setLoading(false))
  }, [])

  return (
    <div className="space-y-4">
      <div><h1 className="text-2xl font-bold">Audit Logs</h1><p className="text-muted-foreground text-sm">System activity trail — all actions recorded</p></div>
      <div className="rounded-xl border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50"><tr>{["Timestamp","User","Action","Entity","Details"].map(h=><th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">{h}</th>)}</tr></thead>
          <tbody className="divide-y">
            {loading ? <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr>
              : data.length === 0 ? (
                <tr><td colSpan={5} className="px-4 py-8">
                  <div className="text-center"><ClipboardList className="h-8 w-8 text-muted-foreground mx-auto mb-2" /><p className="text-muted-foreground">No audit logs recorded yet</p><p className="text-xs text-muted-foreground mt-1">System actions will appear here as they occur</p></div>
                </td></tr>
              )
              : data.map(l => (
                <tr key={l.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 text-xs text-muted-foreground">{l.createdAt ? new Date(l.createdAt).toLocaleString() : "—"}</td>
                  <td className="px-4 py-3 text-xs">{l.userEmail ?? l.userId ?? "system"}</td>
                  <td className="px-4 py-3 font-medium text-xs">{l.action}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{l.entityType}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground max-w-xs truncate">{l.details ?? "—"}</td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
