"use client"
import { useEffect, useState } from "react"
import { Plus, Trash2, CheckCircle, AlertTriangle } from "lucide-react"

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3016/api"

export default function NoticesPage() {
  const [data, setData] = useState<any[]>([])
  const [lawyers, setLawyers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<any>(null)
  const [form, setForm] = useState({ lawyerId: "", hoursRendered: "", hoursRequired: "60" })

  const load = async () => {
    const [notices, ls] = await Promise.all([
      fetch(`${API}/v1/notices`, { credentials: "include" }).then(r => r.json()),
      fetch(`${API}/v1/lawyers`, { credentials: "include" }).then(r => r.json()),
    ])
    setData(Array.isArray(notices) ? notices : []); setLawyers(Array.isArray(ls) ? ls : [])
    setLoading(false)
  }
  useEffect(() => { void load() }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    await fetch(`${API}/v1/notices`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
    setShowForm(false); void load()
  }
  const resolve = async (id: string) => { await fetch(`${API}/v1/notices/${id}/resolve`, { method: "PUT", credentials: "include" }); void load() }
  const remove = async (id: string) => { await fetch(`${API}/v1/notices/${id}`, { method: "DELETE", credentials: "include" }); setDeleteTarget(null); void load() }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Notices of Deficiency</h1><p className="text-muted-foreground text-sm">Issued to lawyers who did not meet pro bono requirements</p></div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 bg-destructive text-destructive-foreground rounded-lg px-3 py-2 text-sm font-medium hover:opacity-90"><Plus className="h-4 w-4" />Issue Notice</button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border rounded-xl p-6 w-full max-w-md shadow-xl">
            <h2 className="font-semibold text-lg mb-4">Issue Notice of Deficiency</h2>
            <form onSubmit={submit} className="space-y-3">
              <div><label className="text-xs font-medium text-muted-foreground">Deficient Lawyer *</label><select required value={form.lawyerId} onChange={e => setForm(p=>({...p,lawyerId:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background"><option value="">Select lawyer...</option>{lawyers.filter((l:any)=>l.complianceStatus==="deficient").map((l:any)=><option key={l.id} value={l.id}>{l.fullName} ({parseFloat(l.hoursRendered??0).toFixed(1)} hrs)</option>)}</select></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-muted-foreground">Hours Rendered</label><input required type="number" step="0.5" value={form.hoursRendered} onChange={e => setForm(p=>({...p,hoursRendered:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background" /></div>
                <div><label className="text-xs font-medium text-muted-foreground">Hours Required</label><input value={form.hoursRequired} readOnly className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-muted" /></div>
              </div>
              <p className="text-xs text-muted-foreground">Grace period of 60 days will be automatically set.</p>
              <div className="flex gap-2 pt-2"><button type="submit" className="flex-1 bg-destructive text-destructive-foreground rounded-md py-1.5 text-sm font-medium">Issue Notice</button><button type="button" onClick={() => setShowForm(false)} className="flex-1 border rounded-md py-1.5 text-sm">Cancel</button></div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="font-semibold mb-2">Confirm Delete</h2>
            <p className="text-sm text-muted-foreground mb-4">Delete this notice of deficiency? This cannot be undone.</p>
            <div className="flex gap-2"><button onClick={() => remove(deleteTarget.id)} className="flex-1 bg-destructive text-destructive-foreground rounded-md py-1.5 text-sm font-medium">Delete</button><button onClick={() => setDeleteTarget(null)} className="flex-1 border rounded-md py-1.5 text-sm">Cancel</button></div>
          </div>
        </div>
      )}

      <div className="space-y-3">
        {loading ? <p className="text-muted-foreground text-sm">Loading...</p>
          : data.length === 0 ? <div className="rounded-xl border bg-card p-8 text-center"><CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" /><p className="font-medium">No deficiency notices issued</p><p className="text-muted-foreground text-sm">All lawyers are on track with their pro bono hours</p></div>
          : data.map(n => {
            const gracePeriodEnd = n.gracePeriodEnd ? new Date(n.gracePeriodEnd) : null
            const daysLeft = gracePeriodEnd ? Math.ceil((gracePeriodEnd.getTime() - Date.now()) / 86400000) : null
            return (
              <div key={n.id} className={`rounded-xl border p-4 ${n.status === "resolved" ? "border-green-200 bg-green-50/50" : "border-red-200 bg-red-50/30"}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2"><AlertTriangle className={`h-4 w-4 ${n.status === "resolved" ? "text-green-600" : "text-red-600"}`} />
                    <div>
                      <p className="text-sm font-medium">Notice of Deficiency</p>
                      <p className="text-xs text-muted-foreground">Hours: {parseFloat(n.hoursRendered??0).toFixed(1)} / {parseFloat(n.hoursRequired??60).toFixed(0)} required</p>
                      {gracePeriodEnd && <p className="text-xs text-muted-foreground">Grace period ends: {gracePeriodEnd.toLocaleDateString()} {daysLeft !== null && daysLeft > 0 ? `(${daysLeft} days left)` : "(expired)"}</p>}
                    </div>
                  </div>
                  <div className="flex gap-2 shrink-0">
                    {n.status !== "resolved" && <button onClick={() => resolve(n.id)} title="Mark resolved" className="text-green-600 hover:opacity-70"><CheckCircle className="h-4 w-4" /></button>}
                    <button onClick={() => setDeleteTarget(n)} className="text-destructive hover:opacity-70"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              </div>
            )
          })}
      </div>
    </div>
  )
}
