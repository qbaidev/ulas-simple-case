"use client"
import { useEffect, useState } from "react"
import { Plus, Trash2, CheckCircle } from "lucide-react"

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3016/api"
const STATUS_COLORS: Record<string,string> = { pending:"text-yellow-600 bg-yellow-50", received:"text-blue-600 bg-blue-50", acknowledged:"text-green-600 bg-green-50" }

export default function ContributionsPage() {
  const [data, setData] = useState<any[]>([])
  const [lawyers, setLawyers] = useState<any[]>([])
  const [balance, setBalance] = useState<any>({})
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<any>(null)
  const [form, setForm] = useState({ lawyerId: "", amount: "", contributionDate: "", isAbroad: false })

  const load = async () => {
    const [contribs, ls, bal] = await Promise.all([
      fetch(`${API}/v1/contributions`, { credentials: "include" }).then(r => r.json()),
      fetch(`${API}/v1/lawyers`, { credentials: "include" }).then(r => r.json()),
      fetch(`${API}/v1/contributions/fund-balance`, { credentials: "include" }).then(r => r.json()),
    ])
    setData(Array.isArray(contribs) ? contribs : []); setLawyers(Array.isArray(ls) ? ls : []); setBalance(bal ?? {})
    setLoading(false)
  }
  useEffect(() => { void load() }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    await fetch(`${API}/v1/contributions`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
    setShowForm(false); void load()
  }
  const acknowledge = async (id: string) => { await fetch(`${API}/v1/contributions/${id}/acknowledge`, { method: "PUT", credentials: "include" }); void load() }
  const remove = async (id: string) => { await fetch(`${API}/v1/contributions/${id}`, { method: "DELETE", credentials: "include" }); setDeleteTarget(null); void load() }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Financial Contributions</h1><p className="text-muted-foreground text-sm">ULAS Fund contributions as substitute for pro bono hours</p></div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 bg-primary text-primary-foreground rounded-lg px-3 py-2 text-sm font-medium hover:opacity-90"><Plus className="h-4 w-4" />Record Contribution</button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground mb-1">Total Contributions Received</p><p className="text-2xl font-bold text-green-600">₱{parseFloat(balance.totalContributions??0).toLocaleString()}</p></div>
        <div className="rounded-xl border bg-card p-4"><p className="text-xs text-muted-foreground mb-1">Total Records</p><p className="text-2xl font-bold">{balance.count ?? 0}</p></div>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border rounded-xl p-6 w-full max-w-md shadow-xl">
            <h2 className="font-semibold text-lg mb-4">Record Contribution</h2>
            <form onSubmit={submit} className="space-y-3">
              <div><label className="text-xs font-medium text-muted-foreground">Lawyer *</label><select required value={form.lawyerId} onChange={e => setForm(p=>({...p,lawyerId:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background"><option value="">Select lawyer...</option>{lawyers.map((l:any)=><option key={l.id} value={l.id}>{l.fullName}</option>)}</select></div>
              <div><label className="text-xs font-medium text-muted-foreground">Amount (₱) *</label><input required type="number" min="1" value={form.amount} onChange={e => setForm(p=>({...p,amount:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background" /></div>
              <div><label className="text-xs font-medium text-muted-foreground">Date *</label><input required type="date" value={form.contributionDate} onChange={e => setForm(p=>({...p,contributionDate:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background" /></div>
              <div className="flex items-center gap-2"><input type="checkbox" id="abroad" checked={form.isAbroad} onChange={e => setForm(p=>({...p,isAbroad:e.target.checked}))} /><label htmlFor="abroad" className="text-sm">Lawyer is based abroad (100% substitution cap)</label></div>
              <div className="flex gap-2 pt-2"><button type="submit" className="flex-1 bg-primary text-primary-foreground rounded-md py-1.5 text-sm font-medium">Record</button><button type="button" onClick={() => setShowForm(false)} className="flex-1 border rounded-md py-1.5 text-sm">Cancel</button></div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="font-semibold mb-2">Confirm Delete</h2>
            <p className="text-sm text-muted-foreground mb-4">Delete receipt <strong>{deleteTarget.receiptNumber}</strong>? This cannot be undone.</p>
            <div className="flex gap-2"><button onClick={() => remove(deleteTarget.id)} className="flex-1 bg-destructive text-destructive-foreground rounded-md py-1.5 text-sm font-medium">Delete</button><button onClick={() => setDeleteTarget(null)} className="flex-1 border rounded-md py-1.5 text-sm">Cancel</button></div>
          </div>
        </div>
      )}

      <div className="rounded-xl border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50"><tr>{["Receipt No.","Amount","Equiv. Hours","Date","Status","Actions"].map(h=><th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">{h}</th>)}</tr></thead>
          <tbody className="divide-y">
            {loading ? <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr>
              : data.length === 0 ? <tr><td colSpan={6} className="px-4 py-8 text-center text-muted-foreground">No contributions found</td></tr>
              : data.map(c => (
                <tr key={c.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-mono text-xs">{c.receiptNumber}</td>
                  <td className="px-4 py-3 font-medium text-green-700">₱{parseFloat(c.amount??0).toLocaleString()}</td>
                  <td className="px-4 py-3 text-xs">{parseFloat(c.equivalentHours??0).toFixed(1)} hrs</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{c.contributionDate ? new Date(c.contributionDate).toLocaleDateString() : "—"}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[c.remittanceStatus]??""}`}>{c.remittanceStatus}</span></td>
                  <td className="px-4 py-3 flex gap-2">
                    {c.remittanceStatus !== "acknowledged" && <button onClick={() => acknowledge(c.id)} title="Acknowledge" className="text-green-600 hover:opacity-70"><CheckCircle className="h-4 w-4" /></button>}
                    <button onClick={() => setDeleteTarget(c)} className="text-destructive hover:opacity-70"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
