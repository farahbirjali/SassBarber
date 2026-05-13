import { useEffect, useState, useCallback } from 'react'
import { useStore } from '../../store'
import { getClients, searchClients, createClient, updateClient, deleteClient, getAppointmentsByClient } from '../../api'
import { Modal, PageHeader, StatusBadge, TierBadge, Spinner, Confirm, Empty } from '../../components/ui'

const EMPTY_FORM = { first_name: '', last_name: '', email: '', phone: '', age: '', hair_type: '', hair_color: '', note: '' }

export default function Clients() {
  const { currentLocation } = useStore()
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [history, setHistory] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editClient, setEditClient] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [deleteId, setDeleteId] = useState(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    if (!currentLocation) return
    setLoading(true)
    try {
      const r = await getClients(currentLocation.id)
      setClients(r.data.data ?? [])
    } catch {}
    setLoading(false)
  }, [currentLocation])

  useEffect(() => { load() }, [load])

  const handleSearch = async (q) => {
    setSearch(q)
    if (!q || !currentLocation) { load(); return }
    try {
      const r = await searchClients(currentLocation.id, q)
      setClients(r.data.data ?? [])
    } catch {}
  }

  const openClient = async (client) => {
    setSelected(client)
    try {
      const r = await getAppointmentsByClient(client.id)
      setHistory(r.data.data ?? [])
    } catch { setHistory([]) }
  }

  const openCreate = () => { setEditClient(null); setForm(EMPTY_FORM); setShowForm(true) }
  const openEdit = (c) => { setEditClient(c); setForm({ ...EMPTY_FORM, ...c }); setShowForm(true) }

  const handleSave = async () => {
    if (!form.first_name || !form.last_name) return
    setSaving(true)
    try {
      if (editClient) {
        await updateClient(editClient.id, { ...form, location_id: currentLocation.id })
      } else {
        await createClient({ ...form, location_id: currentLocation.id })
      }
      setShowForm(false)
      load()
    } catch (e) { console.error(e) }
    setSaving(false)
  }

  const handleDelete = async () => {
    try { await deleteClient(deleteId); load() } catch {}
  }

  const tierColors = { new: 'bg-gray-100', bronze: 'bg-orange-100', silver: 'bg-gray-200', gold: 'bg-yellow-100', platinum: 'bg-purple-100' }

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  return (
    <div>
      <PageHeader title="Clientes" subtitle={`${clients.length} clientes registrados`}
        action={<button onClick={openCreate} className="btn-primary">+ Nuevo cliente</button>} />

      <div className="mb-4">
        <input className="input max-w-xs" placeholder="🔍 Buscar por nombre, email..." value={search}
          onChange={e => handleSearch(e.target.value)} />
      </div>

      {clients.length === 0 ? <Empty icon="👥" title="Sin clientes" subtitle="Añade el primer cliente" /> : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                <th className="text-left px-4 py-3">Cliente</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Contacto</th>
                <th className="text-left px-4 py-3 hidden lg:table-cell">Fidelidad</th>
                <th className="text-left px-4 py-3 hidden lg:table-cell">Visitas</th>
                <th className="text-left px-4 py-3 hidden xl:table-cell">Gastado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {clients.map(c => (
                <tr key={c.id} className="hover:bg-gray-50 cursor-pointer" onClick={() => openClient(c)}>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-gray-600 ${tierColors[c.loyalty_tier] ?? 'bg-gray-100'}`}>
                        {c.first_name?.[0]}{c.last_name?.[0]}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{c.first_name} {c.last_name}</p>
                        {c.hair_type && <p className="text-xs text-gray-400">{c.hair_type}</p>}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell">
                    <p className="text-gray-600">{c.phone}</p>
                    <p className="text-gray-400 text-xs">{c.email}</p>
                  </td>
                  <td className="px-4 py-3 hidden lg:table-cell"><TierBadge tier={c.loyalty_tier} /></td>
                  <td className="px-4 py-3 hidden lg:table-cell text-gray-600">{c.total_visits}</td>
                  <td className="px-4 py-3 hidden xl:table-cell text-gray-600">{parseFloat(c.total_spent || 0).toFixed(2)}€</td>
                  <td className="px-4 py-3" onClick={e => e.stopPropagation()}>
                    <div className="flex gap-2">
                      <button onClick={() => openEdit(c)} className="text-gray-400 hover:text-blue-500 text-lg" title="Editar">✏️</button>
                      <button onClick={() => setDeleteId(c.id)} className="text-gray-400 hover:text-red-500 text-lg" title="Eliminar">🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Client detail */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Perfil del cliente" size="lg">
        {selected && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className={`w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold text-gray-600 ${tierColors[selected.loyalty_tier] ?? 'bg-gray-100'}`}>
                {selected.first_name?.[0]}{selected.last_name?.[0]}
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">{selected.first_name} {selected.last_name}</h3>
                <div className="flex items-center gap-2 mt-1">
                  <TierBadge tier={selected.loyalty_tier} />
                  {selected.loyalty_discount > 0 && <span className="text-xs text-green-600">{selected.loyalty_discount}% descuento</span>}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              {selected.phone && <div><p className="text-gray-400 text-xs">Teléfono</p><p className="font-medium">{selected.phone}</p></div>}
              {selected.email && <div><p className="text-gray-400 text-xs">Email</p><p className="font-medium">{selected.email}</p></div>}
              {selected.age && <div><p className="text-gray-400 text-xs">Edad</p><p className="font-medium">{selected.age} años</p></div>}
              <div><p className="text-gray-400 text-xs">Visitas</p><p className="font-medium">{selected.total_visits}</p></div>
              <div><p className="text-gray-400 text-xs">Total gastado</p><p className="font-medium text-green-600">{parseFloat(selected.total_spent || 0).toFixed(2)}€</p></div>
              {selected.hair_type && <div><p className="text-gray-400 text-xs">Tipo de cabello</p><p className="font-medium">{selected.hair_type}</p></div>}
              {selected.hair_color && <div><p className="text-gray-400 text-xs">Color</p><p className="font-medium">{selected.hair_color}</p></div>}
            </div>

            {selected.note && <div className="bg-gray-50 rounded-lg p-3"><p className="text-xs text-gray-400 mb-1">Nota</p><p className="text-sm">{selected.note}</p></div>}

            {/* History */}
            <div>
              <h4 className="font-semibold text-gray-700 mb-2">Historial de citas</h4>
              {history.length === 0 ? <p className="text-gray-400 text-sm">Sin citas registradas</p> : (
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {history.map(a => (
                    <div key={a.id} className="flex items-center justify-between text-sm bg-gray-50 rounded-lg px-3 py-2">
                      <p className="text-gray-700">{a.starts_at?.substring(0, 16)}</p>
                      <StatusBadge status={a.status} />
                      <p className="text-gray-600 font-medium">{a.final_price}€</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Create/Edit form */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title={editClient ? 'Editar cliente' : 'Nuevo cliente'} size="lg">
        <div className="grid grid-cols-2 gap-3">
          {[['first_name','Nombre'],['last_name','Apellidos'],['phone','Teléfono'],['email','Email'],['age','Edad'],['hair_type','Tipo cabello'],['hair_color','Color cabello']].map(([key, label]) => (
            <div key={key}>
              <label className="text-xs font-medium text-gray-500 block mb-1">{label}</label>
              <input className="input" value={form[key] ?? ''} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} />
            </div>
          ))}
          <div className="col-span-2">
            <label className="text-xs font-medium text-gray-500 block mb-1">Nota</label>
            <textarea className="input h-16 resize-none" value={form.note ?? ''} onChange={e => setForm(p => ({ ...p, note: e.target.value }))} />
          </div>
        </div>
        <div className="flex gap-3 mt-4">
          <button onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancelar</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">{saving ? 'Guardando...' : 'Guardar'}</button>
        </div>
      </Modal>

      <Confirm open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={handleDelete}
        title="Eliminar cliente" message="¿Estás seguro de que quieres eliminar este cliente?" danger />
    </div>
  )
}
