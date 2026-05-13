// Services page
import { useEffect, useState, useCallback } from 'react'
import { useStore } from '../../store'
import { getServices, createService, updateService, deleteService, toggleService } from '../../api'
import { Modal, PageHeader, Spinner, Confirm, Empty } from '../../components/ui'

const STATION_LABELS = { haircut_blowout: 'Corte/Peinado', leg_head_massage: 'Masaje cabeza/piernas', full_body_massage: 'Masaje corporal', nails: 'Uñas', makeup: 'Maquillaje' }
const EMPTY = { name: '', slug: '', station_type: 'haircut_blowout', duration_minutes: 45, price: '', price_member: '', color: '#E8547A', description: '', sort_order: 0 }

export default function Services() {
  const [services, setServices] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [edit, setEdit] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [deleteId, setDeleteId] = useState(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    try { const r = await getServices(); setServices(r.data.data ?? []) } catch {}
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const openCreate = () => { setEdit(null); setForm(EMPTY); setShowForm(true) }
  const openEdit = (s) => { setEdit(s); setForm({ ...EMPTY, ...s }); setShowForm(true) }

  const handleSave = async () => {
    if (!form.name || !form.price) return
    setSaving(true)
    try {
      const payload = { ...form, slug: form.slug || form.name.toLowerCase().replace(/\s+/g, '-'), price: parseFloat(form.price), duration_minutes: parseInt(form.duration_minutes) }
      if (edit) await updateService(edit.id, payload)
      else await createService(payload)
      setShowForm(false)
      load()
    } catch (e) { console.error(e) }
    setSaving(false)
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  return (
    <div>
      <PageHeader title="Servicios" subtitle={`${services.length} servicios configurados`}
        action={<button onClick={openCreate} className="btn-primary">+ Nuevo servicio</button>} />

      {services.length === 0 ? <Empty icon="✂️" title="Sin servicios" /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {services.map(s => (
            <div key={s.id} className={`card p-4 ${!s.is_active ? 'opacity-60' : ''}`}>
              <div className="flex items-start justify-between mb-2">
                <div className="w-4 h-full rounded-full" style={{ backgroundColor: s.color, width: 4, minHeight: 40 }} />
                <div className="flex-1 ml-3">
                  <h3 className="font-semibold text-gray-900">{s.name}</h3>
                  <p className="text-xs text-gray-400">{STATION_LABELS[s.station_type] ?? s.station_type}</p>
                </div>
                <div className="flex gap-1">
                  <button onClick={() => toggleService(s.id).then(load)} className={`text-xs px-2 py-1 rounded ${s.is_active ? 'text-green-600 bg-green-50' : 'text-gray-400 bg-gray-50'}`}>{s.is_active ? 'Activo' : 'Inactivo'}</button>
                  <button onClick={() => openEdit(s)} className="p-1 text-gray-400 hover:text-blue-500">✏️</button>
                  <button onClick={() => setDeleteId(s.id)} className="p-1 text-gray-400 hover:text-red-500">🗑️</button>
                </div>
              </div>
              <div className="flex items-center gap-4 text-sm mt-3">
                <span className="text-primary-600 font-bold text-lg">{parseFloat(s.price).toFixed(2)}€</span>
                {s.price_member && <span className="text-green-600 text-sm">{parseFloat(s.price_member).toFixed(2)}€ socia</span>}
                <span className="text-gray-400 ml-auto">{s.duration_minutes} min</span>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title={edit ? 'Editar servicio' : 'Nuevo servicio'} size="lg">
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2">
            <label className="text-xs font-medium text-gray-500 block mb-1">Nombre</label>
            <input className="input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Precio (€)</label>
            <input type="number" step="0.01" className="input" value={form.price} onChange={e => setForm(p => ({ ...p, price: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Precio socia (€)</label>
            <input type="number" step="0.01" className="input" value={form.price_member} onChange={e => setForm(p => ({ ...p, price_member: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Duración (min)</label>
            <input type="number" className="input" value={form.duration_minutes} onChange={e => setForm(p => ({ ...p, duration_minutes: e.target.value }))} />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Color</label>
            <input type="color" className="h-10 w-full rounded-lg border border-gray-200 cursor-pointer" value={form.color} onChange={e => setForm(p => ({ ...p, color: e.target.value }))} />
          </div>
          <div className="col-span-2">
            <label className="text-xs font-medium text-gray-500 block mb-1">Puesto</label>
            <select className="input" value={form.station_type} onChange={e => setForm(p => ({ ...p, station_type: e.target.value }))}>
              {Object.entries(STATION_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="col-span-2">
            <label className="text-xs font-medium text-gray-500 block mb-1">Descripción</label>
            <textarea className="input h-16 resize-none" value={form.description} onChange={e => setForm(p => ({ ...p, description: e.target.value }))} />
          </div>
        </div>
        <div className="flex gap-3 mt-4">
          <button onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancelar</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">{saving ? 'Guardando...' : 'Guardar'}</button>
        </div>
      </Modal>

      <Confirm open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={async () => { await deleteService(deleteId); load() }}
        title="Eliminar servicio" message="¿Seguro?" danger />
    </div>
  )
}
