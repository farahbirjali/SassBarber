import { useEffect, useState } from 'react'
import { useStore } from '../../store'
import { getEmployees, createEmployee, updateEmployee, deleteEmployee, getAppointmentsByClient } from '../../api'
import { Modal, PageHeader, Spinner, Confirm, Empty } from '../../components/ui'

const ROLES = ['manager','stylist','colorist','nail_tech','masseur','makeup_artist','receptionist']
const ROLE_LABELS = { manager: 'Gerente', stylist: 'Estilista', colorist: 'Colorista', nail_tech: 'Manicura', masseur: 'Masajista', makeup_artist: 'Maquilladora', receptionist: 'Recepcionista' }
const STATION_TYPES = ['haircut_blowout','leg_head_massage','full_body_massage','nails','makeup']
const STATION_LABELS = { haircut_blowout: 'Corte/Peinado', leg_head_massage: 'Masaje', full_body_massage: 'Masaje corporal', nails: 'Uñas', makeup: 'Maquillaje' }
const EMPTY_FORM = { first_name: '', last_name: '', role: 'stylist', dni: '', phone: '', email: '', salary: '', station_types: [], note: '' }

export default function Employees() {
  const { currentLocation } = useStore()
  const [employees, setEmployees] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editEmp, setEditEmp] = useState(null)
  const [form, setForm] = useState(EMPTY_FORM)
  const [deleteId, setDeleteId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [profile, setProfile] = useState(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!currentLocation) return
    getEmployees(currentLocation.id)
      .then(r => setEmployees(r.data.data ?? []))
      .catch(() => setEmployees([]))
      .finally(() => setLoading(false))
  }, [currentLocation, tick])

  const reload = () => setTick(t => t + 1)

  const openCreate = () => { setEditEmp(null); setForm(EMPTY_FORM); setShowForm(true) }
  const openEdit = e => { setEditEmp(e); setForm({ ...EMPTY_FORM, ...e, station_types: e.station_types ?? [] }); setShowForm(true) }

  const toggleStationType = type => {
    setForm(p => ({
      ...p,
      station_types: p.station_types.includes(type)
        ? p.station_types.filter(t => t !== type)
        : [...p.station_types, type]
    }))
  }

  const handleSave = async () => {
    if (!form.first_name || !form.last_name) return
    setSaving(true)
    try {
      const payload = { ...form, location_id: currentLocation.id, salary: form.salary ? parseFloat(form.salary) : null }
      if (editEmp) await updateEmployee(editEmp.id, payload)
      else await createEmployee(payload)
      setShowForm(false)
      reload()
    } catch (e) { console.error(e) }
    setSaving(false)
  }

  const ROLE_COLORS = {
    manager: 'bg-purple-100 text-purple-700',
    stylist: 'bg-pink-100 text-pink-700',
    colorist: 'bg-rose-100 text-rose-700',
    nail_tech: 'bg-orange-100 text-orange-700',
    masseur: 'bg-blue-100 text-blue-700',
    makeup_artist: 'bg-fuchsia-100 text-fuchsia-700',
    receptionist: 'bg-gray-100 text-gray-700',
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  return (
    <div>
      <PageHeader title="Empleados" subtitle={`${employees.length} empleados`}
        action={<button onClick={openCreate} className="btn-primary">+ Nuevo empleado</button>} />

      {employees.length === 0 ? <Empty icon="💇" title="Sin empleados" /> : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {employees.map(emp => (
            <div key={emp.id} onClick={() => setProfile(emp)}
              className="card p-4 cursor-pointer hover:shadow-md transition-shadow hover:border-primary-200">
              <div className="flex items-start justify-between mb-3">
                <div className="w-12 h-12 rounded-xl bg-primary-100 text-primary-600 flex items-center justify-center text-lg font-bold">
                  {emp.first_name?.[0]}{emp.last_name?.[0]}
                </div>
                <div className="flex gap-1" onClick={e => e.stopPropagation()}>
                  <button onClick={() => openEdit(emp)} className="p-1 text-gray-400 hover:text-blue-500">✏️</button>
                  <button onClick={() => setDeleteId(emp.id)} className="p-1 text-gray-400 hover:text-red-500">🗑️</button>
                </div>
              </div>
              <h3 className="font-semibold text-gray-900">{emp.first_name} {emp.last_name}</h3>
              <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${ROLE_COLORS[emp.role] ?? 'bg-gray-100 text-gray-600'}`}>
                {ROLE_LABELS[emp.role] ?? emp.role}
              </span>
              {emp.phone && <p className="text-xs text-gray-400 mt-2">📞 {emp.phone}</p>}
              {emp.email && <p className="text-xs text-gray-400">✉️ {emp.email}</p>}
              <div className="flex flex-wrap gap-1 mt-2">
                {(emp.station_types ?? []).map(t => (
                  <span key={t} className="text-xs bg-pink-50 text-pink-600 px-1.5 py-0.5 rounded-full">{STATION_LABELS[t] ?? t}</span>
                ))}
              </div>
              <div className={`mt-2 flex items-center gap-1 text-xs font-medium ${emp.is_active ? 'text-green-600' : 'text-gray-400'}`}>
                <div className={`w-1.5 h-1.5 rounded-full ${emp.is_active ? 'bg-green-500' : 'bg-gray-400'}`} />
                {emp.is_active ? 'Activo' : 'Inactivo'}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Employee Profile Modal */}
      <Modal open={!!profile} onClose={() => setProfile(null)} title="Perfil del empleado" size="lg">
        {profile && (
          <div className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-2xl bg-primary-100 text-primary-600 flex items-center justify-center text-2xl font-bold">
                {profile.first_name?.[0]}{profile.last_name?.[0]}
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">{profile.first_name} {profile.last_name}</h3>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${ROLE_COLORS[profile.role] ?? 'bg-gray-100 text-gray-600'}`}>
                  {ROLE_LABELS[profile.role] ?? profile.role}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              {profile.phone && <div><p className="text-xs text-gray-400">Teléfono</p><p className="font-medium">{profile.phone}</p></div>}
              {profile.email && <div><p className="text-xs text-gray-400">Email</p><p className="font-medium">{profile.email}</p></div>}
              {profile.dni   && <div><p className="text-xs text-gray-400">DNI</p><p className="font-medium">{profile.dni}</p></div>}
              {profile.salary && <div><p className="text-xs text-gray-400">Salario</p><p className="font-medium">{profile.salary}€/mes</p></div>}
            </div>

            <div>
              <p className="text-xs text-gray-400 mb-2">Puestos que atiende</p>
              <div className="flex flex-wrap gap-2">
                {(profile.station_types ?? []).length === 0
                  ? <p className="text-sm text-gray-400">Sin puestos asignados</p>
                  : (profile.station_types ?? []).map(t => (
                    <span key={t} className="text-sm bg-pink-50 text-pink-700 px-3 py-1 rounded-full border border-pink-200">
                      {STATION_LABELS[t] ?? t}
                    </span>
                  ))}
              </div>
            </div>

            {profile.note && (
              <div className="bg-gray-50 rounded-xl p-3">
                <p className="text-xs text-gray-400 mb-1">Nota</p>
                <p className="text-sm text-gray-700">{profile.note}</p>
              </div>
            )}

            <div className="flex gap-3 pt-2 border-t border-gray-100">
              <button onClick={() => { setProfile(null); openEdit(profile) }} className="btn-secondary flex-1">✏️ Editar</button>
              <button onClick={() => setProfile(null)} className="btn-primary flex-1">Cerrar</button>
            </div>
          </div>
        )}
      </Modal>

      {/* Create/Edit */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title={editEmp ? 'Editar empleado' : 'Nuevo empleado'} size="lg">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            {[['first_name','Nombre'],['last_name','Apellidos'],['dni','DNI'],['phone','Teléfono'],['email','Email'],['salary','Salario (€)']].map(([key, label]) => (
              <div key={key}>
                <label className="text-xs font-medium text-gray-500 block mb-1">{label}</label>
                <input className="input" value={form[key] ?? ''} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} />
              </div>
            ))}
            <div className="col-span-2">
              <label className="text-xs font-medium text-gray-500 block mb-1">Rol</label>
              <select className="input" value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}>
                {ROLES.map(r => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-2">Puestos que atiende</label>
            <div className="flex flex-wrap gap-2">
              {STATION_TYPES.map(t => (
                <button key={t} type="button" onClick={() => toggleStationType(t)}
                  className={`text-xs px-3 py-1.5 rounded-full border font-medium transition-colors ${form.station_types?.includes(t) ? 'bg-primary-500 text-white border-primary-500' : 'bg-white text-gray-600 border-gray-200 hover:border-primary-300'}`}>
                  {STATION_LABELS[t]}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Nota</label>
            <textarea className="input h-16 resize-none" value={form.note ?? ''} onChange={e => setForm(p => ({ ...p, note: e.target.value }))} />
          </div>
          <div className="flex gap-3">
            <button onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancelar</button>
            <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">{saving ? 'Guardando...' : 'Guardar'}</button>
          </div>
        </div>
      </Modal>

      <Confirm open={!!deleteId} onClose={() => setDeleteId(null)}
        onConfirm={async () => { await deleteEmployee(deleteId); reload() }}
        title="Eliminar empleado" message="¿Seguro que quieres eliminar este empleado?" danger />
    </div>
  )
}
