"use client"
import { useEffect, useState } from "react"
import { Plus, Trash2, CheckCircle, XCircle } from "lucide-react"

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3016/api"
const STATUS_COLORS: Record<string,string> = { pending:"text-yellow-600 bg-yellow-50", approved:"text-green-600 bg-green-50", rejected:"text-red-600 bg-red-50" }

export default function ServiceLogsPage() {
  const [data, setData] = useState<any[]>([])
  const [cases, setCases] = useState<any[]>([])
  const [lawyers, setLawyers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<any>(null)
  const [form, setForm] = useState({ activityDescription: "", serviceDate: "", hoursRendered: "", caseId: "", lawyerId: "" })

  const load = async () => {
    const [logs, cs, ls] = await Promise.all([
      fetch(`${API}/v1/service-logs`, { credentials: "include" }).then(r => r.json()),
      fetch(`${API}/v1/cases`, { credentials: "include" }).then(r => r.json()),
      fetch(`${API}/v1/lawyers`, { credentials: "include" }).then(r => r.json()),
    ])
    setData(Array.isArray(logs) ? logs : []); setCases(Array.isArray(cs) ? cs : []); setLawyers(Array.isArray(ls) ? ls : [])
    setLoading(false)
  }
  useEffect(() => { void load() }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    await fetch(`${API}/v1/service-logs`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
    setShowForm(false); void load()
  }
  const approve = async (id: string) => { await fetch(`${API}/v1/service-logs/${id}/approve`, { method: "PUT", credentials: "include", headers: {"Content-Type":"application/json"}, body: JSON.stringify({reviewedBy:"admin"}) }); void load() }
  const reject = async (id: string) => { await fetch(`${API}/v1/service-logs/${id}/reject`, { method: "PUT", credentials: "include", headers: {"Content-Type":"application/json"}, body: JSON.stringify({remarks:"Rejected by admin", reviewedBy:"admin"}) }); void load() }
  const remove = async (id: string) => { await fetch(`${API}/v1/service-logs/${id}`, { method: "DELETE", credentials: "include" }); setDeleteTarget(null); void load() }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Service Logs</h1><p className="text-muted-foreground text-sm">Pro bono hours submission and validation</p></div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 bg-primary text-primary-foreground rounded-lg px-3 py-2 text-sm font-medium hover:opacity-90"><Plus className="h-4 w-4" />Log Hours</button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border rounded-xl p-6 w-full max-w-md shadow-xl">
            <h2 className="font-semibold text-lg mb-4">Log Service Hours</h2>
            <form onSubmit={submit} className="space-y-3">
              <div><label className="text-xs font-medium text-muted-foreground">Case *</label><select required value={form.caseId} onChange={e => setForm(p=>({...p,caseId:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background"><option value="">Select case...</option>{cases.map((c:any)=><option key={c.id} value={c.id}>{c.caseNumber} — {c.title}</option>)}</select></div>
              <div><label className="text-xs font-medium text-muted-foreground">Lawyer *</label><select required value={form.lawyerId} onChange={e => setForm(p=>({...p,lawyerId:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background"><option value="">Select lawyer...</option>{lawyers.map((l:any)=><option key={l.id} value={l.id}>{l.fullName}</option>)}</select></div>
              <div><label className="text-xs font-medium text-muted-foreground">Activity Description *</label><textarea required value={form.activityDescription} onChange={e => setForm(p=>({...p,activityDescription:e.target.value}))} rows={2} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-muted-foreground">Date *</label><input required type="date" value={form.serviceDate} onChange={e => setForm(p=>({...p,serviceDate:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background" /></div>
                <div><label className="text-xs font-medium text-muted-foreground">Hours *</label><input required type="number" step="0.5" min="0.5" value={form.hoursRendered} onChange={e => setForm(p=>({...p,hoursRendered:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background" /></div>
              </div>
              <div className="flex gap-2 pt-2"><button type="submit" className="flex-1 bg-primary text-primary-foreground rounded-md py-1.5 text-sm font-medium">Submit</button><button type="button" onClick={() => setShowForm(false)} className="flex-1 border rounded-md py-1.5 text-sm">Cancel</button></div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="font-semibold mb-2">Confirm Delete</h2>
            <p className="text-sm text-muted-foreground mb-4">Delete this service log entry? This cannot be undone.</p>
            <div className="flex gap-2"><button onClick={() => remove(deleteTarget.id)} className="flex-1 bg-destructive text-destructive-foreground rounded-md py-1.5 text-sm font-medium">Delete</button><button onClick={() => setDeleteTarget(null)} className="flex-1 border rounded-md py-1.5 text-sm">Cancel</button></div>
          </div>
        </div>
      )}

      <div className="rounded-xl border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50"><tr>{["Activity","Date","Hours","Status","Actions"].map(h=><th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">{h}</th>)}</tr></thead>
          <tbody className="divide-y">
            {loading ? <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr>
              : data.length === 0 ? <tr><td colSpan={5} className="px-4 py-8 text-center text-muted-foreground">No logs found</td></tr>
              : data.map(l => (
                <tr key={l.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 max-w-xs"><p className="truncate">{l.activityDescription}</p></td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{l.serviceDate ? new Date(l.serviceDate).toLocaleDateString() : "—"}</td>
                  <td className="px-4 py-3 font-medium">{parseFloat(l.hoursRendered??0).toFixed(1)} hrs</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[l.submissionStatus]??""}`}>{l.submissionStatus?.replace(/_/g," ")}</span></td>
                  <td className="px-4 py-3 flex items-center gap-2">
                    {l.submissionStatus === "pending" && <>
                      <button onClick={() => approve(l.id)} title="Approve" className="text-green-600 hover:opacity-70"><CheckCircle className="h-4 w-4" /></button>
                      <button onClick={() => reject(l.id)} title="Reject" className="text-red-600 hover:opacity-70"><XCircle className="h-4 w-4" /></button>
                    </>}
                    <button onClick={() => setDeleteTarget(l)} className="text-destructive hover:opacity-70"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
