import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Card, CardHead, CardBody, Btn, Avatar, ProgressBar, Input } from '@/components/ui';

const ST = {active:{l:'Activo',bg:'#F0FDF4',text:'#15803D',bd:'#BBF7D0'},break:{l:'Descanso',bg:'#FFFBEB',text:'#D97706',bd:'#FDE68A'},off:{l:'No disponible',bg:'#F9FAFB',text:'#9CA3AF',bd:'#E5E7EB'}};

export default function EmployeesPage() {
  const { employees, setEmpStatus } = useStore();
  const [selected, setSelected] = useState(null);
  const [search, setSearch] = useState('');
  const filtered = employees.filter(e => e.name.toLowerCase().includes(search.toLowerCase()) || e.role.toLowerCase().includes(search.toLowerCase()));
  const sel = employees.find(e => e.id === selected);

  return (
    <div className="flex flex-col gap-3 fade-up">
      <div className="grid grid-cols-4 gap-3">
        {[
          {l:'Total empleados', v:employees.length,                                   c:'#F97316'},
          {l:'Activos ahora',   v:employees.filter(e=>e.status==='active').length,    c:'#16A34A'},
          {l:'En descanso',     v:employees.filter(e=>e.status==='break').length,     c:'#D97706'},
          {l:'Ingresos hoy',    v:`$${employees.reduce((s,e)=>s+e.revenue,0)}`,       c:'#2563EB'},
        ].map(s=>(
          <div key={s.l} className="bg-white border border-[#E2E2E2] rounded-lg p-3.5">
            <div className="text-[10px] font-bold text-[#999] uppercase tracking-wider mb-1">{s.l}</div>
            <div className="text-[20px] font-bold" style={{color:s.c}}>{s.v}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[1fr_320px] gap-3">
        <Card>
          <CardHead icon="◈" title="Equipo">
            <Input placeholder="Buscar empleado..." value={search} onChange={e=>setSearch(e.target.value)} icon="🔍" className="w-48" />
          </CardHead>
          <CardBody className="p-0">
            {filtered.map(emp => {
              const s = ST[emp.status] || ST.off;
              return (
                <div key={emp.id} onClick={() => setSelected(emp.id===selected?null:emp.id)}
                  className={['flex items-center gap-3 px-4 py-3 border-b border-[#F5F5F5] cursor-pointer transition-colors last:border-0',selected===emp.id?'bg-[#FFF7F0]':'hover:bg-[#FAFAFA]'].join(' ')}>
                  <Avatar name={emp.name} color={emp.color} size={34} />
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] font-bold text-[#1A1A1A]">{emp.name}</div>
                    <div className="text-[10px] text-[#999]">{emp.role}</div>
                  </div>
                  <div className="text-right mr-3">
                    <div className="text-[11px] font-bold font-mono text-[#666]">${emp.revenue}</div>
                    <div className="text-[9px] text-[#999]">{emp.appts} turnos</div>
                  </div>
                  <span className="text-[9px] font-bold px-2 py-px rounded-full border" style={{background:s.bg,color:s.text,borderColor:s.bd}}>{s.l}</span>
                </div>
              );
            })}
          </CardBody>
        </Card>

        <div className="flex flex-col gap-3">
          {sel ? (
            <Card>
              <CardHead icon="◈" title={sel.name} />
              <CardBody>
                <div className="flex items-center gap-3 mb-4 pb-4 border-b border-[#F5F5F5]">
                  <Avatar name={sel.name} color={sel.color} size={42} />
                  <div>
                    <div className="text-[13px] font-bold text-[#1A1A1A]">{sel.name}</div>
                    <div className="text-[11px] text-[#999]">{sel.role}</div>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2 mb-4">
                  {[{l:'Ingresos hoy',v:`$${sel.revenue}`},{l:'Turnos hoy',v:sel.appts},{l:'Comisión',v:`${Math.round(sel.commission*100)}%`},{l:'Ganancia',v:`$${Math.round(sel.revenue*sel.commission)}`}].map(s=>(
                    <div key={s.l} className="bg-[#F4F5F7] rounded-lg p-2.5">
                      <div className="text-[9px] text-[#999] mb-0.5">{s.l}</div>
                      <div className="text-[13px] font-bold font-mono text-[#1A1A1A]">{s.v}</div>
                    </div>
                  ))}
                </div>
                <div className="mb-4">
                  <div className="text-[10px] font-bold text-[#999] uppercase tracking-wider mb-2.5">Rendimiento</div>
                  <ProgressBar label="Ocupación"   value={sel.appts>0?82:0} color="#F97316" />
                  <ProgressBar label="Satisfacción" value={94} color="#16A34A" />
                  <ProgressBar label="Puntualidad"  value={88} color="#2563EB" />
                </div>
                <div className="mb-4">
                  <div className="text-[10px] font-bold text-[#999] uppercase tracking-wider mb-2">Estado</div>
                  <div className="flex gap-1.5">
                    {Object.entries(ST).map(([k,v]) => (
                      <button key={k} onClick={() => setEmpStatus(sel.id,k)}
                        className="flex-1 py-1.5 rounded-lg border text-[10px] font-semibold transition-all"
                        style={{background:sel.status===k?v.bg:'transparent',color:sel.status===k?v.text:'#9CA3AF',borderColor:sel.status===k?v.bd:'#E2E2E2'}}>
                        {v.l}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="flex gap-2">
                  <Btn variant="default" size="sm" className="flex-1 justify-center">Horario</Btn>
                  <Btn variant="default" size="sm" className="flex-1 justify-center">Comisiones</Btn>
                </div>
              </CardBody>
            </Card>
          ) : (
            <Card><CardBody><div className="py-12 text-center text-[#999] text-[12px]">Selecciona un empleado</div></CardBody></Card>
          )}
          <Card>
            <CardHead icon="◰" title="Top rendimiento" sub="hoy" />
            <CardBody className="p-3">
              {[...employees].sort((a,b)=>b.revenue-a.revenue).slice(0,5).map((e,i) => (
                <div key={e.id} className="flex items-center gap-2 mb-2 last:mb-0">
                  <span className="font-mono text-[10px] text-[#999] w-4">#{i+1}</span>
                  <Avatar name={e.name} color={e.color} size={22} />
                  <span className="flex-1 text-[11px] text-[#666] truncate">{e.name}</span>
                  <span className="font-mono text-[11px] font-bold text-[#1A1A1A]">${e.revenue}</span>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
