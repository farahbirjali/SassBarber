import { useEffect, useState, useCallback } from 'react'
import { getProducts, createProduct, updateProduct, deleteProduct, updateStock } from '../../api'
import { Modal, PageHeader, Spinner, Confirm, Empty } from '../../components/ui'

const CATS = { hair: '💈 Cabello', skin: '✨ Piel', nails: '💅 Uñas', drinks: '☕ Bebidas', food: '🍽️ Comida', accessories: '👜 Accesorios', other: '📦 Otros' }
const EMPTY = { name: '', category: 'hair', price: '', cost: '', stock: 0, stock_alert: 5, sku: '', brand: '', description: '', is_lounge_item: false }

export default function Products() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [edit, setEdit] = useState(null)
  const [form, setForm] = useState(EMPTY)
  const [deleteId, setDeleteId] = useState(null)
  const [saving, setSaving] = useState(false)
  const [filterCat, setFilterCat] = useState('all')
  const [stockModal, setStockModal] = useState(null)
  const [stockQty, setStockQty] = useState(1)

  const load = useCallback(async () => {
    setLoading(true)
    try { const r = await getProducts(); setProducts(r.data.data ?? []) } catch {}
    setLoading(false)
  }, [])

  useEffect(() => { load() }, [load])

  const filtered = filterCat === 'all' ? products : products.filter(p => p.category === filterCat)

  const handleSave = async () => {
    if (!form.name || !form.price) return
    setSaving(true)
    try {
      const payload = { ...form, price: parseFloat(form.price), cost: form.cost ? parseFloat(form.cost) : null, stock: parseInt(form.stock), stock_alert: parseInt(form.stock_alert) }
      if (edit) await updateProduct(edit.id, payload)
      else await createProduct(payload)
      setShowForm(false)
      load()
    } catch (e) { console.error(e) }
    setSaving(false)
  }

  const handleStock = async (op) => {
    try { await updateStock(stockModal.id, { quantity: stockQty, operation: op }); setStockModal(null); load() } catch {}
  }

  if (loading) return <div className="flex items-center justify-center h-64"><Spinner size="lg" /></div>

  return (
    <div>
      <PageHeader title="Productos" subtitle={`${products.length} productos`}
        action={<button onClick={() => { setEdit(null); setForm(EMPTY); setShowForm(true) }} className="btn-primary">+ Nuevo producto</button>} />

      <div className="flex gap-2 mb-4 overflow-x-auto pb-1">
        <button onClick={() => setFilterCat('all')} className={`flex-shrink-0 text-sm px-3 py-1.5 rounded-lg font-medium ${filterCat === 'all' ? 'bg-primary-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>Todo</button>
        {Object.entries(CATS).map(([k, v]) => (
          <button key={k} onClick={() => setFilterCat(k)} className={`flex-shrink-0 text-sm px-3 py-1.5 rounded-lg font-medium ${filterCat === k ? 'bg-primary-500 text-white' : 'bg-white border border-gray-200 text-gray-600 hover:bg-gray-50'}`}>{v}</button>
        ))}
      </div>

      {filtered.length === 0 ? <Empty icon="🧴" title="Sin productos" /> : (
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-100 text-xs font-semibold text-gray-400 uppercase tracking-wider">
                <th className="text-left px-4 py-3">Producto</th>
                <th className="text-left px-4 py-3 hidden md:table-cell">Categoría</th>
                <th className="text-right px-4 py-3">Precio</th>
                <th className="text-right px-4 py-3">Stock</th>
                <th className="px-4 py-3" />
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {filtered.map(p => (
                <tr key={p.id} className="hover:bg-gray-50">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{p.name}</p>
                    {p.brand && <p className="text-xs text-gray-400">{p.brand}</p>}
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-gray-500">{CATS[p.category] ?? p.category}</td>
                  <td className="px-4 py-3 text-right font-semibold text-gray-900">{parseFloat(p.price).toFixed(2)}€</td>
                  <td className="px-4 py-3 text-right">
                    <span className={`font-semibold ${p.stock <= (p.stockAlert ?? 5) ? 'text-red-500' : 'text-gray-700'}`}>{p.stock}</span>
                    {p.stock <= (p.stockAlert ?? 5) && <span className="ml-1 text-xs text-red-400">⚠</span>}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 justify-end">
                      <button onClick={() => { setStockModal(p); setStockQty(1) }} className="text-xs px-2 py-1 rounded-lg bg-gray-100 text-gray-600 hover:bg-gray-200 font-medium">Stock</button>
                      <button onClick={() => { setEdit(p); setForm({ ...EMPTY, ...p }); setShowForm(true) }} className="p-1 text-gray-400 hover:text-blue-500">✏️</button>
                      <button onClick={() => setDeleteId(p.id)} className="p-1 text-gray-400 hover:text-red-500">🗑️</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Stock modal */}
      <Modal open={!!stockModal} onClose={() => setStockModal(null)} title={`Stock — ${stockModal?.name}`} size="sm">
        <div className="space-y-3">
          <p className="text-sm text-gray-500">Stock actual: <strong>{stockModal?.stock}</strong></p>
          <div>
            <label className="text-xs font-medium text-gray-500 block mb-1">Cantidad</label>
            <input type="number" min="1" className="input" value={stockQty} onChange={e => setStockQty(parseInt(e.target.value) || 1)} />
          </div>
          <div className="flex gap-2">
            <button onClick={() => handleStock('increment')} className="btn-primary flex-1">+ Añadir</button>
            <button onClick={() => handleStock('decrement')} className="flex-1 px-4 py-2 rounded-lg text-sm font-medium border border-red-200 text-red-600 hover:bg-red-50">− Quitar</button>
          </div>
        </div>
      </Modal>

      {/* Form modal */}
      <Modal open={showForm} onClose={() => setShowForm(false)} title={edit ? 'Editar producto' : 'Nuevo producto'} size="lg">
        <div className="grid grid-cols-2 gap-3">
          <div className="col-span-2"><label className="text-xs font-medium text-gray-500 block mb-1">Nombre</label><input className="input" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} /></div>
          {[['price','Precio (€)'],['cost','Coste (€)'],['stock','Stock'],['stock_alert','Alerta stock'],['sku','SKU'],['brand','Marca']].map(([k, l]) => (
            <div key={k}><label className="text-xs font-medium text-gray-500 block mb-1">{l}</label><input className="input" value={form[k] ?? ''} onChange={e => setForm(p => ({ ...p, [k]: e.target.value }))} /></div>
          ))}
          <div className="col-span-2"><label className="text-xs font-medium text-gray-500 block mb-1">Categoría</label>
            <select className="input" value={form.category} onChange={e => setForm(p => ({ ...p, category: e.target.value }))}>
              {Object.entries(CATS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
          </div>
          <div className="col-span-2 flex items-center gap-2">
            <input type="checkbox" id="lounge" checked={!!form.is_lounge_item} onChange={e => setForm(p => ({ ...p, is_lounge_item: e.target.checked }))} />
            <label htmlFor="lounge" className="text-sm text-gray-600">Disponible en sala de espera (barra de lounge)</label>
          </div>
        </div>
        <div className="flex gap-3 mt-4">
          <button onClick={() => setShowForm(false)} className="btn-secondary flex-1">Cancelar</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary flex-1">{saving ? 'Guardando...' : 'Guardar'}</button>
        </div>
      </Modal>

      <Confirm open={!!deleteId} onClose={() => setDeleteId(null)} onConfirm={async () => { await deleteProduct(deleteId); load() }}
        title="Eliminar producto" message="¿Seguro?" danger />
    </div>
  )
}
