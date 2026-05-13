import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Card, CardHead, CardBody, Btn, Avatar, Input, VipBadge } from '@/components/ui';

export default function ClientsPage() {
  const { clients, setView } = useStore();
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const filtered = clients.filter(c => c.name.toLowerCase().includes(search.toLowerCase()) || c.phone.includes(search));
  const sel = clients.find(c => c.id === selected);

  return (
    <div className="flex flex-col gap-3 fade-up">
      <div className="grid grid-cols-4 gap-3">
        {[
          {l:'Total clientes',  v:clients.length,                                c:'#F97316'},
          {l:'VIP',             v:clients.filter(c=>c.vip).length,               c:'#D97706'},
          {l:'Activos hoy',     v:clients.filter(c=>c.lastVisit==='Hoy').length, c:'#16A34A'},
          {l:'Gasto promedio',  v:`$${Math.round(clients.reduce((s,c)=>s+c.spent,0)/clients.length)}`, c:'#2563EB'},
        ].map(s=>(
          <div key={s.l} className="bg-white border border-[#E2E2E2] rounded-lg p-3.5">
            <div className="text-[10px] font-bold text-[#999] uppercase tracking-wider mb-1">{s.l}</div>
            <div className="text-[20px] font-bold" style={{color:s.c}}>{s.v}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[1fr_300px] gap-3">
        <Card>
          <CardHead icon="◎" title="Clientes">
            <Input placeholder="Buscar..." value={search} onChange={e=>setSearch(e.target.value)} icon="🔍" className="w-44" />
            <Btn variant="primary" size="sm">+ Nuevo cliente</Btn>
          </CardHead>
          <CardBody className="p-0">
            {filtered.map(c => (
              <div key={c.id} onClick={() => setSelected(c.id===selected?null:c.id)}
                className={['flex items-center gap-3 px-4 py-3 border-b border-[#F5F5F5] cursor-pointer transition-colors last:border-0',selected===c.id?'bg-[#FFF7F0]':'hover:bg-[#FAFAFA]'].join(' ')}>
                <Avatar name={c.name} color={c.color} size={34} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[12px] font-bold text-[#1A1A1A]">{c.name}</span>
                    {c.vip && <VipBadge />}
                  </div>
                  <div className="text-[10px] text-[#999]">{c.phone}</div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-mono text-[#666]">{c.visits} visitas · ${c.spent}</div>
                  <div className="text-[9px] text-[#999]">Última: {c.lastVisit}</div>
                </div>
              </div>
            ))}
          </CardBody>
        </Card>

        <div className="flex flex-col gap-3">
          {sel ? (
            <Card>
              <CardHead icon="◎" title={sel.name} />
              <CardBody>
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-[#F5F5F5]">
                  <Avatar name={sel.name} color={sel.color} size={40} />
                  <div><div className="text-[13px] font-bold text-[#1A1A1A]">{sel.name}</div>{sel.vip&&<VipBadge />}</div>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {[{l:'Visitas',v:sel.visits},{l:'Gasto total',v:`$${sel.spent}`},{l:'Última visita',v:sel.lastVisit},{l:'Ticket medio',v:`$${Math.round(sel.spent/Math.max(sel.visits,1))}`}].map(s=>(
                    <div key={s.l} className="bg-[#F4F5F7] rounded-lg p-2.5">
                      <div className="text-[9px] text-[#999] mb-0.5">{s.l}</div>
                      <div className="text-[13px] font-bold font-mono text-[#1A1A1A]">{s.v}</div>
                    </div>
                  ))}
                </div>
                {sel.notes && (
                  <div className="bg-[#FFFBEB] border border-[#FDE68A] rounded-lg p-3 mb-4">
                    <div className="text-[9px] font-bold text-[#D97706] uppercase tracking-wider mb-1">Notas</div>
                    <div className="text-[11px] text-[#666]">{sel.notes}</div>
                  </div>
                )}
                <div className="flex gap-2">
                  <Btn variant="primary" size="sm" className="flex-1 justify-center" onClick={() => setView('calendar')}>+ Turno</Btn>
                  <Btn variant="default" size="sm" className="flex-1 justify-center">Historial</Btn>
                </div>
              </CardBody>
            </Card>
          ) : (
            <Card><CardBody><div className="py-12 text-center text-[#999] text-[12px]">Selecciona un cliente</div></CardBody></Card>
          )}
        </div>
      </div>
    </div>
  );
}
