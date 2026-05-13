import { useEffect, useState } from 'react'
import { useStore } from '../../store'
import { getBusinessHours, setBusinessHours } from '../../api'
import { PageHeader, Spinner } from '../../components/ui'

const DAYS = ['', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo']

const DEFAULT_SCHEDULE = [1,2,3,4,5,6,7].map(d => ({
  day: d,
  slots: d <= 5 ? [{ open: '09:00', close: '14:00' }, { open: '16:00', close: '20:00' }]
       : d === 6 ? [{ open: '09:00', close: '15:00' }]
       : []
}))

function normalizeSchedule(raw) {
  if (!raw) return DEFAULT_SCHEDULE
  return [1,2,3,4,5,6,7].map(d => {
    const slots = raw[d] ?? raw[String(d)] ?? []
    return {
      day: d,
      slots: Array.isArray(slots) ? slots : []
    }
  })
}

export default function Schedule() {
  const { currentLocation } = useStore()
  const [schedule, setSchedule] = useState(DEFAULT_SCHEDULE)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!currentLocation) return
    setLoading(true)
    getBusinessHours(currentLocation.id)
      .then(r => {
        const data = r.data.data
        setSchedule(normalizeSchedule(data?.schedule))
      })
      .catch(() => setSchedule(DEFAULT_SCHEDULE))
      .finally(() => setLoading(false))
  }, [currentLocation])

  const updateSlot = (dayIdx, slotIdx, field, value) => {
    setSchedule(prev => prev.map((d, di) =>
      di !== dayIdx ? d : {
        ...d,
        slots: d.slots.map((s, si) => si !== slotIdx ? s : { ...s, [field]: value })
      }
    ))
  }

  const addSlot = dayIdx => {
    setSchedule(prev => prev.map((d, di) =>
      di !== dayIdx ? d : { ...d, slots: [...d.slots, { open: '09:00', close: '14:00' }] }
    ))
  }

  const removeSlot = (dayIdx, slotIdx) => {
    setSchedule(prev => prev.map((d, di) =>
      di !== dayIdx ? d : { ...d, slots: d.slots.filter((_, si) => si !== slotIdx) }
    ))
  }

  const toggleDay = dayIdx => {
    setSchedule(prev => prev.map((d, di) =>
      di !== dayIdx ? d : { ...d, slots: d.slots.length > 0 ? [] : [{ open: '09:00', close: '18:00' }] }
    ))
  }

  const handleSave = async () => {
    if (!currentLocation) return
    setSaving(true)
    await setBusinessHours({ location_id: currentLocation.id, schedule }).catch(console.error)
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  return (
    <div>
      <PageHeader
        title="Horario del Local"
        subtitle="Configura los horarios de apertura"
        action={
          <button onClick={handleSave} disabled={saving}
            className={`btn-primary ${saved ? 'bg-green-500 hover:bg-green-600' : ''}`}>
            {saved ? '✓ Guardado' : saving ? 'Guardando...' : 'Guardar cambios'}
          </button>
        }
      />
      <div className="card divide-y divide-gray-50">
        {schedule.map((dayData, dayIdx) => (
          <div key={dayData.day} className="px-6 py-4 flex items-start gap-6">
            <div className="flex items-center gap-3 w-36 flex-shrink-0">
              <button onClick={() => toggleDay(dayIdx)}
                className={`relative w-11 h-6 rounded-full transition-colors ${dayData.slots.length > 0 ? 'bg-primary-500' : 'bg-gray-200'}`}>
                <span className={`absolute top-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${dayData.slots.length > 0 ? 'left-5' : 'left-0.5'}`} />
              </button>
              <span className="text-sm font-medium text-gray-700">{DAYS[dayData.day]}</span>
            </div>
            {dayData.slots.length === 0 ? (
              <span className="text-sm text-gray-400 py-1">Cerrado</span>
            ) : (
              <div className="flex-1 space-y-2">
                {dayData.slots.map((slot, slotIdx) => (
                  <div key={slotIdx} className="flex items-center gap-2">
                    <input type="time" value={slot.open ?? '09:00'}
                      onChange={e => updateSlot(dayIdx, slotIdx, 'open', e.target.value)}
                      className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                    <span className="text-gray-400">—</span>
                    <input type="time" value={slot.close ?? '18:00'}
                      onChange={e => updateSlot(dayIdx, slotIdx, 'close', e.target.value)}
                      className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary-300" />
                    <button onClick={() => removeSlot(dayIdx, slotIdx)} className="text-gray-300 hover:text-red-400 text-lg">×</button>
                  </div>
                ))}
                {dayData.slots.length < 2 && (
                  <button onClick={() => addSlot(dayIdx)} className="text-xs text-primary-500 hover:text-primary-600 font-medium">+ Añadir tramo</button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
