"use client"
import { useEffect, useState } from "react"
import { Plus, Search, CheckCircle, AlertTriangle, Clock, Ban, Trash2, Edit } from "lucide-react"

const API = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3016/api"

const STATUS_COLORS: Record<string, string> = {
  compliant: "text-green-600 bg-green-50",
  in_progress: "text-yellow-600 bg-yellow-50",
  deficient: "text-red-600 bg-red-50",
  excluded: "text-gray-600 bg-gray-100",
}

export default function LawyersPage() {
  const [lawyers, setLawyers] = useState<any[]>([])
  const [search, setSearch] = useState("")
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [deleting, setDeleting] = useState<string | null>(null)
  const [deleteTarget, setDeleteTarget] = useState<any>(null)
  const [form, setForm] = useState({ ibpNumber: "", fullName: "", firmOrganization: "", contactEmail: "", region: "", complianceStatus: "in_progress" })

  const load = () => fetch(`${API}/v1/lawyers`, { credentials: "include" }).then(r => r.json()).then(d => setLawyers(Array.isArray(d) ? d : [])).finally(() => setLoading(false))
  useEffect(() => { void load() }, [])

  const filtered = lawyers.filter(l => !search || l.fullName?.toLowerCase().includes(search.toLowerCase()) || l.ibpNumber?.includes(search))

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    await fetch(`${API}/v1/lawyers`, { method: "POST", credentials: "include", headers: { "Content-Type": "application/json" }, body: JSON.stringify(form) })
    setShowForm(false); setForm({ ibpNumber: "", fullName: "", firmOrganization: "", contactEmail: "", region: "", complianceStatus: "in_progress" }); void load()
  }

  const remove = async (id: string) => {
    setDeleting(id)
    await fetch(`${API}/v1/lawyers/${id}`, { method: "DELETE", credentials: "include" })
    setDeleting(null); setDeleteTarget(null); void load()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div><h1 className="text-2xl font-bold">Lawyer Registry</h1><p className="text-muted-foreground text-sm">Manage covered lawyers and compliance tracking</p></div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-1.5 bg-primary text-primary-foreground rounded-lg px-3 py-2 text-sm font-medium hover:opacity-90"><Plus className="h-4 w-4" />Add Lawyer</button>
      </div>

      <div className="relative"><Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" /><input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or IBP number..." className="w-full pl-9 pr-4 py-2 border rounded-lg text-sm bg-background" /></div>

      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border rounded-xl p-6 w-full max-w-md shadow-xl">
            <h2 className="font-semibold text-lg mb-4">Add Lawyer</h2>
            <form onSubmit={submit} className="space-y-3">
              {[["IBP Number *","ibpNumber"],["Full Name *","fullName"],["Firm/Organization","firmOrganization"],["Email","contactEmail"],["Region","region"]].map(([label,key]) => (
                <div key={key}><label className="text-xs font-medium text-muted-foreground">{label}</label><input required={label.includes("*")} value={(form as any)[key]} onChange={e => setForm(p => ({...p, [key]: e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background" /></div>
              ))}
              <div><label className="text-xs font-medium text-muted-foreground">Status</label><select value={form.complianceStatus} onChange={e => setForm(p => ({...p, complianceStatus: e.target.value}))} className="w-full mt-1 border rounded-md px-3 py-1.5 text-sm bg-background"><option value="in_progress">In Progress</option><option value="compliant">Compliant</option><option value="deficient">Deficient</option></select></div>
              <div className="flex gap-2 pt-2"><button type="submit" className="flex-1 bg-primary text-primary-foreground rounded-md py-1.5 text-sm font-medium">Save</button><button type="button" onClick={() => setShowForm(false)} className="flex-1 border rounded-md py-1.5 text-sm">Cancel</button></div>
            </form>
          </div>
        </div>
      )}

      {deleteTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="bg-card border rounded-xl p-6 w-full max-w-sm shadow-xl">
            <h2 className="font-semibold mb-2">Confirm Delete</h2>
            <p className="text-sm text-muted-foreground mb-4">Are you sure you want to delete <strong>{deleteTarget.fullName}</strong>? This action cannot be undone.</p>
            <div className="flex gap-2"><button onClick={() => remove(deleteTarget.id)} disabled={deleting === deleteTarget.id} className="flex-1 bg-destructive text-destructive-foreground rounded-md py-1.5 text-sm font-medium disabled:opacity-50">{deleting ? "Deleting..." : "Delete"}</button><button onClick={() => setDeleteTarget(null)} className="flex-1 border rounded-md py-1.5 text-sm">Cancel</button></div>
          </div>
        </div>
      )}

      <div className="rounded-xl border bg-card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-muted/50"><tr>{["IBP Number","Name","Firm/Org","Region","Hours","Status","Actions"].map(h => <th key={h} className="text-left px-4 py-3 text-xs font-medium text-muted-foreground">{h}</th>)}</tr></thead>
          <tbody className="divide-y">
            {loading ? <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">Loading...</td></tr>
              : filtered.length === 0 ? <tr><td colSpan={7} className="px-4 py-8 text-center text-muted-foreground">No lawyers found</td></tr>
              : filtered.map(l => (
                <tr key={l.id} className="hover:bg-muted/30">
                  <td className="px-4 py-3 font-mono text-xs">{l.ibpNumber}</td>
                  <td className="px-4 py-3 font-medium">{l.fullName}</td>
                  <td className="px-4 py-3 text-muted-foreground">{l.firmOrganization ?? "—"}</td>
                  <td className="px-4 py-3 text-muted-foreground">{l.region ?? "—"}</td>
                  <td className="px-4 py-3"><span className={`font-medium ${parseFloat(l.hoursRendered ?? 0) >= 60 ? "text-green-600" : "text-yellow-600"}`}>{parseFloat(l.hoursRendered ?? 0).toFixed(1)}/60</span></td>
                  <td className="px-4 py-3"><span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[l.complianceStatus] ?? ""}`}>{l.complianceStatus?.replace("_"," ")}</span></td>
                  <td className="px-4 py-3"><button onClick={() => setDeleteTarget(l)} className="text-destructive hover:opacity-70"><Trash2 className="h-4 w-4" /></button></td>
                </tr>
              ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
