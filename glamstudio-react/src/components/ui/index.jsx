export function Spinner({ size = 'md' }) {
  const s = { sm: 'h-4 w-4', md: 'h-7 w-7', lg: 'h-10 w-10' }[size]
  return <div className={`${s} animate-spin rounded-full border-2 border-gray-200 border-t-primary-500`} />
}

export function Modal({ open, onClose, title, children, size = 'md' }) {
  if (!open) return null
  const widths = { sm: 'max-w-sm', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className={`relative bg-white rounded-xl shadow-xl w-full ${widths[size]} max-h-[90vh] overflow-y-auto`}>
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <h2 className="text-sm font-semibold text-gray-900">{title}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">&times;</button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  )
}

const STATUS_MAP = {
  pending:    { label: 'Pendiente',    cls: 'badge-pending' },
  confirmed:  { label: 'Confirmada',   cls: 'badge-confirmed' },
  in_progress:{ label: 'En progreso',  cls: 'badge-progress' },
  completed:  { label: 'Completada',   cls: 'badge-completed' },
  cancelled:  { label: 'Cancelada',    cls: 'badge-cancelled' },
  no_show:    { label: 'No presentado',cls: 'badge-noshow' },
  waiting:    { label: 'Esperando',    cls: 'badge-pending' },
  seated:     { label: 'Sentado',      cls: 'badge-confirmed' },
  serving:    { label: 'En progreso',  cls: 'badge-progress' },
  done:       { label: 'Completado',   cls: 'badge-completed' },
  paid:       { label: 'Cobrada',      cls: 'badge-completed' },
  draft:      { label: 'Pendiente',    cls: 'badge-pending' },
  void:       { label: 'Anulada',      cls: 'badge-cancelled' },
}

export function StatusBadge({ status }) {
  const m = STATUS_MAP[status] ?? { label: status, cls: 'badge-pending' }
  return <span className={m.cls}>{m.label}</span>
}

export function Empty({ icon = '', title = 'Sin datos', subtitle = '' }) {
  return (
    <div className="flex flex-col items-center justify-center py-16 text-center">
      {icon && <span className="text-4xl mb-3">{icon}</span>}
      <p className="text-gray-500 font-medium">{title}</p>
      {subtitle && <p className="text-gray-400 text-sm mt-1">{subtitle}</p>}
    </div>
  )
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="flex items-start justify-between mb-5">
      <div>
        <h1 className="text-lg font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="text-sm text-gray-400 mt-0.5">{subtitle}</p>}
      </div>
      {action && <div>{action}</div>}
    </div>
  )
}

export function Confirm({ open, onClose, onConfirm, title, message, danger = false }) {
  if (!open) return null
  return (
    <Modal open={open} onClose={onClose} title={title} size="sm">
      <p className="text-sm text-gray-600 mb-5">{message}</p>
      <div className="flex gap-3 justify-end">
        <button onClick={onClose} className="btn-secondary text-sm">Cancelar</button>
        <button
          onClick={() => { onConfirm(); onClose() }}
          className={`px-4 py-2 rounded-lg text-sm font-medium text-white transition-colors ${danger ? 'bg-red-500 hover:bg-red-600' : 'bg-primary-500 hover:bg-primary-600'}`}
        >
          Confirmar
        </button>
      </div>
    </Modal>
  )
}

export function TierBadge({ tier }) {
  const map = {
    new:      { label: 'Nuevo',   cls: 'bg-gray-100 text-gray-600' },
    bronze:   { label: 'Bronce',  cls: 'bg-orange-100 text-orange-700' },
    silver:   { label: 'Plata',   cls: 'bg-gray-200 text-gray-700' },
    gold:     { label: 'Oro',     cls: 'bg-yellow-100 text-yellow-700' },
    platinum: { label: 'Platino', cls: 'bg-purple-100 text-purple-700' },
  }
  const m = map[tier] ?? map.new
  return <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${m.cls}`}>{m.label}</span>
}
