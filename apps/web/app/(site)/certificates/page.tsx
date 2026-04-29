"use client"
import { useEffect, useState } from "react"
import { Plus, Trash2, Award } from "lucide-react"

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3016/api"
const TYPES = ["compliance","service","exclusion"]
const TYPE_COLORS: Record<string,string> = { compliance:"text-green-600 bg-green-50", service:"text-blue-600 bg-blue-50", exclusion:"text-gray-600 bg-gray-100" }

export default function CertificatesPage() {
  const [data, setData] = useState<any[]>([])
  const [lawyers, setLawyers] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<any>(null)
  const [form, setForm] = useState({ lawyerId: "", type: "compliance" })

  const load = async () => {
    const [certs, ls] = await Promise.all([
      fetch(`${API}/v1/certificates`, { credentials: "include" }).then(r => r.json()),
      fetch(`${API}/v1/lawyers`, { credentials: "include" }).then(r => r.json()),
    ])
    setData(Array.isArray(certs) ? certs : []); setLawyers(Array.isArray(ls) ? ls : [])
    setLoading(false)
  }
  useEffect(() => { void load() }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    await fetch(`${API}/v1/certificates`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...form, issueDate: new Date().toISOString(), compliancePeriod: "2025-2027" }) })
    setShowForm(false); void load()
  }
  const remove = async (id: string) => { await fetch(`${API}/v1/certificates/${id}`, { method: "DELETE", credentials: "include" }); setDeleteTarget(null); void load() }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Certificates</h1><p className="text-muted-foreground text-sm">Compliance, service, and exclusion certificates</p></div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 bg-primary text-primary-foreground rounded-lg px-3 py-2 text-sm font-medium hover:opacity-90"><Plus className="h-4 w-4" />Generate Certificate</button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border rounded-xl p-6 w-full max-w-md shadow-xl">
            <h2 className="font-semibold text-lg mb-4">Generate Certificate</h2>
            <form onSubmit={submit} className="space-y-3">
              <div><label className="text-xs font-medium text-muted-foreground">Lawyer *</label><select required value={form.lawyerId} onChange={e => setForm(p=>({...p,lawyerId:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background"><option value="">Select lawyer...</option>{lawyers.map((l:any)=><option key={l.id} value={l.id}>{l.fullName}</option>)}</select></div>
              <div><label className="text-xs font-medium text-muted-foreground">Type</label><select value={form.type} onChange={e => setForm(p=>({...p,type:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background">{TYPES.map(t=><option key={t} value={t}>{t.charAt(0).toUpperCase()+t.slice(1)}</option>)}</select></div>
              <div className="flex gap-2 pt-2"><button type="submit" className="flex-1 bg-primary text-primary-foreground rounded-md py-1.5 text-sm font-medium">Generate</button><button type="button" onClick={() => setShowForm(false)} className="flex-1 border rounded-md py-1.5 text-sm">Cancel</button></div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="font-semibold mb-2">Confirm Delete</h2>
            <p className="text-sm text-muted-foreground mb-4">Revoke certificate <strong>{deleteTarget.certificateNumber}</strong>? This cannot be undone.</p>
            <div className="flex gap-2"><button onClick={() => remove(deleteTarget.id)} className="flex-1 bg-destructive text-destructive-foreground rounded-md py-1.5 text-sm font-medium">Delete</button><button onClick={() => setDeleteTarget(null)} className="flex-1 border rounded-md py-1.5 text-sm">Cancel</button></div>
          </div>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {loading ? <p className="text-muted-foreground text-sm">Loading...</p>
          : data.length === 0 ? <p className="text-muted-foreground text-sm">No certificates found</p>
          : data.map(c => (
            <div key={c.id} className="rounded-xl border bg-card p-4 space-y-2">
              <div className="flex items-start justify-between gap-2">
                <Award className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                <button onClick={() => setDeleteTarget(c)} className="text-destructive hover:opacity-70 shrink-0"><Trash2 className="h-4 w-4" /></button>
              </div>
              <p className="font-mono text-xs text-muted-foreground">{c.certificateNumber}</p>
              <span className={`inline-block px-2 py-0.5 rounded-full text-xs font-medium ${TYPE_COLORS[c.type]??""}`}>{c.type} certificate</span>
              <p className="text-xs text-muted-foreground">Period: {c.compliancePeriod}</p>
              <p className="text-xs text-muted-foreground">Issued: {c.issueDate ? new Date(c.issueDate).toLocaleDateString() : "—"}</p>
            </div>
          ))}
      </div>
    </div>
  )
}
