import { useNavigate, useLocation } from 'react-router-dom'
import { useEffect } from 'react'
import { useStore } from '../../store'
import { logout as apiLogout, getLocations } from '../../api'

let locationsFetched = false

const PAGE_TITLES = {
  '/calendario': 'Calendario',
  '/espera':     'Sala de Espera',
  '/caja':       'Caja / TPV',
  '/clientes':   'Clientes',
  '/empleados':  'Empleados',
  '/servicios':  'Servicios',
  '/productos':  'Productos',
  '/ventas':     'Ventas',
  '/facturas':   'Facturas',
  '/horarios':   'Horarios',
  '/festivos':   'Festivos',
  '/ausencias':  'Ausencias',
  '/coberturas': 'Coberturas',
}

export default function Layout({ children }) {
  const navigate = useNavigate()
  const location = useLocation()
  const { currentLocation, locations, user } = useStore()

  useEffect(() => {
    if (locationsFetched) return
    locationsFetched = true
    getLocations()
      .then(r => useStore.getState().setLocations(r.data.data || []))
      .catch(() => useStore.getState().setLocations([]))
  }, [])

  const handleLogout = () => {
    apiLogout().finally(() => {
      useStore.getState().logout()
      navigate('/login')
    })
  }

  return (
    <div className="flex flex-col h-screen bg-white overflow-hidden">

      {/* Top bar only — no sidebar */}
      <header className="h-12 bg-white border-b border-gray-100 flex items-center px-4 gap-3 flex-shrink-0">
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-900 transition-colors"
        >
          ← Menu
        </button>

        <span className="text-gray-200">|</span>

        <h1 className="text-sm font-semibold text-gray-800">
          {PAGE_TITLES[location.pathname] ?? ''}
        </h1>

        <div className="flex-1" />

        <select
          value={currentLocation?.id ?? ''}
          onChange={e => {
            const loc = locations.find(l => l.id === e.target.value)
            if (loc) useStore.getState().setCurrentLocation(loc)
          }}
          className="text-xs border border-gray-200 rounded-lg px-2 py-1.5 text-gray-600 focus:outline-none bg-white"
        >
          {locations.map(l => (
            <option key={l.id} value={l.id}>{l.name}</option>
          ))}
        </select>

        <span className="text-xs text-gray-500 hidden sm:block">{user?.name}</span>

        <button
          onClick={handleLogout}
          className="text-xs text-gray-400 hover:text-red-500 transition-colors"
        >
          Salir
        </button>
      </header>

      {/* Page content */}
      <main className="flex-1 overflow-auto">
        {children}
      </main>
    </div>
  )
}
