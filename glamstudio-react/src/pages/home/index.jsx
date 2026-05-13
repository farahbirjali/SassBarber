import { useNavigate } from 'react-router-dom'
import { useStore } from '../../store'
import { logout as apiLogout } from '../../api'

const MODULES = [
  { to: '/calendario', icon: '📅', label: 'Calendario de Citas' },
  { to: '/espera',     icon: '🪑', label: 'Sala de Espera' },
  { to: '/caja',       icon: '💰', label: 'Caja / TPV' },
  { to: '/clientes',   icon: '👥', label: 'Clientes' },
  { to: '/empleados',  icon: '👤', label: 'Empleados' },
  { to: '/servicios',  icon: '✂',  label: 'Servicios' },
  { to: '/productos',  icon: '📦', label: 'Productos' },
  { to: '/ventas',     icon: '🧾', label: 'Ventas' },
  { to: '/facturas',   icon: '📄', label: 'Facturas' },
  { to: '/horarios',   icon: '🕐', label: 'Horarios' },
  { to: '/festivos',   icon: '📆', label: 'Festivos' },
  { to: '/ausencias',  icon: '🏖', label: 'Ausencias' },
  { to: '/coberturas', icon: '🔄', label: 'Coberturas' },
]

export default function Home() {
  const navigate = useNavigate()
  const { user } = useStore()

  const handleLogout = () => {
    apiLogout().finally(() => {
      useStore.getState().logout()
      navigate('/login')
    })
  }

  return (
    <div className="min-h-screen bg-white">
      {/* Top bar */}
      <div className="border-b border-gray-100 px-6 py-3 flex items-center justify-between">
        <div>
          <p className="font-bold text-gray-900">Peluqueria Valencia</p>
          <p className="text-xs text-gray-400">Sistema de gestion</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-500">{user?.name}</span>
          <button onClick={handleLogout} className="text-xs text-gray-400 hover:text-red-500 transition-colors">
            Salir
          </button>
        </div>
      </div>

      {/* Grid */}
      <div className="max-w-4xl mx-auto px-6 py-8">
        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-4 gap-5">
          {MODULES.map(m => (
            <button
              key={m.to}
              onClick={() => navigate(m.to)}
              className="flex flex-col items-center justify-center p-6 bg-white border border-gray-100 rounded-2xl hover:border-gray-300 hover:shadow-sm transition-all group"
            >
              <span className="text-4xl mb-3">{m.icon}</span>
              <p className="text-xs font-medium text-gray-700 text-center leading-tight">{m.label}</p>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
