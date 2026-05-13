import { useEffect, useState } from 'react'
import { useStore } from '../../store'
import { getQueue, getStations, getServices, addToQueue, callNext, assignSeat, markServed, markDone, removeFromQueue, getClients, getAppointments } from '../../api'
import { Modal, Spinner, PageHeader } from '../../components/ui'

function playBeep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)()
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.connect(gain); gain.connect(ctx.destination)
    osc.type = 'sine'; osc.frequency.value = 880
    gain.gain.setValueAtTime(0.3, ctx.currentTime)
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.5)
    osc.start(); osc.stop(ctx.currentTime + 0.5)
  } catch (e) { console.log(e) }
}

const STATUS_CFG = {
  waiting: { label: 'Esperando',   dot: 'bg-yellow-400', border: 'border-l-yellow-400' },
  called:  { label: 'Llamado',     dot: 'bg-blue-400',   border: 'border-l-blue-400' },
  seated:  { label: 'Sentado',     dot: 'bg-indigo-400', border: 'border-l-indigo-400' },
  serving: { label: 'En progreso', dot: 'bg-purple-500', border: 'border-l-purple-500' },
  done:    { label: 'Completado',  dot: 'bg-green-500',  border: 'border-l-green-500' },
  left:    { label: 'Se fue',      dot: 'bg-gray-400',   border: 'border-l-gray-300' },
}

