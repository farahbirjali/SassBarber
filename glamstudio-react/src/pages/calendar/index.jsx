import { useEffect, useState } from 'react'
import { useStore } from '../../store'
import { getAppointmentsByDate, getEmployees, getServices, getClients, getStations, createAppointment, confirmAppointment, startAppointment, completeAppointment, cancelAppointment } from '../../api'
import { Modal, StatusBadge, Spinner } from '../../components/ui'
import { format, addDays, subDays, startOfMonth, endOfMonth, eachDayOfInterval, getDay, addMonths, subMonths, startOfWeek } from 'date-fns'
import { es } from 'date-fns/locale'

const HOURS = Array.from({ length: 13 }, (_, i) => i + 8)
const HOUR_H = 56

const STATUS_COLORS = {
  pending:     'bg-yellow-50 border-l-2 border-yellow-400 text-yellow-800',
  confirmed:   'bg-blue-50 border-l-2 border-blue-400 text-blue-800',
  in_progress: 'bg-purple-50 border-l-2 border-purple-400 text-purple-800',
  completed:   'bg-green-50 border-l-2 border-green-400 text-green-800',
  cancelled:   'bg-gray-50 border-l-2 border-gray-300 text-gray-500',
  no_show:     'bg-red-50 border-l-2 border-red-300 text-red-600',
}

function timeToY(time) {
  const [h, m] = time.split(':').map(Number)
  return (h - 8) * HOUR_H + (m / 60) * HOUR_H
}
function calcH(start, end) {
  const [sh, sm] = start.split(':').map(Number)
  const [eh, em] = end.split(':').map(Number)
  return Math.max(((eh * 60 + em) - (sh * 60 + sm)) / 60 * HOUR_H, 24)
}

const EMPTY = { employee_id: '', client_id: '', service_id: '', starts_at: '10:00' }

