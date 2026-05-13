import { useEffect, useState } from 'react'
import { useStore } from '../../store'
import { getAppointmentsByDate, getQueue, getSales } from '../../api'
import { StatusBadge, Spinner } from '../../components/ui'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'

export default function Dashboard() {
  const { currentLocation } = useStore()
  const [appointments, setAppointments] = useState([])
  const [queue, setQueue] = useState([])
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(true)
  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    if (!currentLocation) return
    Promise.allSettled([
      getAppointmentsByDate(currentLocation.id, today),
      getQueue(currentLocation.id),
      getSales(currentLocation.id),
    ]).then(([a, q, s]) => {
      setAppointments(a.value?.data?.data ?? [])
      setQueue(q.value?.data?.data ?? [])
      setSales(s.value?.data?.data ?? [])
    }).finally(() => setLoading(false))
  }, [currentLocation, today])

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  const dateLabel = format(new Date(), "EEEE, d 'de' MMMM 'de' yyyy", { locale: es })
  const todaySales = sales.filter(s => s.created_at?.startsWith(today))
  const revenue = todaySales.reduce((sum, s) => sum + parseFloat(s.total || 0), 0)
  const waiting = queue.filter(q => ['waiting','seated','called'].includes(q.status))
  const completed = appointments.filter(a => a.status === 'completed')

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-xl font-bold text-gray-900 capitalize">{dateLabel}</h1>
        <p className="text-sm text-gray-400 mt-0.5">{currentLocation?.name}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {[
          { icon: '📅', label: 'Citas hoy', value: appointments.length, color: 'bg-blue-50 text-blue-600' },
          { icon: '✅', label: 'Completadas', value: completed.length, color: 'bg-green-50 text-green-600' },
          { icon: '💰', label: 'Ingresos', value: `${revenue.toFixed(2)}€`, color: 'bg-primary-50 text-primary-600' },
          { icon: '🪑', label: 'En espera', value: waiting.length, color: 'bg-orange-50 text-orange-600' },
        ].map(s => (
          <div key={s.label} className="card p-4 flex items-center gap-3">
            <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-2xl ${s.color}`}>{s.icon}</div>
            <div>
              <p className="text-xl font-bold text-gray-900">{s.value}</p>
              <p className="text-xs text-gray-400">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <div className="px-5 py-4 border-b border-pink-50 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">📅 Citas de hoy</h2>
            <span className="text-xs text-gray-400">{appointments.length} total</span>
          </div>
          <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
            {appointments.length === 0 ? (
              <p className="text-center text-gray-400 text-sm py-8">Sin citas hoy</p>
            ) : appointments.map(a => (
              <div key={a.id} className="flex items-center gap-3 px-5 py-3">
                <div className="w-2 h-2 rounded-full bg-primary-400 flex-shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">{a.starts_at?.substring(11,16)} — {a.ends_at?.substring(11,16)}</p>
                </div>
                <StatusBadge status={a.status} />
              </div>
            ))}
          </div>
        </div>

        <div className="card">
          <div className="px-5 py-4 border-b border-pink-50 flex items-center justify-between">
            <h2 className="font-semibold text-gray-900">🪑 Sala de espera</h2>
            <span className="text-xs text-gray-400">{waiting.length} esperando</span>
          </div>
          <div className="divide-y divide-gray-50 max-h-80 overflow-y-auto">
            {queue.length === 0 ? (
              <p className="text-center text-gray-400 text-sm py-8">Sala vacía</p>
            ) : queue.slice(0,8).map((q, i) => (
              <div key={q.id} className="flex items-center gap-3 px-5 py-3">
                <div className="w-7 h-7 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center text-xs font-bold">{i+1}</div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">Llegó: {q.arrived_at?.substring(11,16)}</p>
                  <p className="text-xs text-gray-400">Silla {q.chair_number ?? '—'}</p>
                </div>
                <StatusBadge status={q.status} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
