import { useEffect, useState } from 'react'
import { useStore } from '../../store'
import { getProducts, createInvoice, getClients, getServices, getAppointments, searchClients } from '../../api'

const CATS = { all: 'Todo', hair: 'Cabello', skin: 'Piel', nails: 'Unas', drinks: 'Bebidas', food: 'Comida', other: 'Otros' }

export default function POS() {
  const { currentLocation } = useStore()
  const [products, setProducts] = useState([])
  const [services, setServices] = useState([])
  const [appointments, setAppointments] = useState([])
  const [clients, setClients] = useState([])
  const [cart, setCart] = useState([])
  const [payment, setPayment] = useState('card')
  const [discount, setDiscount] = useState(0)
  const [processing, setProcessing] = useState(false)
  const [success, setSuccess] = useState(null)
  const [tab, setTab] = useState('products')
  const [search, setSearch] = useState('')
  const [numpad, setNumpad] = useState('')
  const [client, setClient] = useState(null)
  const [clientSearch, setClientSearch] = useState('')
  const [clientResults, setClientResults] = useState([])
  const [cat, setCat] = useState('all')

  useEffect(() => {
    if (!currentLocation) return
    Promise.all([getProducts(), getServices(), getClients(currentLocation.id), getAppointments(currentLocation.id)])
      .then(([p, s, c, a]) => {
        setProducts(p.data.data ?? [])
        setServices(s.data.data ?? [])
        setClients(c.data.data ?? [])
        setAppointments((a.data.data ?? []).filter(x => ['confirmed','in_progress'].includes(x.status)))
      })
  }, [currentLocation])

  const filtered = tab === 'services' ? services
    : (cat === 'all' ? products : products.filter(p => p.category === cat))
      .filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()))

  const addItem = item => {
    setCart(prev => {
      const ex = prev.find(i => i.id === item.id && i.type === item.type)
      if (ex) return prev.map(i => i.id===item.id&&i.type===item.type ? {...i,qty:i.qty+1} : i)
      return [...prev, { ...item, qty: 1 }]
    })
  }

  const removeItem = id => setCart(prev => prev.filter(i => i.id !== id))
  const updateQty = (id, type, d) => {
    setCart(prev => prev.map(i => i.id===id&&i.type===type ? {...i,qty:Math.max(0,i.qty+d)} : i).filter(i=>i.qty>0))
  }

  const subtotal = cart.reduce((s, i) => s + parseFloat(i.price)*i.qty, 0)
  const discAmt = subtotal * (discount/100)
  const tax = (subtotal - discAmt) * 0.21
  const total = subtotal - discAmt + tax

  const handleCharge = async (method) => {
    if (cart.length === 0) return
    setProcessing(true)
    const pm = method ?? payment
    try {
      const r = await createInvoice({
        location_id: currentLocation.id,
        client_id: client?.id ?? null,
        subtotal: subtotal.toFixed(2),
        discount_amount: discAmt.toFixed(2),
        tax_rate: 21,
        payment_method: pm,
        lines: cart.map(i => ({
          description: i.name, quantity: i.qty,
          unit_price: parseFloat(i.price), total: parseFloat(i.price)*i.qty,
        })),
      })
      setSuccess(r.data.data)
      setCart([])
      setClient(null)
      setClientSearch('')
      setDiscount(0)
      setNumpad('')
    } catch (e) { console.error(e) }
    setProcessing(false)
  }

  const handleClientSearch = async q => {
    setClientSearch(q)
    if (!q || q.length < 2) { setClientResults([]); return }
    const r = await searchClients(currentLocation.id, q).catch(() => ({ data: { data: [] } }))
    setClientResults(r.data.data ?? [])
  }

  const printTicket = inv => {
    const w = window.open('', '_blank')
    w.document.write(`<html><head><title>Ticket</title>
    <style>body{font-family:monospace;padding:20px;max-width:300px;margin:0 auto}
    h2{text-align:center;font-size:14px}
    .line{display:flex;justify-content:space-between;font-size:12px;margin:3px 0}
    .total{font-size:16px;font-weight:bold;border-top:1px solid #000;margin-top:8px;padding-top:8px}
    hr{border:1px dashed #999;margin:8px 0}
    </style></head><body>
    <h2>PELUQUERIA VALENCIA</h2>
    <p style="text-align:center;font-size:11px">${new Date().toLocaleDateString('es-ES')} ${new Date().toLocaleTimeString('es-ES')}</p>
    <hr>
    ${(inv.lines??[]).map(l=>`<div class="line"><span>${l.quantity}x ${l.description}</span><span>${parseFloat(l.total).toFixed(2)}€</span></div>`).join('')}
    <hr>
    <div class="line total"><span>TOTAL</span><span>${parseFloat(inv.total).toFixed(2)}€</span></div>
    <p style="text-align:center;margin-top:15px;font-size:11px">Gracias por su visita</p>
    </body></html>`)
    w.document.close()
    w.print()
  }

  return (
    <div className="flex h-full overflow-hidden bg-white">

      {/* LEFT — ticket + numpad */}
      <div className="w-64 flex-shrink-0 border-r border-gray-200 flex flex-col bg-white">

        {/* Info header */}
        <div className="px-3 py-2 bg-gray-100 border-b border-gray-200 flex-shrink-0">
          <div className="flex justify-between text-xs text-gray-600">
            <span>{new Date().toLocaleDateString('es-ES')}</span>
            <span>{new Date().toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'})}</span>
          </div>
          <div className="flex justify-between text-xs mt-0.5">
            <span className="font-medium text-gray-800">{client?.first_name ?? 'Cliente'}</span>
            <span className="text-gray-500">General</span>
          </div>
        </div>

        {/* Ticket header */}
        <div className="px-3 py-1.5 border-b border-gray-200 flex-shrink-0">
          <div className="grid grid-cols-12 text-xs font-semibold text-gray-500">
            <span className="col-span-1">Ud</span>
            <span className="col-span-8">Producto</span>
            <span className="col-span-3 text-right">Total</span>
          </div>
        </div>

        {/* Cart */}
        <div className="flex-1 overflow-y-auto">
          {cart.length === 0 ? (
            <p className="text-center text-gray-400 text-xs mt-6 px-3">Carrito vacio</p>
          ) : (
            cart.map(item => (
              <div key={`${item.id}-${item.type}`}
                className="grid grid-cols-12 gap-1 px-3 py-2 border-b border-gray-50 text-xs hover:bg-gray-50 cursor-pointer"
                onClick={() => removeItem(item.id)}>
                <span className="col-span-1 font-semibold text-gray-700">{item.qty}</span>
                <span className="col-span-8 text-gray-700 truncate">{item.name}</span>
                <span className="col-span-3 text-right font-medium text-gray-900">
                  {(parseFloat(item.price)*item.qty).toFixed(2)}
                </span>
                <span className="col-span-9 text-gray-400 text-xs">{parseFloat(item.price).toFixed(2)} c/u</span>
              </div>
            ))
          )}
        </div>

        {/* Total */}
        <div className="px-3 py-2 border-t border-gray-200 flex-shrink-0 bg-gray-50">
          <div className="flex justify-between text-sm font-bold text-gray-900">
            <span>Total:</span>
            <span>{total.toFixed(2)} €</span>
          </div>
          {discount > 0 && (
            <div className="flex justify-between text-xs text-gray-500">
              <span>Descuento {discount}%:</span>
              <span>-{discAmt.toFixed(2)} €</span>
            </div>
          )}
        </div>

        {/* Numpad input */}
        <div className="px-2 pt-2 flex-shrink-0">
          <input value={numpad} onChange={e => setNumpad(e.target.value)} readOnly
            className="w-full border border-gray-300 rounded px-2 py-1 text-sm text-right mb-2 bg-white" placeholder="0" />
          <div className="grid grid-cols-4 gap-1">
            {[
              ['7','8','9','Dto%'],
              ['4','5','6','Dto€'],
              ['1','2','3','Can'],
              ['.','0','CLR','Prec'],
            ].map((row, ri) => row.map((k, ki) => (
              <button key={`${ri}-${ki}`}
                onClick={() => {
                  if (k === 'CLR') setNumpad('')
                  else if (k === 'Can') { setCart([]); setNumpad('') }
                  else if (k === 'Dto%') setDiscount(parseFloat(numpad) || 0)
                  else setNumpad(prev => prev + k)
                }}
                className={`py-2 rounded text-xs font-semibold transition-colors
                  ${['Dto%','Dto€'].includes(k) ? 'bg-orange-500 text-white hover:bg-orange-600' :
                    k === 'Can' ? 'bg-red-500 text-white hover:bg-red-600' :
                    ['CLR','Prec'].includes(k) ? 'bg-gray-400 text-white hover:bg-gray-500' :
                    'bg-primary-500 text-white hover:bg-primary-600'}`}>
                {k}
              </button>
            )))}
          </div>
        </div>

        {/* Action buttons */}
        <div className="grid grid-cols-2 gap-1 p-2 flex-shrink-0">
          <button onClick={() => handleCharge('cash')} disabled={processing}
            className="py-2 bg-purple-600 text-white rounded text-xs font-medium hover:bg-purple-700 disabled:opacity-50 leading-tight">
            Cobrar<br/>Efectivo
          </button>
          <button onClick={() => handleCharge(payment)} disabled={processing}
            className="py-2 bg-purple-600 text-white rounded text-xs font-medium hover:bg-purple-700 disabled:opacity-50">
            {processing ? '...' : 'Cobrar'}
          </button>
          <button onClick={() => cart.length && removeItem(cart[cart.length-1].id)}
            className="py-2 bg-gray-300 text-gray-700 rounded text-xs font-medium hover:bg-gray-400 leading-tight">
            Borrar<br/>linea
          </button>
          <button className="py-2 bg-gray-300 text-gray-700 rounded text-xs font-medium hover:bg-gray-400 leading-tight">
            Abrir<br/>Cajon
          </button>
        </div>
      </div>

      {/* RIGHT — products */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">

        {/* Tabs + client search */}
        <div className="flex items-center border-b border-gray-200 flex-shrink-0 bg-white px-3">
          <div className="flex">
            <button onClick={() => setTab('products')}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${tab==='products' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              Productos
            </button>
            <button onClick={() => setTab('services')}
              className={`px-4 py-3 text-sm font-medium border-b-2 transition-colors ${tab==='services' ? 'border-primary-500 text-primary-600' : 'border-transparent text-gray-500 hover:text-gray-700'}`}>
              Servicios / Citas
            </button>
          </div>
          <div className="flex-1" />
          <div className="relative">
            <input className="border border-gray-200 rounded-lg px-3 py-1.5 text-xs w-44 focus:outline-none"
              placeholder="Buscar cliente..." value={clientSearch} onChange={e => handleClientSearch(e.target.value)} />
            {clientResults.length > 0 && (
              <div className="absolute right-0 top-9 bg-white border border-gray-200 rounded-lg shadow-lg z-20 w-52 max-h-40 overflow-y-auto">
                {clientResults.map(c => (
                  <button key={c.id} onClick={() => { setClient(c); setClientSearch(`${c.first_name} ${c.last_name}`); setClientResults([]) }}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-gray-50">
                    {c.first_name} {c.last_name}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Category filter */}
        {tab === 'products' && (
          <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-100 flex-shrink-0 overflow-x-auto">
            {Object.entries(CATS).map(([k,v]) => (
              <button key={k} onClick={() => setCat(k)}
                className={`flex-shrink-0 px-3 py-1 rounded-lg text-xs font-medium transition-colors ${cat===k ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
                {v}
              </button>
            ))}
          </div>
        )}

        {/* Table header */}
        <div className="flex-shrink-0">
          <div className="grid grid-cols-12 gap-2 px-4 py-2 bg-blue-500 text-white text-xs font-semibold">
            <span className="col-span-5">Producto</span>
            <span className="col-span-4">Familia</span>
            <span className="col-span-3 text-right">Precio</span>
          </div>
          {/* Search */}
          <div className="flex items-center gap-2 px-4 py-2 border-b border-gray-100 bg-gray-50">
            <span className="text-xs text-gray-500 flex-shrink-0">Buscar:</span>
            <input className="flex-1 border border-gray-200 rounded px-2 py-1 text-xs focus:outline-none bg-white"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {/* Product list */}
        <div className="flex-1 overflow-y-auto">
          {tab === 'products' ? (
            filtered.map(p => (
              <div key={p.id} onClick={() => addItem({...p, type:'product'})}
                className="grid grid-cols-12 gap-2 px-4 py-2.5 border-b border-gray-50 hover:bg-gray-50 cursor-pointer">
                <span className="col-span-5 text-sm text-gray-800 font-medium truncate">{p.name}</span>
                <span className="col-span-4 text-xs text-gray-500 capitalize self-center">{p.category}</span>
                <span className="col-span-3 text-right font-semibold text-gray-900 self-center">{parseFloat(p.price).toFixed(2)}€</span>
              </div>
            ))
          ) : (
            <>
              <div className="px-4 py-2 bg-gray-50 text-xs font-semibold text-gray-500 border-b border-gray-100">
                Citas pendientes de cobro
              </div>
              {appointments.map(a => {
                const svc = services.find(s => s.id === a.service_id)
                const cli = clients.find(c => c.id === a.client_id)
                return (
                  <div key={a.id}
                    onClick={() => {
                      if (svc) addItem({id:a.id, name:svc.name, price:a.final_price??svc.price, type:'service'})
                      if (cli) { setClient(cli); setClientSearch(`${cli.first_name} ${cli.last_name}`) }
                    }}
                    className="grid grid-cols-12 gap-2 px-4 py-2.5 border-b border-gray-50 hover:bg-gray-50 cursor-pointer">
                    <span className="col-span-5 text-sm text-gray-800 font-medium truncate">{cli ? `${cli.first_name} ${cli.last_name}` : '—'}</span>
                    <span className="col-span-4 text-xs text-gray-500 self-center">{svc?.name} · {a.starts_at?.substring(11,16)}</span>
                    <span className="col-span-3 text-right font-semibold text-gray-900 self-center">{parseFloat(a.final_price??svc?.price??0).toFixed(2)}€</span>
                  </div>
                )
              })}
              <div className="px-4 py-2 bg-gray-50 text-xs font-semibold text-gray-500 border-b border-gray-100 mt-2">
                Servicios
              </div>
              {services.map(s => (
                <div key={s.id} onClick={() => addItem({...s, type:'service'})}
                  className="grid grid-cols-12 gap-2 px-4 py-2.5 border-b border-gray-50 hover:bg-gray-50 cursor-pointer">
                  <span className="col-span-5 text-sm text-gray-800 font-medium truncate">{s.name}</span>
                  <span className="col-span-4 text-xs text-gray-500 self-center">{s.duration_minutes} min</span>
                  <span className="col-span-3 text-right font-semibold text-gray-900 self-center">{parseFloat(s.price).toFixed(2)}€</span>
                </div>
              ))}
            </>
          )}
        </div>

        {/* Bottom bar */}
        <div className="grid grid-cols-6 gap-1 p-2 border-t border-gray-200 flex-shrink-0 bg-gray-50">
          {['Aparcar Ticket','Tickets Abiertos','Cuentas Clientes','Cancelar Ticket','Buscar Ticket','Cerrar Sesion'].map((l, i) => (
            <button key={i}
              onClick={i === 3 ? () => setCart([]) : undefined}
              className="py-2 bg-gray-200 text-gray-700 rounded text-xs font-medium hover:bg-gray-300 leading-tight text-center">
              {l.split(' ').slice(0,1)}<br/>{l.split(' ').slice(1).join(' ')}
            </button>
          ))}
        </div>
      </div>

      {/* Payment method selector */}
      <div className="w-32 flex-shrink-0 border-l border-gray-200 flex flex-col p-2 bg-white">
        <p className="text-xs font-semibold text-gray-500 mb-2 text-center">Pago</p>
        {[['card','Tarjeta'],['cash','Efectivo'],['bizum','Bizum'],['transfer','Transfer']].map(([m,l]) => (
          <button key={m} onClick={() => setPayment(m)}
            className={`w-full py-2.5 rounded-lg text-xs font-medium mb-1 transition-colors ${payment===m ? 'bg-primary-500 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {l}
          </button>
        ))}
      </div>

      {/* Success */}
      {success && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
          <div className="bg-white rounded-xl p-8 text-center shadow-xl max-w-sm w-full mx-4">
            <p className="text-4xl mb-3">✓</p>
            <h3 className="text-lg font-bold text-gray-900 mb-1">Cobro realizado</h3>
            <p className="text-gray-500 text-sm mb-1">{success.invoice_number}</p>
            <p className="text-3xl font-bold text-gray-900 mb-5">{parseFloat(success.total).toFixed(2)}€</p>
            <div className="flex gap-3">
              <button onClick={() => printTicket(success)} className="btn-secondary flex-1 text-sm">Imprimir</button>
              <button onClick={() => setSuccess(null)} className="btn-primary flex-1">Nueva venta</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
