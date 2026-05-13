import { useEffect, useState, useCallback } from 'react'
import { useStore } from '../../store'
import { getCoverages, createCoverage, assignCoverage, cancelCoverage, getEmployees } from '../../api'
import { PageHeader, Spinner, Empty, Modal } from '../../components/ui'

const STATUS = { pending: { label: 'Pendiente', cls: 'bg-yellow-100 text-yellow-700' }, assigned: { label: 'Asignada', cls: 'bg-blue-100 text-blue-700' }, completed: { label: 'Completada', cls: 'bg-green-100 text-green-700' }, cancelled: { label: 'Cancelada', cls: 'bg-gray-100 text-gray-500' } }

export default function Coverages() {
  const { currentLocation } = useStore()
  const [coverages, setCoverages] = useState([])
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ absent_employee_id: '', coverage_date: '', covering_employee_id: '', notes: '' })
  const [assignModal, setAssignModal] = useState(null)
  const [assignEmp, setAssignEmp] = useState('')
  const [saving, setSaving] = useState(false)
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])

  const load = useCallback(async () => {
    if (!currentLocation) return
    setLoading(true)
    try {
      const [c, e] = await Promise.all([getCoverages(currentLocation.id, date), getEmployees(currentLocation.id)])
      setCoverages(c.data.data ?? [])
      setEmployees(e.data.data ?? [])
    } catch {}
    setLoading(false)
  }, [currentLocation, date])

  useEffect(() => { load() }, [load])

  const empName = (id) => {
    const e = employees.find(e => e.id === id)
    return e ? `${e.first_name} ${e.last_name}` : '—'
  }

  const handleSave = async () => {
    if (!form.absent_employee_id || !form.coverage_date) return
    setSaving(true)
    try {
      await createCoverage({ ...form, location_id: currentLocation.id })
      setShowForm(false)
      load()
    } catch (e) { console.error(e) }
    setSaving(false)
  }

  const handleAssign = async () => {
    if (!assignEmp) return
    try { await assignCoverage(assignModal.id, { covering_employee_id: assignEmp }); setAssignModal(null); load() } catch {}
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  return (
    <div>
      <PageHeader title="Coberturas" subtitle="Gestión de sustituciones por ausencia"
        action={<button onClick={() => setShowForm(true)} className="btn-primary">+ Nueva cobertura</button>} />

      <div className="flex items-center gap-3 mb-4">
        <label className="text-sm font-medium text-gray-600">Fecha:</label>
        <input type="date" className="input w-44" value={date} onChange={e => setDate(e.target.value)} />
      </div>

      {coverages.length === 0 ? <Empty icon="🔄" title="Sin coberturas para esta fecha" /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {coverages.map(c => {
            const st = STATUS[c.status] ?? STATUS.pending
            return (
              <div key={c.id} className="card p-4">
                <div className="flex items-start justify-between mb-3">
                  <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${st.cls}`}>{st.label}</span>
                  {c.status !== 'cancelled' && c.status !== 'completed' && (
                    <button onClick={() => cancelCoverage(c.id).then(load)} className="text-xs text-gray-400 hover:text-red-500 font-medium">Cancelar</button>
                  )}
                </div>
                <div className="space-y-2 text-sm">
                  <div><p className="text-xs text-gray-400">Ausente</p><p className="font-semibold text-gray-900">{empName(c.absent_employee_id)}</p></div>
                  <div><p className="text-xs text-gray-400">Sustituto</p>
                    {c.covering_employee_id
                      ? <p className="font-medium text-gray-700">{empName(c.covering_employee_id)}</p>
                      : <button onClick={() => { setAssignModal(c); setAssignEmp('') }} className="text-xs text-primary-500 hover:text-primary-600 font-medium">+ Asignar sustituto</button>}
                  </div>
                  <p className="text-xs text-gray-400">{c.coverage_date}</p>
                  {c.notes && <p className="text-xs text-gray-500 bg-gray-50 rounded p-2">{c.notes}</p>}
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={showForm} onClose={() => setShowForm(false)} title="Nueva cobertura">
        <div className="space-y-3">
          <div><label className="text-xs font-medium text-gray-500 block mb-1">Empleado ausente</label>
            <select className="input" value={form.absent_employee_id} onChange={e => setForm(p => ({ ...p, absent_employee_id: e.target.value }))}>
              <option value="">Seleccionar...</option>
              {employees.map(e => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
            </select></div>
          <div><label className="text-xs font-medium text-gray-500 block mb-1">Fecha</label>
            <input type="date" className="input" value={form.coverage_date} onChange={e => setForm(p => ({ ...p, coverage_date: e.target.value }))} /></div>
          <div><label className="text-xs font-medium text-gray-500 block mb-1">Sustituto (opcional)</label>
            <select className="input" value={form.covering_employee_id} onChange={e => setForm(p => ({ ...p, covering_employee_id: e.target.value }))}>
              <option value="">Sin asignar aún</option>
              {employees.map(e => <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>)}
            </select></div>
          <div><label className="text-xs font-medium text-gray-500 block mb-1">Notas</label>
            <textarea className="input h-16 resize-none" value={form.notes} onChange={e => setForm(p => ({ ...p, notes: e.target.value }))} /></div>
          <div className="flex gap-3">
            <button onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancelar</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">{saving ? 'Guardando...' : 'Guardar'}</button>
          </div>
        </div>
      </Modal>

      <Modal open={!!assignModal} onClose={() => setAssignModal(null)} title="Asignar sustituto" size="sm">
        <div className="space-y-3">
          <select className="input" value={assignEmp} onChange={e => setAssignEmp(e.target.value)}>
            <option value="">Seleccionar empleado...</option>
            {employees.filter(e => e.id !== assignModal?.absent_employee_id).map(e => (
              <option key={e.id} value={e.id}>{e.first_name} {e.last_name}</option>
            ))}
          </select>
          <div className="flex gap-3">
            <button onClick={() => setAssignModal(null)} className="btn-secondary flex-1">Cancelar</button>
            <button onClick={handleAssign} className="btn-primary flex-1">Asignar</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
