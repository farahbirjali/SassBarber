import { useEffect, useState, useCallback } from 'react'
import { useStore } from '../../store'
import { getSales, refundSale } from '../../api'
import { PageHeader, Spinner, Empty, Confirm } from '../../components/ui'

const PAYMENT_ICONS = { cash: '💵', card: '💳', bizum: '📱', transfer: '🏦', mixed: '🔀' }

export default function Sales() {
  const { currentLocation } = useStore()
  const [sales, setSales] = useState([])
  const [loading, setLoading] = useState(true)
  const [refundId, setRefundId] = useState(null)

  const load = useCallback(async () => {
    if (!currentLocation) return
    setLoading(true)
    try { const r = await getSales(currentLocation.id); setSales(r.data.data ?? []) } catch {}
    setLoading(false)
  }, [currentLocation])

  useEffect(() => { load() }, [load])

  const totalRevenue = sales.filter(s => s.status === 'completed').reduce((sum, s) => sum + parseFloat(s.total || 0), 0)

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  return (
    <div>
      <PageHeader title="Ventas" subtitle={`${sales.length} ventas registradas`} />

      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="card p-4">
          <p className="text-2xl font-bold text-gray-900">{sales.length}</p>
          <p className="text-sm text-gray-500">Total ventas</p>
        </div>
        <div className="card p-4">
          <p className="text-2xl font-bold text-green-600">{totalRevenue.toFixed(2)}€</p>
          <p className="text-sm text-gray-500">Ingresos totales</p>
        </div>
        <div className="card p-4">
          <p className="text-2xl font-bold text-gray-900">{sales.length > 0 ? (totalRevenue / sales.length).toFixed(2) : '0.00'}€</p>
          <p className="text-sm text-gray-500">Ticket medio</p>
        </div>
      </div>

      {sales.length === 0 ? <Empty icon="🧾" title="Sin ventas" /> : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                <th className="text-left px-4 py-3">Nº Venta</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Fecha</th>
                <th className="text-left px-4 py-3 hidden lg:table-cell">Pago</th>
                <th className="text-right px-4 py-3">Total</th>
                <th className="text-left px-4 py-3">Estado</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {sales.map(s => (
                <tr key={s.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-gray-700">{s.sale_number}</td>
                  <td className="px-4 py-3 hidden md:table-cell text-gray-500">{s.created_at?.substring(0, 16)}</td>
                  <td className="px-4 py-3 hidden lg:table-cell">
                    <span className="flex items-center gap-1">{PAYMENT_ICONS[s.payment_method] ?? '💰'} <span className="text-gray-500 capitalize">{s.payment_method}</span></span>
                  </td>
                  <td className="px-4 py-3 text-right font-bold text-gray-900">{parseFloat(s.total).toFixed(2)}€</td>
                  <td className="px-4 py-3">
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${s.status === 'completed' ? 'bg-green-100 text-green-700' : s.status === 'refunded' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-600'}`}>
                      {s.status === 'completed' ? 'Completada' : s.status === 'refunded' ? 'Reembolsada' : s.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    {s.status === 'completed' && (
                      <button onClick={() => setRefundId(s.id)} className="text-xs text-red-500 hover:text-red-700 font-medium">Reembolsar</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Confirm open={!!refundId} onClose={() => setRefundId(null)}
        onConfirm={async () => { await refundSale(refundId); load() }}
        title="Reembolsar venta" message="¿Seguro que quieres reembolsar esta venta? Se restaurará el stock de productos." danger />
    </div>
  )
}
