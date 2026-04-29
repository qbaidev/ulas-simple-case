"use client"
import { useEffect, useState } from "react"
import { Plus, Trash2 } from "lucide-react"

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3016/api"
const STATUS_COLORS: Record<string,string> = { open:"text-blue-600 bg-blue-50", active:"text-green-600 bg-green-50", on_hold:"text-yellow-600 bg-yellow-50", closed:"text-gray-600 bg-gray-100", terminated:"text-red-600 bg-red-50" }
const SERVICE_TYPES = ["court_representation","legal_counseling","developmental_assistance","outreach_program"]

export default function CasesPage() {
  const [data, setData] = useState<any[]>([])
  const [lawyers, setLawyers] = useState<any[]>([])
  const [beneficiaries, setBeneficiaries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<any>(null)
  const [deleting, setDeleting] = useState(false)
  const [form, setForm] = useState({ title: "", description: "", serviceType: "court_representation", lawyerId: "", beneficiaryId: "" })

  const load = async () => {
    const [cases, ls, bs] = await Promise.all([
      fetch(`${API}/v1/cases`, { credentials: "include" }).then(r => r.json()),
      fetch(`${API}/v1/lawyers`, { credentials: "include" }).then(r => r.json()),
      fetch(`${API}/v1/beneficiaries`, { credentials: "include" }).then(r => r.json()),
    ])
    setData(Array.isArray(cases) ? cases : [])
    setLawyers(Array.isArray(ls) ? ls : [])
    setBeneficiaries(Array.isArray(bs) ? bs.filter((b:any) => b.status === "active") : [])
    setLoading(false)
  }
  useEffect(() => { void load() }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    await fetch(`${API}/v1/cases`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
    setShowForm(false); void load()
  }
  const remove = async (id: string) => { setDeleting(true); await fetch(`${API}/v1/cases/${id}`, { method: "DELETE", credentials: "include" }); setDeleting(false); setDeleteTarget(null); void load() }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Case Management</h1><p className="text-muted-foreground text-sm">Legal aid cases linked to beneficiaries and lawyers</p></div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 bg-primary text-primary-foreground rounded-lg px-3 py-2 text-sm font-medium hover:opacity-90"><Plus className="h-4 w-4" />New Case</button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border rounded-xl p-6 w-full max-w-md shadow-xl">
            <h2 className="font-semibold text-lg mb-4">Create Case</h2>
            <form onSubmit={submit} className="space-y-3">
              <div><label className="text-xs font-medium text-muted-foreground">Case Title *</label><input required value={form.title} onChange={e => setForm(p=>({...p,title:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background" /></div>
              <div><label className="text-xs font-medium text-muted-foreground">Service Type</label><select value={form.serviceType} onChange={e => setForm(p=>({...p,serviceType:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background">{SERVICE_TYPES.map(t => <option key={t} value={t}>{t.replace(/_/g," ")}</option>)}</select></div>
              <div><label className="text-xs font-medium text-muted-foreground">Assigned Lawyer *</label><select required value={form.lawyerId} onChange={e => setForm(p=>({...p,lawyerId:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background"><option value="">Select lawyer...</option>{lawyers.map((l:any) => <option key={l.id} value={l.id}>{l.fullName}</option>)}</select></div>
              <div><label className="text-xs font-medium text-muted-foreground">Beneficiary *</label><select required value={form.beneficiaryId} onChange={e => setForm(p=>({...p,beneficiaryId:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background"><option value="">Select beneficiary...</option>{beneficiaries.map((b:any) => <option key={b.id} value={b.id}>{b.fullName}</option>)}</select></div>
              <div><label className="text-xs font-medium text-muted-foreground">Description</label><textarea value={form.description} onChange={e => setForm(p=>({...p,description:e.target.value}))} rows={2} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background" /></div>
              <div className="flex gap-2 pt-2"><button type="submit" className="flex-1 bg-primary text-primary-foreground rounded-md py-1.5 text-sm font-medium">Create</button><button type="button" onClick={() => setShowForm(false)} className="flex-1 border rounded-md py-1.5 text-sm">Cancel</button></div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="font-semibold mb-2">Confirm Delete</h2>
            <p className="text-sm text-muted-foreground mb-4">Delete case <strong>{deleteTarget.caseNumber}</strong>? This cannot be undone.</p>
            <div className="flex gap-2"><button onClick={() => remove(deleteTarget.id)} disabled={deleting} className="flex-1 bg-destructive text-destructive-foreground rounded-md py-1.5 text-sm font-medium">{deleting?"Deleting...":"Delete"}</button><button onClick={() => setDeleteTarget(null)} className="flex-1 border rounded-md py-1.5 text-sm">Cancel</button></div>
          </div>
        </div>
      )}

      <div className="rounded-xl border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50"><tr>{["Case No.","Title","Service Type","Status","Hours","Actions"].map(h=><th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">{h}</th>)}</tr></thead>
          <tbody className="divide-y">
            {loading ? <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr>
              : data.length === 0 ? <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">No cases found</td></tr>
              : data.map(c => (
                <tr key={c.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-mono text-xs">{c.caseNumber}</td>
                  <td className="px-4 py-3 font-medium">{c.title}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{c.serviceType?.replace(/_/g," ")}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[c.status]??""}`}>{c.status?.replace(/_/g," ")}</span></td>
                  <td className="px-4 py-3 text-xs">{parseFloat(c.totalHours??0).toFixed(1)} hrs</td>
                  <td className="px-4 py-3"><button onClick={() => setDeleteTarget(c)} className="text-destructive hover:opacity-70"><Trash2 className="h-4 w-4" /></button></td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
