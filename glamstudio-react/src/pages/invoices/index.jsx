import { useEffect, useState } from 'react'
import { useStore } from '../../store'
import { getInvoices, payInvoice, voidInvoice } from '../../api'
import { PageHeader, Spinner, Empty } from '../../components/ui'

const STATUS_CFG = {
  paid:  { label: 'COBRADA',   cls: 'bg-green-500 text-white' },
  draft: { label: 'PENDIENTE', cls: 'bg-yellow-400 text-white' },
  void:  { label: 'ANULADA',   cls: 'bg-red-500 text-white' },
}

export default function Invoices() {
  const { currentLocation } = useStore()
  const [invoices, setInvoices] = useState([])
  const [loading, setLoading] = useState(true)
  const [payModal, setPayModal] = useState(null)
  const [payMethod, setPayMethod] = useState('card')
  const [filterStatus, setFilterStatus] = useState('all')
  const [filterType, setFilterType] = useState('all')
  const [filterYear, setFilterYear] = useState('2026')
  const [search, setSearch] = useState('')
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!currentLocation) return
    getInvoices(currentLocation.id)
      .then(r => setInvoices(r.data.data ?? []))
      .catch(() => setInvoices([]))
      .finally(() => setLoading(false))
  }, [currentLocation, tick])

  const reload = () => setTick(t => t + 1)

  const handlePay = async () => {
    await payInvoice(payModal.id, { payment_method: payMethod }).catch(console.error)
    setPayModal(null)
    reload()
  }

  const printInvoice = inv => {
    const w = window.open('', '_blank')
    w.document.write(`<html><head><title>Factura ${inv.invoice_number}</title>
    <style>body{font-family:Arial,sans-serif;padding:30px;max-width:500px;margin:0 auto}
    h1{color:#E8547A;text-align:center}table{width:100%;border-collapse:collapse;margin:15px 0}
    th{background:#F8B4C8;padding:8px;text-align:left;font-size:12px}td{border-bottom:1px solid #eee;padding:8px;font-size:12px}
    .total{font-size:18px;font-weight:bold;text-align:right;color:#E8547A;margin-top:10px}
    .footer{text-align:center;margin-top:20px;font-size:11px;color:#999}
    </style></head><body>
    <h1>Peluqueria Valencia</h1>
    <p style="text-align:center">${inv.invoice_number} &bull; ${inv.issue_date}</p>
    <table><tr><th>Descripcion</th><th>Cant</th><th>Precio</th><th>Total</th></tr>
    ${(inv.lines??[]).map(l=>`<tr><td>${l.description}</td><td>${l.quantity}</td><td>${parseFloat(l.unit_price).toFixed(2)}€</td><td>${parseFloat(l.total).toFixed(2)}€</td></tr>`).join('')}
    </table>
    <div class="total">Base: ${parseFloat(inv.subtotal).toFixed(2)}€<br>IVA (${inv.tax_rate}%): ${parseFloat(inv.tax_amount).toFixed(2)}€<br>TOTAL: ${parseFloat(inv.total).toFixed(2)}€</div>
    <p style="text-align:right">Pago: ${inv.payment_method??'—'}</p>
    <div class="footer">Gracias por su visita</div>
    </body></html>`)
    w.document.close()
    w.print()
  }

  const filtered = invoices.filter(inv => {
    if (filterStatus !== 'all' && inv.status !== filterStatus) return false
    if (search && !inv.invoice_number?.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  const paid    = invoices.filter(i => i.status === 'paid')
  const pending = invoices.filter(i => i.status === 'draft')
  const voided  = invoices.filter(i => i.status === 'void')

  const totalPaid    = paid.reduce((s,i) => s + parseFloat(i.total||0), 0)
  const totalPending = pending.reduce((s,i) => s + parseFloat(i.total||0), 0)
  const taxTotal     = invoices.filter(i=>i.status==='paid').reduce((s,i) => s + parseFloat(i.tax_amount||0), 0)
  const baseTotal    = invoices.filter(i=>i.status==='paid').reduce((s,i) => s + parseFloat(i.subtotal||0), 0)

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  return (
    <div>
      {/* Title + tabs */}
      <div className="flex items-center justify-between mb-4">
        <h1 className="text-2xl font-bold text-gray-900">Facturas</h1>
        <button onClick={() => {}} className="px-4 py-2 bg-green-500 text-white rounded-lg text-sm font-medium hover:bg-green-600">
          + Nuevo ingreso
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-0 border-b border-gray-200 mb-4">
        {['Ingresos', 'Gestionar periodicos', 'Validar periodicos'].map((t, i) => (
          <button key={t} className={`px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${i===0 ? 'border-green-500 text-green-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
            {t}
          </button>
        ))}
      </div>

      {/* Filters row */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 text-gray-600 focus:outline-none">
          <option>Todos los tipos</option>
        </select>
        <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 text-gray-600 focus:outline-none"
          value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
          <option value="all">Todos los estados</option>
          <option value="paid">Cobradas</option>
          <option value="draft">Pendientes</option>
          <option value="void">Anuladas</option>
        </select>
        <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 text-gray-600 focus:outline-none">
          <option>Todos los metodos</option>
          <option>Tarjeta</option>
          <option>Efectivo</option>
          <option>Bizum</option>
        </select>
        <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 text-gray-600 focus:outline-none">
          <option>Todas las actividades</option>
        </select>
        <div className="flex-1" />
        <span className="text-sm text-gray-400">Buscar por</span>
        <input className="border border-gray-200 rounded-lg px-3 py-1.5 text-sm w-48 focus:outline-none focus:ring-2 focus:ring-pink-300"
          placeholder="Minimo 3 caracteres..."
          value={search} onChange={e => setSearch(e.target.value)} />
      </div>

      {/* Year + period */}
      <div className="flex items-center gap-2 mb-4">
        <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 text-gray-600 focus:outline-none">
          <option>2026</option><option>2025</option>
        </select>
        <select className="text-sm border border-gray-200 rounded-lg px-3 py-1.5 text-gray-600 focus:outline-none">
          <option>Todo el año</option>
          <option>T1</option><option>T2</option><option>T3</option><option>T4</option>
        </select>
      </div>

      {/* Summary stats - like photo 1 */}
      <div className="card p-4 mb-4">
        <div className="flex items-center gap-2 mb-3">
          <button className="text-xs text-gray-500 border border-gray-200 rounded px-2 py-1 hover:bg-gray-50">Ocultar el resumen</button>
          <button className="text-xs bg-green-500 text-white rounded px-2 py-1">Estado de cobro</button>
          <button className="text-xs text-gray-500 border border-gray-200 rounded px-2 py-1 hover:bg-gray-50">Evolucion</button>
        </div>
        <div className="grid grid-cols-4 gap-4">
          <div>
            <p className="text-xs text-gray-400">IVA devengado</p>
            <p className="text-lg font-bold text-gray-900">{taxTotal.toFixed(2)} €</p>
            <p className="text-xs text-gray-400 mt-1">Retencion</p>
            <p className="text-sm font-semibold text-gray-600">0.00 €</p>
          </div>
          <div>
            <p className="text-xs text-gray-400">Base</p>
            <p className="text-lg font-bold text-gray-900">{baseTotal.toFixed(2)} €</p>
            <p className="text-xs text-gray-400 mt-1">Total</p>
            <p className="text-sm font-semibold text-gray-600">{totalPaid.toFixed(2)} €</p>
          </div>
          <div>
            <p className="text-xs font-semibold text-green-600">Pagado</p>
            <p className="text-xl font-bold text-gray-900">{totalPaid.toFixed(2)} €</p>
            <div className="w-full h-2 bg-gray-100 rounded-full mt-2">
              <div className="h-2 bg-green-500 rounded-full" style={{ width: invoices.length ? `${(paid.length/invoices.length)*100}%` : '0%' }} />
            </div>
            <p className="text-xs text-gray-400 mt-1">{invoices.length ? Math.round((paid.length/invoices.length)*100) : 0}%</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <div>
              <p className="text-xs font-semibold text-orange-500">Pendiente</p>
              <p className="text-lg font-bold text-gray-900">{totalPending.toFixed(2)} €</p>
            </div>
            <div>
              <p className="text-xs font-semibold text-red-500">Vencido</p>
              <p className="text-lg font-bold text-gray-900">0.00 €</p>
            </div>
            <div className="col-span-2">
              <div className="w-full h-2 bg-gray-100 rounded-full">
                <div className="h-2 bg-orange-400 rounded-full" style={{ width: invoices.length ? `${(pending.length/invoices.length)*100}%` : '0%' }} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Results count */}
      <p className="text-sm text-gray-500 mb-3">Mostrando 1 - {Math.min(filtered.length,20)} de {filtered.length} resultados</p>

      {/* Table - exactly like photo 1 */}
      {filtered.length === 0 ? <Empty icon="📄" title="Sin facturas" /> : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="w-8 px-3 py-3"><input type="checkbox" /></th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-gray-500 uppercase">Estado</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-gray-500 uppercase">Numero</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-gray-500 uppercase hidden md:table-cell">Contacto</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-gray-500 uppercase hidden lg:table-cell">Emision</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-gray-500 uppercase hidden lg:table-cell">Vencimiento</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-gray-500 uppercase hidden xl:table-cell">Pago</th>
                <th className="text-left px-3 py-3 text-xs font-semibold text-gray-500 uppercase hidden xl:table-cell">Concepto</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-gray-500 uppercase">Base</th>
                <th className="text-right px-3 py-3 text-xs font-semibold text-gray-500 uppercase">Total</th>
                <th className="px-3 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(inv => {
                const cfg = STATUS_CFG[inv.status] ?? STATUS_CFG.draft
                return (
                  <tr key={inv.id} className="hover:bg-gray-50">
                    <td className="px-3 py-3"><input type="checkbox" /></td>
                    <td className="px-3 py-3">
                      <span className={`text-xs font-bold px-2 py-0.5 rounded ${cfg.cls}`}>{cfg.label}</span>
                    </td>
                    <td className="px-3 py-3">
                      <span className="text-blue-600 text-xs hover:underline cursor-pointer">{inv.invoice_number}</span>
                    </td>
                    <td className="px-3 py-3 hidden md:table-cell text-gray-600 text-xs">Cliente</td>
                    <td className="px-3 py-3 hidden lg:table-cell text-gray-500 text-xs">{inv.issue_date}</td>
                    <td className="px-3 py-3 hidden lg:table-cell text-gray-500 text-xs">{inv.issue_date}</td>
                    <td className="px-3 py-3 hidden xl:table-cell text-gray-500 text-xs capitalize">{inv.payment_method ?? '—'}</td>
                    <td className="px-3 py-3 hidden xl:table-cell text-gray-600 text-xs max-w-32 truncate">
                      {(inv.lines??[])[0]?.description ?? 'Servicio'}
                    </td>
                    <td className="px-3 py-3 text-right text-gray-700 font-medium text-xs">{parseFloat(inv.subtotal).toFixed(2)}</td>
                    <td className="px-3 py-3 text-right font-bold text-gray-900 text-xs">{parseFloat(inv.total).toFixed(2)}</td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-1">
                        <button onClick={() => printInvoice(inv)} className="text-gray-400 hover:text-gray-600 text-base" title="Imprimir">⊞</button>
                        {inv.status === 'draft' && (
                          <button onClick={() => setPayModal(inv)} className="text-xs text-green-600 hover:text-green-700 font-medium">Cobrar</button>
                        )}
                        <button className="text-gray-300 hover:text-gray-500 text-lg leading-none">⋮</button>
                      </div>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Pay modal */}
      {payModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setPayModal(null)} />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-sm shadow-2xl">
            <h3 className="font-bold text-gray-900 mb-1">Cobrar factura</h3>
            <p className="text-xs text-gray-400 mb-3">{payModal.invoice_number}</p>
            <p className="text-3xl font-bold text-pink-500 mb-4">{parseFloat(payModal.total).toFixed(2)}€</p>
            <div className="grid grid-cols-2 gap-2 mb-4">
              {[['card','Tarjeta'],['cash','Efectivo'],['bizum','Bizum'],['transfer','Transferencia']].map(([m,l]) => (
                <button key={m} onClick={() => setPayMethod(m)}
                  className={`py-2 rounded-lg text-sm font-medium border ${payMethod===m ? 'bg-pink-500 text-white border-pink-500' : 'bg-white text-gray-600 border-gray-200'}`}>
                  {l}
                </button>
              ))}
            </div>
            <div className="flex gap-3">
              <button onClick={() => setPayModal(null)} className="btn-secondary flex-1">Cancelar</button>
              <button onClick={handlePay} className="btn-primary flex-1">Cobrar</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
