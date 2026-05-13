import { useEffect, useState, useCallback } from 'react'
import { useStore } from '../../store'
import { getAbsences, createAbsence, approveAbsence, rejectAbsence, deleteAbsence, getEmployees } from '../../api'
import { PageHeader, Spinner, Empty, Confirm, Modal } from '../../components/ui'

const TYPES = { vacation: '🏖️ Vacaciones', sick_leave: '🤒 Baja médica', personal_day: '👤 Día personal', public_holiday: '🎉 Festivo', unpaid_leave: '💸 Sin sueldo', training: '📚 Formación', no_show: '❌ No presentado' }
const STATUS_COLORS = { pending: 'bg-yellow-100 text-yellow-700', approved: 'bg-green-100 text-green-700', rejected: 'bg-red-100 text-red-700', active: 'bg-blue-100 text-blue-700' }
const STATUS_LABELS = { pending: 'Pendiente', approved: 'Aprobada', rejected: 'Rechazada', active: 'Activa' }

export default function Absences() {
  const { currentLocation } = useStore()
  const [absences, setAbsences] = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ employee_id: '', type: 'vacation', date_from: '', date_to: '', reason: '', auto_approve: false })
  const [deleteId, setDeleteId] = useState(null)
  const [saving, setSaving] = useState(false)

  const load = useCallback(async () => {
    if (!currentLocation) return
    setLoading(true)
    try {
      const [a, e] = await Promise.all([getAbsences(currentLocation.id), getEmployees(currentLocation.id)])
      setAbsences(a.data.data ?? [])
      setEmployees(e.data.data ?? [])
    } catch {}
    setLoading(false)
  }, [currentLocation])

  useEffect(() => { load() }, [load])

  const empName = (id) => {
    const e = employees.find(e => e.id === id)
    return e ? `${e.first_name} ${e.last_name}` : id?.substring(0, 8) + '...'
  }

  const handleSave = async () => {
    if (!form.employee_id || !form.date_from || !form.date_to) return
    setSaving(true)
    try {
      await createAbsence({ ...form, location_id: currentLocation.id })
      setShowForm(false)
      load()
    } catch (e) { console.error(e) }
    setSaving(false)
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  return (
    <div>
      <PageHeader title="Ausencias" subtitle="Gestión de vacaciones y bajas"
        action={<button onClick={() => setShowForm(true)} className="btn-primary">+ Nueva ausencia</button>} />

      {absences.length === 0 ? <Empty icon="🏖️" title="Sin ausencias registradas" /> : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                <th className="text-left px-4 py-3">Empleado</th>
                <th className="text-left px-4 py-3">Tipo</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Fechas</th>
                <th className="text-left px-4 py-3 hidden lg:table-cell">Días</th>
                <th className="text-left px-4 py-3">Estado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {absences.map(a => (
                <tr key={a.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium text-gray-900">{empName(a.employee_id)}</td>
                  <td className="px-4 py-3 text-gray-500">{TYPES[a.type] ?? a.type}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-gray-500 text-xs">{a.date_from} → {a.date_to}</td>
                  <td className="px-4 py-3 hidden lg:table-cell text-gray-500">{a.days_count ?? '—'}</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[a.status] ?? ''}`}>{STATUS_LABELS[a.status] ?? a.status}</span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-2">
                      {a.status === 'pending' && <>
                        <button onClick={() => approveAbsence(a.id, { approved_by: 'manager' }).then(load)} className="text-xs text-green-600 hover:text-green-700 font-medium">Aprobar</button>
                        <button onClick={() => rejectAbsence(a.id).then(load)} className="text-xs text-red-500 hover:text-red-700 font-medium">Rechazar</button>
                      </>}
                      <button onClick={() => setDeleteId(a.id)} className="text-gray-300 hover:text-red-400">🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Registrar ausencia" size="lg">
        <div className="space-y-3">
          <div><label className="text-xs font-medium text-gray-500 block mb-1">Empleado</label>
            <select className="input" value={form.employee_id} onChange={e => setForm(p => ({ ...p, employee_id: e.target.value }))}>
              <option value="">Seleccionar...</option>
              {employees.map(e => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
            </select></div>
          <div><label className="text-xs font-medium text-gray-500 block mb-1">Tipo</label>
            <select className="input" value={form.type} onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
              {Object.entries(TYPES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-xs font-medium text-gray-500 block mb-1">Desde</label>
              <input type="date" className="input" value={form.date_from} onChange={e => setForm(p => ({ ...p, date_from: e.target.value }))} /></div>
            <div><label className="text-xs font-medium text-gray-500 block mb-1">Hasta</label>
              <input type="date" className="input" value={form.date_to} onChange={e => setForm(p => ({ ...p, date_to: e.target.value }))} /></div>
          </div>
          <div><label className="text-xs font-medium text-gray-500 block mb-1">Motivo</label>
            <textarea className="input h-16 resize-none" value={form.reason} onChange={e => setForm(p => ({ ...p, reason: e.target.value }))} /></div>
          <div className="flex items-center gap-2">
            <input type="checkbox" id="auto_approve" checked={form.auto_approve} onChange={e => setForm(p => ({ ...p, auto_approve: e.target.checked }))} />
            <label htmlFor="auto_approve" className="text-sm text-gray-600">Aprobar automáticamente</label>
          </div>
          <div className="flex gap-3 pt-1">
            <button onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancelar</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">{saving ? 'Guardando...' : 'Guardar'}</button>
          </div>
        </div>
      </Modal>

      <Confirm open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={async () => { await deleteAbsence(deleteId); load() }}
        title="Eliminar ausencia" message="¿Seguro?" danger />
    </div>
  )
}