export default function Calendar() {
  const { currentLocation, calendarDate, setCalendarDate } = useStore()
  const [view, setView] = useState('month')
  const [appointments, setAppointments] = useState([])
  const [employees, setEmployees] = useState([])
  const [stations, setStations] = useState([])
  const [services, setServices] = useState([])
  const [clients, setClients] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [showCreate, setShowCreate] = useState(false)
  const [newAppt, setNewAppt] = useState(EMPTY)
  const [creating, setCreating] = useState(false)
  const [miniDate, setMiniDate] = useState(new Date())

  const date = new Date(calendarDate)
  const todayStr = new Date().toISOString().split('T')[0]

  useEffect(() => {
    if (!currentLocation) return
    setLoading(true)
    Promise.all([
      getAppointmentsByDate(currentLocation.id, calendarDate),
      getEmployees(currentLocation.id),
      getServices(),
      getClients(currentLocation.id),
      getStations(currentLocation.id),
    ]).then(([a, e, s, c, st]) => {
      setAppointments(a.data.data ?? [])
      setEmployees(e.data.data ?? [])
      setServices(s.data.data ?? [])
      setClients(c.data.data ?? [])
      setStations(st.data.data ?? [])
    }).catch(console.error).finally(() => setLoading(false))
  }, [currentLocation, calendarDate])

  const handleAction = async (action, id) => {
    const fns = { confirm: confirmAppointment, start: startAppointment, complete: completeAppointment, cancel: cancelAppointment }
    await fns[action]?.(id).catch(console.error)
    setSelected(null)
    setCalendarDate(calendarDate)
  }

  const handleCreate = async () => {
    if (!newAppt.employee_id || !newAppt.service_id || !newAppt.client_id) return
    setCreating(true)
    const svc = services.find(s => s.id === newAppt.service_id)
    const dur = svc?.duration_minutes ?? 45
    const [h, m] = newAppt.starts_at.split(':').map(Number)
    const end = h * 60 + m + dur
    const endsAt = `${String(Math.floor(end / 60)).padStart(2, '0')}:${String(end % 60).padStart(2, '0')}`
    await createAppointment({
      location_id: currentLocation.id, station_id: stations[0]?.id,
      client_id: newAppt.client_id, employee_id: newAppt.employee_id,
      service_id: newAppt.service_id,
      starts_at: `${calendarDate} ${newAppt.starts_at}:00`,
      ends_at: `${calendarDate} ${endsAt}:00`,
      price: parseFloat(svc?.price ?? 0), discount_amount: 0,
      chair_number: 1, source: 'manual',
    }).catch(console.error)
    setShowCreate(false)
    setNewAppt(EMPTY)
    setCreating(false)
    setCalendarDate(calendarDate)
  }

  const miniStart = startOfMonth(miniDate)
  const miniDays = eachDayOfInterval({ start: miniStart, end: endOfMonth(miniDate) })
  const miniPad = (getDay(miniStart) + 6) % 7

  const monthStart = startOfMonth(date)
  const monthDays = eachDayOfInterval({ start: monthStart, end: endOfMonth(date) })
  const monthPad = (getDay(monthStart) + 6) % 7

  const weekStart = startOfWeek(date, { weekStartsOn: 1 })
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))

  const prevDate = () => {
    if (view === 'day') setCalendarDate(subDays(date, 1).toISOString().split('T')[0])
    else if (view === 'week') setCalendarDate(subDays(date, 7).toISOString().split('T')[0])
    else setCalendarDate(subMonths(date, 1).toISOString().split('T')[0])
  }
  const nextDate = () => {
    if (view === 'day') setCalendarDate(addDays(date, 1).toISOString().split('T')[0])
    else if (view === 'week') setCalendarDate(addDays(date, 7).toISOString().split('T')[0])
    else setCalendarDate(addMonths(date, 1).toISOString().split('T')[0])
  }

  return (
    <div className="flex h-full overflow-hidden">

      {/* Left panel — fixed width */}
      <div className="w-52 flex-shrink-0 border-r border-gray-100 bg-white flex flex-col p-4 overflow-y-auto">

        <button onClick={() => setShowCreate(true)}
          className="w-full mb-5 py-2.5 bg-primary-500 text-white rounded-lg text-sm font-medium hover:bg-primary-600 transition-colors">
          + Nueva Cita
        </button>

        {/* Mini calendar */}
        <div className="mb-5">
          <div className="flex items-center justify-between mb-2">
            <button onClick={() => setMiniDate(subMonths(miniDate, 1))}
              className="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded hover:bg-gray-100">
              ‹
            </button>
            <p className="text-xs font-semibold text-gray-700 capitalize">
              {format(miniDate, 'MMMM yyyy', { locale: es })}
            </p>
            <button onClick={() => setMiniDate(addMonths(miniDate, 1))}
              className="w-6 h-6 flex items-center justify-center text-gray-400 hover:text-gray-600 rounded hover:bg-gray-100">
              ›
            </button>
          </div>
          <div className="grid grid-cols-7">
            {['L','M','X','J','V','S','D'].map(d => (
              <div key={d} className="text-center text-xs text-gray-400 py-1 font-medium">{d}</div>
            ))}
            {Array.from({ length: miniPad }).map((_, i) => <div key={`p${i}`} />)}
            {miniDays.map(day => {
              const ds = day.toISOString().split('T')[0]
              const isToday = ds === todayStr
              const isSel = ds === calendarDate
              return (
                <button key={ds}
                  onClick={() => { setCalendarDate(ds); setMiniDate(day); setView('day') }}
                  className={`text-xs w-7 h-7 rounded-full flex items-center justify-center mx-auto transition-colors font-medium
                    ${isToday ? 'bg-primary-500 text-white' : isSel ? 'bg-gray-200 text-gray-800' : 'text-gray-600 hover:bg-gray-100'}`}>
                  {format(day, 'd')}
                </button>
              )
            })}
          </div>
        </div>

        {/* Employees list */}
        <div>
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Empleados</p>
          {employees.slice(0, 6).map((e, i) => {
            const colors = ['bg-pink-400','bg-blue-400','bg-green-400','bg-purple-400','bg-orange-400','bg-teal-400']
            return (
              <div key={e.id} className="flex items-center gap-2 mb-2">
                <div className={`w-3 h-3 rounded-sm flex-shrink-0 ${colors[i % colors.length]}`} />
                <p className="text-xs text-gray-600 truncate">{e.first_name} {e.last_name}</p>
              </div>
            )
          })}
        </div>
      </div>

      {/* Main calendar */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Toolbar */}
        <div className="flex items-center gap-2 px-4 py-2.5 border-b border-gray-100 bg-white flex-shrink-0">
          <button onClick={() => setCalendarDate(todayStr)}
            className="px-3 py-1.5 border border-gray-200 rounded-lg text-xs font-medium text-gray-600 hover:bg-gray-50">
            Today
          </button>
          <button onClick={prevDate} className="w-7 h-7 flex items-center justify-center text-gray-500 hover:bg-gray-100 rounded-lg text-sm">‹</button>
          <button onClick={nextDate} className="w-7 h-7 flex items-center justify-center text-gray-500 hover:bg-gray-100 rounded-lg text-sm">›</button>
          <h2 className="text-sm font-semibold text-gray-800 capitalize ml-1">
            {view === 'month' ? format(date, 'MMMM yyyy', { locale: es })
             : view === 'week' ? `${format(weekStart, 'd MMM', { locale: es })} — ${format(addDays(weekStart,6), 'd MMM yyyy', { locale: es })}`
             : format(date, "EEEE d 'de' MMMM", { locale: es })}
          </h2>
          <div className="flex-1" />
          <div className="flex border border-gray-200 rounded-lg overflow-hidden">
            {[['month','Mes'],['week','Semana'],['day','Dia']].map(([v,l]) => (
              <button key={v} onClick={() => setView(v)}
                className={`px-3 py-1.5 text-xs font-medium ${view===v ? 'bg-primary-500 text-white' : 'text-gray-600 hover:bg-gray-50'}`}>
                {l}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <div className="flex-1 flex items-center justify-center"><Spinner size="lg" /></div>
        ) : (
          <div className="flex-1 overflow-auto">

            {/* MONTH VIEW */}
            {view === 'month' && (
              <div className="min-h-full">
                <div className="grid grid-cols-7 border-b border-gray-100 bg-gray-50">
                  {['Lun','Mar','Mie','Jue','Vie','Sab','Dom'].map(d => (
                    <div key={d} className="text-center text-xs font-semibold text-gray-500 py-2">{d}</div>
                  ))}
                </div>
                <div className="grid grid-cols-7 flex-1" style={{ gridAutoRows: '120px' }}>
                  {Array.from({ length: monthPad }).map((_, i) => (
                    <div key={`pad${i}`} className="border-r border-b border-gray-50 bg-gray-50" />
                  ))}
                  {monthDays.map(day => {
                    const ds = day.toISOString().split('T')[0]
                    const appts = appointments.filter(a => a.starts_at?.startsWith(ds))
                    const isToday = ds === todayStr
                    return (
                      <div key={ds} onClick={() => { setCalendarDate(ds); setView('day') }}
                        className="border-r border-b border-gray-100 p-2 cursor-pointer hover:bg-gray-50 transition-colors overflow-hidden">
                        <p className={`text-sm font-semibold w-6 h-6 flex items-center justify-center rounded-full mb-1 ${isToday ? 'bg-primary-500 text-white' : 'text-gray-700'}`}>
                          {format(day, 'd')}
                        </p>
                        {appts.slice(0, 2).map(a => {
                          const svc = services.find(s => s.id === a.service_id)
                          return (
                            <div key={a.id} className="text-xs bg-primary-100 text-primary-700 rounded px-1 py-0.5 mb-0.5 truncate">
                              {a.starts_at?.substring(11,16)} {svc?.name ?? ''}
                            </div>
                          )
                        })}
                        {appts.length > 2 && <p className="text-xs text-gray-400">+{appts.length-2} mas</p>}
                      </div>
                    )
                  })}
                </div>
              </div>
            )}

            {/* WEEK VIEW */}
            {view === 'week' && (
              <div className="flex h-full" style={{ minWidth: `${7*120+56}px` }}>
                <div className="w-14 flex-shrink-0 border-r border-gray-100">
                  <div className="h-12 border-b border-gray-100" />
                  {HOURS.map(h => (
                    <div key={h} className="relative border-b border-gray-50" style={{ height: HOUR_H }}>
                      <span className="absolute -top-2 right-2 text-xs text-gray-400">{h}:00</span>
                    </div>
                  ))}
                </div>
                {weekDays.map(day => {
                  const ds = day.toISOString().split('T')[0]
                  const dayAppts = appointments.filter(a => a.starts_at?.startsWith(ds))
                  const isToday = ds === todayStr
                  return (
                    <div key={ds} className="flex-1 border-r border-gray-100 min-w-0">
                      <div onClick={() => { setCalendarDate(ds); setView('day') }}
                        className={`h-12 border-b border-gray-100 flex flex-col items-center justify-center cursor-pointer hover:bg-gray-50 ${isToday ? 'bg-primary-50' : ''}`}>
                        <p className="text-xs text-gray-500 capitalize">{format(day,'EEE',{locale:es})}</p>
                        <p className={`text-sm font-bold w-7 h-7 flex items-center justify-center rounded-full ${isToday ? 'bg-primary-500 text-white' : 'text-gray-800'}`}>
                          {format(day,'d')}
                        </p>
                      </div>
                      <div className="relative" style={{ height: HOURS.length * HOUR_H }}>
                        {HOURS.map(h => <div key={h} className="absolute w-full border-b border-gray-50" style={{ top:(h-8)*HOUR_H, height:HOUR_H }} />)}
                        {dayAppts.map(a => {
                          const st = a.starts_at?.substring(11,16) ?? '09:00'
                          const en = a.ends_at?.substring(11,16) ?? '10:00'
                          const svc = services.find(s => s.id === a.service_id)
                          return (
                            <div key={a.id} onClick={() => setSelected(a)}
                              className={`absolute left-0.5 right-0.5 rounded p-1 cursor-pointer text-xs overflow-hidden ${STATUS_COLORS[a.status]??STATUS_COLORS.pending}`}
                              style={{ top: timeToY(st)+1, height: calcH(st,en)-2 }}>
                              <p className="font-semibold truncate">{st}</p>
                              <p className="truncate">{svc?.name??'—'}</p>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}

            {/* DAY VIEW */}
            {view === 'day' && (
              <div className="flex h-full" style={{ minWidth: `${employees.length*160+56}px` }}>
                <div className="w-14 flex-shrink-0 border-r border-gray-100 sticky left-0 bg-white z-10">
                  <div className="h-12 border-b border-gray-100" />
                  {HOURS.map(h => (
                    <div key={h} className="relative border-b border-gray-50" style={{ height: HOUR_H }}>
                      <span className="absolute -top-2 right-2 text-xs text-gray-400">{h}:00</span>
                    </div>
                  ))}
                </div>
                {employees.map(emp => {
                  const empAppts = appointments.filter(a => a.employee_id === emp.id)
                  return (
                    <div key={emp.id} className="flex-1 min-w-40 border-r border-gray-100">
                      <div className="h-12 border-b border-gray-100 flex items-center justify-center px-2 bg-white sticky top-0 z-10">
                        <div className="flex items-center gap-1.5">
                          <div className="w-6 h-6 rounded-full bg-primary-100 text-primary-600 text-xs font-bold flex items-center justify-center flex-shrink-0">
                            {emp.first_name?.[0]}{emp.last_name?.[0]}
                          </div>
                          <p className="text-xs font-medium text-gray-700 truncate">{emp.first_name} {emp.last_name}</p>
                        </div>
                      </div>
                      <div className="relative" style={{ height: HOURS.length * HOUR_H }}>
                        {HOURS.map(h => <div key={h} className="absolute w-full border-b border-gray-50" style={{ top:(h-8)*HOUR_H, height:HOUR_H }} />)}
                        {empAppts.map(a => {
                          const st = a.starts_at?.substring(11,16) ?? '09:00'
                          const en = a.ends_at?.substring(11,16) ?? '10:00'
                          const svc = services.find(s => s.id === a.service_id)
                          const client = clients.find(c => c.id === a.client_id)
                          return (
                            <div key={a.id} onClick={() => setSelected(a)}
                              className={`absolute left-1 right-1 rounded p-1.5 cursor-pointer hover:shadow-sm transition-shadow overflow-hidden ${STATUS_COLORS[a.status]??STATUS_COLORS.pending}`}
                              style={{ top: timeToY(st)+1, height: calcH(st,en)-2 }}>
                              <p className="text-xs font-bold truncate">{st}</p>
                              <p className="text-xs truncate">{client?`${client.first_name} ${client.last_name}`:'—'}</p>
                              <p className="text-xs truncate opacity-75">{svc?.name??'—'}</p>
                            </div>
                          )
                        })}
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Detail modal */}
      <Modal open={!!selected} onClose={() => setSelected(null)} title="Detalle de cita">
        {selected && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-3 text-sm">
              <div><p className="text-gray-400 text-xs">Inicio</p><p className="font-medium">{selected.starts_at?.substring(0,16)}</p></div>
              <div><p className="text-gray-400 text-xs">Fin</p><p className="font-medium">{selected.ends_at?.substring(0,16)}</p></div>
              <div><p className="text-gray-400 text-xs">Estado</p><StatusBadge status={selected.status} /></div>
              <div><p className="text-gray-400 text-xs">Precio</p><p className="font-medium">{selected.final_price}€</p></div>
            </div>
            <div className="flex flex-wrap gap-2 pt-2 border-t border-gray-100">
              {selected.status === 'pending'     && <button onClick={() => handleAction('confirm',  selected.id)} className="btn-primary text-sm">Confirmar</button>}
              {selected.status === 'confirmed'   && <button onClick={() => handleAction('start',    selected.id)} className="btn-primary text-sm">Iniciar</button>}
              {selected.status === 'in_progress' && <button onClick={() => handleAction('complete', selected.id)} className="btn-primary text-sm">Completar</button>}
              {!['completed','cancelled','no_show'].includes(selected.status) &&
                <button onClick={() => handleAction('cancel', selected.id)} className="px-4 py-2 text-sm border border-red-200 text-red-500 rounded-lg hover:bg-red-50">Cancelar</button>}
            </div>
          </div>
        )}
      </Modal>

      {/* Create modal */}
      <Modal open={showCreate} onClose={() => setShowCreate(false)} title="Nueva cita">
        <div className="space-y-3">
          {[
            ['Cliente', clients.map(c=>({id:c.id,label:`${c.first_name} ${c.last_name}`})), 'client_id'],
            ['Empleado', employees.map(e=>({id:e.id,label:`${e.first_name} ${e.last_name}`})), 'employee_id'],
            ['Servicio', services.map(s=>({id:s.id,label:`${s.name} — ${s.duration_minutes}min — ${s.price}€`})), 'service_id'],
          ].map(([label, options, field]) => (
            <div key={field}>
              <label className="text-xs font-medium text-gray-500 block mb-1">{label}</label>
              <select className="input" value={newAppt[field]} onChange={e => setNewAppt(p=>({...p,[field]:e.target.value}))}>
                <option value="">Seleccionar...</option>
                {options.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
              </select>
            </div>
          ))}
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Hora</label>
            <input type="time" className="input" value={newAppt.starts_at} onChange={e => setNewAppt(p=>({...p,starts_at:e.target.value}))} />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setShowCreate(false)} className="btn-secondary flex-1">Cancelar</button>
            <button onClick={handleCreate} disabled={creating} className="btn-primary flex-1">{creating ? 'Creando...' : 'Crear'}</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
