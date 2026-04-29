"use client"
import { useEffect, useState } from "react"
import { Plus, Trash2, CheckCircle } from "lucide-react"

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3016/api"
const CATEGORIES = ["Expense Reimbursement","Lawyer Reward","Operational Cost"]
const STATUS_COLORS: Record<string,string> = { pending:"text-yellow-600 bg-yellow-50", approved:"text-green-600 bg-green-50", rejected:"text-red-600 bg-red-50" }

export default function DisbursementsPage() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<any>(null)
  const [form, setForm] = useState({ payee: "", amount: "", disbursementDate: "", category: "Operational Cost", description: "" })

  const load = () => fetch(`${API}/v1/disbursements`, { credentials: "include" }).then(r => r.json()).then(d => setData(Array.isArray(d) ? d : [])).finally(() => setLoading(false))
  useEffect(() => { void load() }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    await fetch(`${API}/v1/disbursements`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
    setShowForm(false); void load()
  }
  const approve = async (id: string) => { await fetch(`${API}/v1/disbursements/${id}/approve`, { method: "PUT", credentials: "include", headers: {"Content-Type":"application/json"}, body: JSON.stringify({approvedBy:"admin"}) }); void load() }
  const remove = async (id: string) => { await fetch(`${API}/v1/disbursements/${id}`, { method: "DELETE", credentials: "include" }); setDeleteTarget(null); void load() }

  const total = data.filter(d => d.status === "approved").reduce((sum, d) => sum + parseFloat(d.amount ?? 0), 0)

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Disbursements</h1><p className="text-muted-foreground text-sm">ULAS Fund expenditures and reimbursements</p></div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 bg-primary text-primary-foreground rounded-lg px-3 py-2 text-sm font-medium hover:opacity-90"><Plus className="h-4 w-4" />Record Disbursement</button>
      </div>
      <div className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground mb-1">Total Approved Disbursements</p><p className="text-2xl font-bold text-red-600">₱{total.toLocaleString()}</p></div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border rounded-xl p-6 w-full max-w-md shadow-xl">
            <h2 className="font-semibold text-lg mb-4">Record Disbursement</h2>
            <form onSubmit={submit} className="space-y-3">
              {[["Payee *","payee"],["Description","description"]].map(([l,k])=>(
                <div key={k}><label className="text-xs font-medium text-muted-foreground">{l}</label><input required={l.includes("*")} value={(form as any)[k]} onChange={e => setForm(p=>({...p,[k]:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background" /></div>
              ))}
              <div className="grid grid-cols-2 gap-3">
                <div><label className="text-xs font-medium text-muted-foreground">Amount (₱) *</label><input required type="number" min="1" value={form.amount} onChange={e => setForm(p=>({...p,amount:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background" /></div>
                <div><label className="text-xs font-medium text-muted-foreground">Date *</label><input required type="date" value={form.disbursementDate} onChange={e => setForm(p=>({...p,disbursementDate:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background" /></div>
              </div>
              <div><label className="text-xs font-medium text-muted-foreground">Category</label><select value={form.category} onChange={e => setForm(p=>({...p,category:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background">{CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></div>
              <div className="flex gap-2 pt-2"><button type="submit" className="flex-1 bg-primary text-primary-foreground rounded-md py-1.5 text-sm font-medium">Save</button><button type="button" onClick={() => setShowForm(false)} className="flex-1 border rounded-md py-1.5 text-sm">Cancel</button></div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="font-semibold mb-2">Confirm Delete</h2>
            <p className="text-sm text-muted-foreground mb-4">Delete disbursement for <strong>{deleteTarget.payee}</strong>? This cannot be undone.</p>
            <div className="flex gap-2"><button onClick={() => remove(deleteTarget.id)} className="flex-1 bg-destructive text-destructive-foreground rounded-md py-1.5 text-sm font-medium">Delete</button><button onClick={() => setDeleteTarget(null)} className="flex-1 border rounded-md py-1.5 text-sm">Cancel</button></div>
          </div>
        </div>
      )}

      <div className="rounded-xl border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50"><tr>{["Payee","Category","Amount","Date","Status","Actions"].map(h=><th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">{h}</th>)}</tr></thead>
          <tbody className="divide-y">
            {loading ? <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr>
              : data.length === 0 ? <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">No disbursements found</td></tr>
              : data.map(d => (
                <tr key={d.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{d.payee}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{d.category}</td>
                  <td className="px-4 py-3 font-medium text-red-700">₱{parseFloat(d.amount??0).toLocaleString()}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{d.disbursementDate ? new Date(d.disbursementDate).toLocaleDateString() : "—"}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[d.status]??""}`}>{d.status}</span></td>
                  <td className="px-4 py-3 flex gap-2">
                    {d.status === "pending" && <button onClick={() => approve(d.id)} className="text-green-600 hover:opacity-70"><CheckCircle className="h-4 w-4" /></button>}
                    <button onClick={() => setDeleteTarget(d)} className="text-destructive hover:opacity-70"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
