import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Card, CardHead, CardBody, Btn } from '@/components/ui';
import { SERVICES } from '@/lib/data';

export default function PosPage() {
  const { clients } = useStore();
  const [cart, setCart] = useState([]);
  const [client, setClient] = useState('');
  const [payMethod, setPayMethod] = useState('efectivo');
  const total = cart.reduce((s,i)=>s+i.price,0);

  return (
    <div className="flex flex-col gap-3 fade-up">
      <div className="grid grid-cols-[1fr_320px] gap-3" style={{height:'calc(100vh - 120px)'}}>
        {/* Services catalog */}
        <Card className="overflow-hidden flex flex-col">
          <CardHead icon="◉" title="Punto de Venta" sub="Selecciona servicios y productos" />
          <CardBody className="flex-1 overflow-y-auto">
            <div className="text-[10px] font-bold text-[#999] uppercase tracking-wider mb-3">Servicios</div>
            <div className="grid grid-cols-3 gap-2 mb-4">
              {SERVICES.map(s => (
                <button key={s.id} onClick={() => setCart(c=>[...c,{...s,uid:Date.now()+Math.random()}])}
                  className="p-3 bg-[#F4F5F7] border border-[#E2E2E2] rounded-lg text-left hover:border-[#F97316] hover:bg-[#FFF7F0] transition-all">
                  <div className="w-2.5 h-2.5 rounded-full mb-1.5" style={{background:s.color}}/>
                  <div className="text-[11px] font-semibold text-[#1A1A1A] leading-tight">{s.name}</div>
                  <div className="text-[10px] text-[#999]">{s.duration}min</div>
                  <div className="text-[12px] font-bold text-[#F97316] mt-1">${s.price}</div>
                </button>
              ))}
            </div>
          </CardBody>
        </Card>

        {/* Cart + checkout */}
        <Card className="overflow-hidden flex flex-col">
          <CardHead icon="💰" title="Cobro" iconColor="#16A34A" />
          <CardBody className="flex-1 overflow-y-auto flex flex-col gap-3">
            {/* Client */}
            <div>
              <div className="text-[10px] font-bold text-[#999] uppercase tracking-wider mb-1.5">Cliente</div>
              <select className="w-full bg-white border border-[#E2E2E2] rounded-lg text-[11px] text-[#666] px-3 py-1.5 focus:outline-none focus:border-[#F97316] appearance-none"
                value={client} onChange={e=>setClient(e.target.value)}>
                <option value="">Cliente anónimo</option>
                {clients.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>

            {/* Cart items */}
            <div>
              <div className="text-[10px] font-bold text-[#999] uppercase tracking-wider mb-1.5">Items</div>
              {cart.length===0 ? (
                <div className="text-center py-6 text-[#999] text-[11px] border-2 border-dashed border-[#E2E2E2] rounded-lg">
                  Selecciona servicios del catálogo
                </div>
              ) : (
                <div className="flex flex-col gap-1.5">
                  {cart.map(item => (
                    <div key={item.uid} className="flex items-center gap-2 px-3 py-2 bg-[#F4F5F7] rounded-lg">
                      <span className="w-2 h-2 rounded-full flex-shrink-0" style={{background:item.color}}/>
                      <span className="flex-1 text-[11px] font-medium text-[#1A1A1A] truncate">{item.name}</span>
                      <span className="font-bold text-[11px] text-[#F97316]">${item.price}</span>
                      <button onClick={() => setCart(c=>c.filter(i=>i.uid!==item.uid))} className="text-[#DC2626] text-[10px] hover:bg-[#FEF2F2] w-4 h-4 rounded flex items-center justify-center">✕</button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Payment method */}
            <div>
              <div className="text-[10px] font-bold text-[#999] uppercase tracking-wider mb-1.5">Método de pago</div>
              <div className="grid grid-cols-2 gap-1.5">
                {[['efectivo','💵 Efectivo'],['tarjeta','💳 Tarjeta'],['transferencia','🏦 Transferencia'],['mixto','🔀 Mixto']].map(([k,l])=>(
                  <button key={k} onClick={()=>setPayMethod(k)}
                    className={['py-2 rounded-lg border text-[11px] font-semibold transition-all',payMethod===k?'bg-[#F97316] text-white border-[#F97316]':'bg-white text-[#666] border-[#E2E2E2] hover:bg-[#F4F5F7]'].join(' ')}>
                    {l}
                  </button>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="mt-auto">
              <div className="bg-[#F4F5F7] rounded-lg p-3 mb-3">
                {[['Subtotal',`$${total.toFixed(2)}`],['IVA (21%)',`$${(total*0.21).toFixed(2)}`]].map(([l,v])=>(
                  <div key={l} className="flex justify-between text-[11px] mb-1 last:mb-0"><span className="text-[#666]">{l}</span><span className="font-mono">{v}</span></div>
                ))}
                <div className="flex justify-between pt-2 mt-2 border-t-2 border-[#F97316]">
                  <span className="font-bold text-[13px]">Total</span>
                  <span className="font-bold text-[18px] text-[#F97316]">${(total*1.21).toFixed(2)}</span>
                </div>
              </div>
              <Btn variant="primary" size="md" className="w-full justify-center" disabled={cart.length===0}
                onClick={() => { alert(`Cobro de $${(total*1.21).toFixed(2)} procesado ✓`); setCart([]); }}>
                ✓ Procesar cobro
              </Btn>
              <Btn variant="ghost" size="sm" className="w-full justify-center mt-1.5" onClick={() => setCart([])}>Limpiar</Btn>
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
