import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Card, CardHead, CardBody, Btn, Input } from '@/components/ui';

export default function InventoryPage() {
  const { inventory, adjustStock } = useStore();
  const [search, setSearch] = useState('');
  const [cat, setCat] = useState('all');
  const cats = ['all',...new Set(inventory.map(i=>i.category))];
  const lowStock = inventory.filter(i=>i.alert);
  const filtered = inventory.filter(i => {
    const ms = i.name.toLowerCase().includes(search.toLowerCase());
    const mc = cat==='all' || i.category===cat;
    return ms && mc;
  });

  function stockColor(item) {
    if (item.stock===0) return {bg:'#FEF2F2',text:'#DC2626',border:'#FECACA',label:'Agotado'};
    if (item.alert)     return {bg:'#FFFBEB',text:'#D97706',border:'#FDE68A',label:'Bajo mínimo'};
    return                     {bg:'#F0FDF4',text:'#15803D',border:'#BBF7D0',label:'OK'};
  }

  return (
    <div className="flex flex-col gap-3 fade-up">
      <div className="grid grid-cols-4 gap-3">
        {[
          {l:'Total productos',  v:inventory.length,                                           c:'#F97316'},
          {l:'Alertas stock',    v:lowStock.length,                                            c:'#DC2626'},
          {l:'Agotados',         v:inventory.filter(i=>i.stock===0).length,                   c:'#DC2626'},
          {l:'Valor en stock',   v:`$${inventory.reduce((s,i)=>s+i.stock*i.price,0).toFixed(0)}`, c:'#16A34A'},
        ].map(s=>(
          <div key={s.l} className="bg-white border border-[#E2E2E2] rounded-lg p-3.5">
            <div className="text-[10px] font-bold text-[#999] uppercase tracking-wider mb-1">{s.l}</div>
            <div className="text-[20px] font-bold" style={{color:s.c}}>{s.v}</div>
          </div>
        ))}
      </div>

      {lowStock.length > 0 && (
        <div className="bg-[#FEF2F2] border border-[#FECACA] rounded-lg p-3.5">
          <div className="text-[11px] font-bold text-[#DC2626] mb-2">⚠ {lowStock.length} productos con stock bajo</div>
          <div className="flex flex-wrap gap-2">
            {lowStock.map(i => (
              <span key={i.id} className="text-[10px] bg-white text-[#DC2626] border border-[#FECACA] px-2.5 py-1 rounded-lg font-semibold">
                {i.name} · {i.stock} {i.unit}
              </span>
            ))}
          </div>
        </div>
      )}

      <Card>
        <CardHead icon="▤" title="Inventario">
          <div className="flex gap-1">
            {cats.map(c => (
              <button key={c} onClick={() => setCat(c)}
                className={['px-2.5 py-1 text-[10px] font-semibold rounded-md border transition-all',cat===c?'bg-[#F97316] text-white border-[#F97316]':'text-[#666] border-[#E2E2E2] hover:bg-[#F4F5F7]'].join(' ')}>
                {c==='all'?'Todos':c}
              </button>
            ))}
          </div>
          <Input placeholder="Buscar..." value={search} onChange={e=>setSearch(e.target.value)} icon="🔍" className="w-40" />
          <Btn variant="primary" size="sm">+ Producto</Btn>
        </CardHead>
        <table className="w-full border-collapse text-[11px]" style={{tableLayout:'fixed'}}>
          <thead>
            <tr>
              {[['Producto','170px'],['Categoría','90px'],['Stock','80px'],['Mínimo','65px'],['Precio','65px'],['Estado','90px'],['Ajuste','80px']].map(([h,w])=>(
                <th key={h} className="bg-[#F8F8F8] px-3 py-2 text-left text-[9px] font-bold text-[#999] uppercase tracking-wider border-b border-[#E2E2E2]" style={{width:w}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filtered.map(item => {
              const sc = stockColor(item);
              return (
                <tr key={item.id} className="hover:bg-[#FFFAF7] transition-colors">
                  <td className="px-3 py-2 border-b border-[#F5F5F5]"><div className="font-semibold text-[#1A1A1A] truncate">{item.name}</div><div className="text-[9px] text-[#999] truncate">{item.supplier}</div></td>
                  <td className="px-3 py-2 border-b border-[#F5F5F5] text-[#666]">{item.category}</td>
                  <td className="px-3 py-2 border-b border-[#F5F5F5] font-bold font-mono" style={{color:sc.text}}>{item.stock} {item.unit}</td>
                  <td className="px-3 py-2 border-b border-[#F5F5F5] font-mono text-[#999]">{item.minStock}</td>
                  <td className="px-3 py-2 border-b border-[#F5F5F5] font-mono text-[#666]">${item.price.toFixed(2)}</td>
                  <td className="px-3 py-2 border-b border-[#F5F5F5]"><span className="text-[9px] font-bold px-2 py-px rounded-full border" style={{background:sc.bg,color:sc.text,borderColor:sc.border}}>{sc.label}</span></td>
                  <td className="px-3 py-2 border-b border-[#F5F5F5]">
                    <div className="flex items-center gap-1">
                      <button onClick={() => adjustStock(item.id,-1)} className="w-5 h-5 flex items-center justify-center rounded border border-[#E2E2E2] hover:bg-[#F4F5F7] text-[10px] font-bold">−</button>
                      <button onClick={() => adjustStock(item.id,+1)} className="w-5 h-5 flex items-center justify-center rounded border border-[#F97316] hover:bg-[#FFF7F0] text-[10px] font-bold text-[#F97316]">+</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
