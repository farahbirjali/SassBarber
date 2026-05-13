import { useEffect, useState } from 'react'
import { useStore } from '../../store'
import { getClosures, createClosure, deleteClosure } from '../../api'
import { PageHeader, Spinner, Empty, Confirm, Modal } from '../../components/ui'

const TYPES = {
  holiday: '🎉 Festivo nacional',
  regional: '🌺 Festivo regional',
  local: '🏙️ Festivo local',
  vacation: '🏖️ Vacaciones',
  emergency: '🚨 Emergencia',
  maintenance: '🔧 Mantenimiento',
  special_event: '⭐ Evento especial'
}

const VALENCIA_HOLIDAYS_2026 = [
  { name: 'Año Nuevo', date_from: '2026-01-01', date_to: '2026-01-01', type: 'holiday' },
  { name: 'Reyes Magos', date_from: '2026-01-06', date_to: '2026-01-06', type: 'holiday' },
  { name: 'San José (Fallas)', date_from: '2026-03-19', date_to: '2026-03-19', type: 'regional' },
  { name: 'Fallas de Valencia', date_from: '2026-03-15', date_to: '2026-03-19', type: 'local' },
  { name: 'Viernes Santo', date_from: '2026-04-03', date_to: '2026-04-03', type: 'holiday' },
  { name: 'Lunes de Pascua', date_from: '2026-04-06', date_to: '2026-04-06', type: 'regional' },
  { name: 'Día de la Comunitat Valenciana', date_from: '2026-04-25', date_to: '2026-04-25', type: 'regional' },
  { name: 'Fiesta del Trabajo', date_from: '2026-05-01', date_to: '2026-05-01', type: 'holiday' },
  { name: 'Corpus Christi Valencia', date_from: '2026-06-04', date_to: '2026-06-04', type: 'local' },
  { name: 'San Juan', date_from: '2026-06-24', date_to: '2026-06-24', type: 'regional' },
  { name: 'Asunción de la Virgen', date_from: '2026-08-15', date_to: '2026-08-15', type: 'holiday' },
  { name: 'Fiesta Nacional de España', date_from: '2026-10-12', date_to: '2026-10-12', type: 'holiday' },
  { name: 'Todos los Santos', date_from: '2026-11-01', date_to: '2026-11-01', type: 'holiday' },
  { name: 'Día de la Constitución', date_from: '2026-12-06', date_to: '2026-12-06', type: 'holiday' },
  { name: 'La Inmaculada Concepción', date_from: '2026-12-08', date_to: '2026-12-08', type: 'holiday' },
  { name: 'Navidad', date_from: '2026-12-25', date_to: '2026-12-25', type: 'holiday' },
]

const EMPTY = { name: '', type: 'holiday', date_from: '', date_to: '', is_recurring_yearly: false, notes: '' }

const TYPE_COLORS = {
  holiday: 'bg-red-50 border-red-200 text-red-700',
  regional: 'bg-orange-50 border-orange-200 text-orange-700',
  local: 'bg-blue-50 border-blue-200 text-blue-700',
  vacation: 'bg-teal-50 border-teal-200 text-teal-700',
  emergency: 'bg-red-100 border-red-300 text-red-800',
  maintenance: 'bg-gray-50 border-gray-200 text-gray-700',
  special_event: 'bg-purple-50 border-purple-200 text-purple-700',
}

export default function Closures() {
  const { currentLocation } = useStore()
  const [closures, setClosures] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [deleteId, setDeleteId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [importing, setImporting] = useState(false)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!currentLocation) return
    getClosures(currentLocation.id)
      .then(r => setClosures(r.data.data ?? []))
      .catch(() => setClosures([]))
      .finally(() => setLoading(false))
  }, [currentLocation, tick])

  const reload = () => setTick(t => t + 1)

  const handleSave = async () => {
    if (!form.name || !form.date_from || !form.date_to) return
    setSaving(true)
    await createClosure({ ...form, location_id: currentLocation.id }).catch(console.error)
    setShowForm(false)
    setForm(EMPTY)
    setSaving(false)
    reload()
  }

  const handleImportValencia = async () => {
    setImporting(true)
    for (const h of VALENCIA_HOLIDAYS_2026) {
      await createClosure({
        ...h,
        location_id: currentLocation.id,
        is_recurring_yearly: true,
        notes: 'Importado automáticamente - Valencia 2026'
      }).catch(() => {})
    }
    setImporting(false)
    reload()
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  return (
    <div>
      <PageHeader
        title="Festivos y Cierres"
        subtitle="Días festivos de Valencia y cierres del local"
        action={
          <div className="flex gap-2">
            <button onClick={handleImportValencia} disabled={importing}
              className="btn-secondary text-sm flex items-center gap-1.5">
              {importing ? '⏳ Importando...' : '🌺 Importar festivos Valencia 2026'}
            </button>
            <button onClick={() => { setForm(EMPTY); setShowForm(true) }} className="btn-primary">+ Nuevo cierre</button>
          </div>
        }
      />

      {closures.length === 0 ? (
        <div className="card flex flex-col items-center justify-center py-16 text-center">
          <span className="text-5xl mb-3">📆</span>
          <p className="text-gray-600 font-medium">Sin festivos configurados</p>
          <p className="text-gray-400 text-sm mt-1">Pulsa "Importar festivos Valencia 2026" para añadirlos automáticamente</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {closures.map(c => (
            <div key={c.id} className={`rounded-xl border p-4 ${TYPE_COLORS[c.type] ?? TYPE_COLORS.holiday}`}>
              <div className="flex items-start justify-between mb-1">
                <span className="text-lg">{TYPES[c.type]?.split(' ')[0] ?? '📅'}</span>
                <div className="flex items-center gap-1.5">
                  {c.is_recurring_yearly && (
                    <span className="text-xs bg-white bg-opacity-60 px-1.5 py-0.5 rounded-full font-medium">Anual</span>
                  )}
                  <button onClick={() => setDeleteId(c.id)} className="opacity-40 hover:opacity-100 transition-opacity">🗑️</button>
                </div>
              </div>
              <h3 className="font-semibold text-sm">{c.name}</h3>
              <p className="text-xs opacity-75 mt-0.5">{TYPES[c.type] ?? c.type}</p>
              <p className="text-xs font-medium mt-2">
                {c.date_from === c.date_to ? c.date_from : `${c.date_from} → ${c.date_to}`}
              </p>
            </div>
          ))}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Nuevo cierre">
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Nombre</label>
            <input className="input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              placeholder="Ej: Navidad, Vacaciones verano..." />
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Tipo</label>
            <select className="input" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
              {Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-gray-500 block mb-1">Desde</label>
              <input type="date" className="input" value={form.date_from} onChange={e => setForm(p => ({ ...p, date_from: e.target.value }))} />
            </div>
            <div>
              <label className="text-xs font-medium text-gray-500 block mb-1">Hasta</label>
              <input type="date" className="input" value={form.date_to} onChange={e => setForm(p => ({ ...p, date_to: e.target.value }))} />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="recurring" checked={form.is_recurring_yearly}
              onChange={e => setForm(p => ({ ...p, is_recurring_yearly: e.target.checked }))} />
            <label htmlFor="recurring" className="text-sm text-gray-600">Se repite cada año</label>
          </div>
          <div className="flex gap-3 pt-1">
            <button onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancelar</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">
              {saving ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </div>
      </Modal>

      <Confirm open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={async () => { await deleteClosure(deleteId); reload() }}
        title="Eliminar festivo" message="¿Seguro que quieres eliminar este festivo?" danger />
    </div>
  )
}
