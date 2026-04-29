"use client"
import { useEffect, useState } from "react"
import { Plus, Trash2, CheckCircle, XCircle } from "lucide-react"

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3016/api"
const STATUS_COLORS: Record<string, string> = { pending: "text-yellow-600 bg-yellow-50", active: "text-green-600 bg-green-50", terminated: "text-red-600 bg-red-50", completed: "text-blue-600 bg-blue-50" }

export default function BeneficiariesPage() {
  const [data, setData] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState<any>(null)
  const [deleting, setDeleting] = useState(false)
  const [form, setForm] = useState({ fullName: "", contactPhone: "", address: "", eligibilityBasis: "DSWD certification" })

  const load = () => fetch(`${API}/v1/beneficiaries`, { credentials: "include" }).then(r => r.json()).then(d => setData(Array.isArray(d) ? d : [])).finally(() => setLoading(false))
  useEffect(() => { void load() }, [])

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    await fetch(`${API}/v1/beneficiaries`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
    setShowForm(false); void load()
  }
  const approve = async (id: string) => { await fetch(`${API}/v1/beneficiaries/${id}/approve`, { method: "PUT", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ reviewedBy: "admin" }) }); void load() }
  const remove = async (id: string) => { setDeleting(true); await fetch(`${API}/v1/beneficiaries/${id}`, { method: "DELETE", credentials: "include" }); setDeleting(false); setDeleteTarget(null); void load() }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Qualified Beneficiaries</h1><p className="text-muted-foreground text-sm">Register and manage legal aid beneficiaries</p></div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 bg-primary text-primary-foreground rounded-lg px-3 py-2 text-sm font-medium hover:opacity-90"><Plus className="h-4 w-4" />Add Beneficiary</button>
      </div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border rounded-xl p-6 w-full max-w-md shadow-xl">
            <h2 className="font-semibold text-lg mb-4">Add Beneficiary</h2>
            <form onSubmit={submit} className="space-y-3">
              {[["Full Name *","fullName"],["Phone","contactPhone"],["Address","address"]].map(([l,k]) => (
                <div key={k}><label className="text-xs font-medium text-muted-foreground">{l}</label><input required={l.includes("*")} value={(form as any)[k]} onChange={e => setForm(p => ({...p,[k]:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background" /></div>
              ))}
              <div><label className="text-xs font-medium text-muted-foreground">Eligibility Basis</label><select value={form.eligibilityBasis} onChange={e => setForm(p => ({...p,eligibilityBasis:e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background"><option>DSWD certification</option><option>Barangay indigency cert</option></select></div>
              <div className="flex gap-2 pt-2"><button type="submit" className="flex-1 bg-primary text-primary-foreground rounded-md py-1.5 text-sm font-medium">Save</button><button type="button" onClick={() => setShowForm(false)} className="flex-1 border rounded-md py-1.5 text-sm">Cancel</button></div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="font-semibold mb-2">Confirm Delete</h2>
            <p className="text-sm text-muted-foreground mb-4">Delete <strong>{deleteTarget.fullName}</strong>? This cannot be undone.</p>
            <div className="flex gap-2"><button onClick={() => remove(deleteTarget.id)} disabled={deleting} className="flex-1 bg-destructive text-destructive-foreground rounded-md py-1.5 text-sm font-medium">{deleting ? "Deleting..." : "Delete"}</button><button onClick={() => setDeleteTarget(null)} className="flex-1 border rounded-md py-1.5 text-sm">Cancel</button></div>
          </div>
        </div>
      )}

      <div className="rounded-xl border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50"><tr>{["Name","Contact","Address","Eligibility","Status","Consent","Actions"].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">{h}</th>)}</tr></thead>
          <tbody className="divide-y">
            {loading ? <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr>
              : data.length === 0 ? <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">No beneficiaries found</td></tr>
              : data.map(b => (
                <tr key={b.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-medium">{b.fullName}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{b.contactPhone ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground text-xs">{b.address?.slice(0,30) ?? "—"}</td>
                  <td className="px-4 py-3 text-xs text-muted-foreground">{b.eligibilityBasis}</td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[b.status] ?? ""}`}>{b.status}</span></td>
                  <td className="px-4 py-3"><span className={`text-xs ${b.consentStatus === "provided" ? "text-green-600" : "text-yellow-600"}`}>{b.consentStatus === "provided" ? "Provided" : "Pending"}</span></td>
                  <td className="px-4 py-3 flex items-center gap-2">
                    {b.status === "pending" && <button onClick={() => approve(b.id)} title="Approve" className="text-green-600 hover:opacity-70"><CheckCircle className="h-4 w-4" /></button>}
                    <button onClick={() => setDeleteTarget(b)} className="text-destructive hover:opacity-70"><Trash2 className="h-4 w-4" /></button>
                  </td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