export default function Queue() {
  const { currentLocation } = useStore()
  const [queue, setQueue] = useState([])
  const [stations, setStations] = useState([])
  const [clients, setClients] = useState([])
  const [services, setServices] = useState([])
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm] = useState({ client_id: '', station_id: '', chair_number: '' })
  const prevIds = useState([])[0]

  const load = () => {
    if (!currentLocation) return
    Promise.all([
      getQueue(currentLocation.id),
      getStations(currentLocation.id),
      getClients(currentLocation.id),
      getServices(),
      getAppointments(currentLocation.id),
    ]).then(([q, s, c, sv, a]) => {
      const newQueue = q.data.data ?? []
      newQueue.forEach(entry => { if (!prevIds.includes(entry.id)) playBeep() })
      prevIds.length = 0
      newQueue.forEach(e => prevIds.push(e.id))
      setQueue(newQueue)
      setStations(s.data.data ?? [])
      setClients(c.data.data ?? [])
      setServices(sv.data.data ?? [])
      setAppointments(a.data.data ?? [])
    }).catch(console.error).finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    const interval = setInterval(load, 15000)
    return () => clearInterval(interval)
  }, [currentLocation])

  const act = async (fn, id, extra) => { await fn(id, extra).catch(console.error); load() }

  const handleAdd = async () => {
    if (!form.client_id || !form.station_id) return
    await addToQueue({
      location_id: currentLocation.id,
      station_id: form.station_id,
      client_id: form.client_id,
      chair_number: form.chair_number ? parseInt(form.chair_number) : null,
    }).catch(console.error)
    setShowAdd(false)
    setForm({ client_id: '', station_id: '', chair_number: '' })
    load()
  }

  const clientName = id => {
    const c = clients.find(c => c.id === id)
    return c ? `${c.first_name} ${c.last_name}` : '—'
  }

  const clientService = clientId => {
    const appt = appointments.find(a => a.client_id === clientId && ['in_progress','confirmed'].includes(a.status))
    return appt ? services.find(s => s.id === appt.service_id) : null
  }

  const active = queue.filter(q => !['done','left'].includes(q.status))
  const done   = queue.filter(q => ['done','left'].includes(q.status))

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <PageHeader
        title="Sala de Espera"
        subtitle={`${active.length} cliente${active.length !== 1 ? 's' : ''} activos`}
        action={<button onClick={() => setShowAdd(true)} className="btn-primary">Añadir cliente</button>}
      />

      {/* Call next */}
      <div className="flex flex-wrap gap-2 mb-6">
        {stations.map(s => (
          <button key={s.id} onClick={() => act(callNext, s.id)}
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 hover:bg-gray-50 transition-colors">
            Llamar siguiente — {s.name}
          </button>
        ))}
      </div>

      {active.length === 0 ? (
        <div className="border border-gray-100 rounded-xl py-16 text-center">
          <p className="text-gray-400 text-sm">Sala de espera vacia</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 mb-8">
          {active.map((entry, i) => {
            const cfg = STATUS_CFG[entry.status] ?? STATUS_CFG.waiting
            const svc = clientService(entry.client_id)
            return (
              <div key={entry.id} className={`bg-white rounded-xl border border-gray-100 border-l-4 ${cfg.border} shadow-sm p-4`}>
                <div className="flex items-center justify-between mb-3">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-bold text-gray-600">
                    {i + 1}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <div className={`w-2 h-2 rounded-full ${cfg.dot}`} />
                    <span className="text-xs font-medium text-gray-600">{cfg.label}</span>
                  </div>
                </div>

                <p className="font-semibold text-gray-900 text-sm">{clientName(entry.client_id)}</p>
                <p className="text-xs text-gray-400 mt-0.5">{stations.find(s => s.id === entry.station_id)?.name ?? '—'}</p>
                {entry.chair_number && <p className="text-xs text-gray-400">Silla #{entry.chair_number}</p>}
                <p className="text-xs text-gray-400 mt-1">Llego: {entry.arrived_at?.substring(11, 16)}</p>

                {svc && (
                  <div className="mt-2 bg-gray-50 rounded-lg px-2 py-1.5">
                    <p className="text-xs text-gray-600">Servicio: <span className="font-medium">{svc.name}</span></p>
                  </div>
                )}
                {entry.status === 'done' && (
                  <div className="mt-2 bg-green-50 rounded-lg px-2 py-1.5">
                    <p className="text-xs text-green-700 font-medium">Completado</p>
                  </div>
                )}

                <div className="flex flex-wrap gap-1 mt-3 pt-3 border-t border-gray-100">
                  {entry.status === 'waiting' && (
                    <button onClick={() => act(assignSeat, entry.id, { chair_number: entry.chair_number })}
                      className="text-xs px-2 py-1 border border-gray-200 rounded text-gray-600 hover:bg-gray-50">
                      Sentar
                    </button>
                  )}
                  {['seated','called'].includes(entry.status) && (
                    <button onClick={() => act(markServed, entry.id)}
                      className="text-xs px-2 py-1 bg-purple-500 text-white rounded hover:bg-purple-600">
                      En progreso
                    </button>
                  )}
                  {entry.status === 'serving' && (
                    <button onClick={() => act(markDone, entry.id)}
                      className="text-xs px-2 py-1 bg-green-500 text-white rounded hover:bg-green-600">
                      Completar
                    </button>
                  )}
                  <button onClick={() => act(removeFromQueue, entry.id)}
                    className="text-xs px-2 py-1 border border-red-100 rounded text-red-500 hover:bg-red-50">
                    Quitar
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {done.length > 0 && (
        <div>
          <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Atendidos hoy ({done.length})</h3>
          <div className="border border-gray-100 rounded-xl divide-y divide-gray-50">
            {done.slice(0, 5).map(entry => (
              <div key={entry.id} className="flex items-center gap-3 px-4 py-3">
                <p className="text-sm text-gray-700 flex-1">{clientName(entry.client_id)}</p>
                <p className="text-xs text-gray-400">{entry.arrived_at?.substring(11, 16)}</p>
                <span className="text-xs text-green-600 font-medium">Completado</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <Modal open={showAdd} onClose={() => setShowAdd(false)} title="Añadir cliente">
        <div className="space-y-3">
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Cliente</label>
            <select className="input" value={form.client_id} onChange={e => setForm(p => ({ ...p, client_id: e.target.value }))}>
              <option value="">Seleccionar...</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.first_name} {c.last_name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Puesto</label>
            <select className="input" value={form.station_id} onChange={e => setForm(p => ({ ...p, station_id: e.target.value }))}>
              <option value="">Seleccionar...</option>
              {stations.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Silla (opcional)</label>
            <input type="number" min="1" max="8" className="input" placeholder="N silla"
              value={form.chair_number} onChange={e => setForm(p => ({ ...p, chair_number: e.target.value }))} />
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setShowAdd(false)} className="btn-secondary flex-1">Cancelar</button>
            <button onClick={handleAdd} className="btn-primary flex-1">Añadir</button>
          </div>
        </div>
      </Modal>
    </div>
  )
}
