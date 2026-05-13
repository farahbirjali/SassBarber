import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Card, CardHead, CardBody, Btn, Input, LiveDot, SeatCard } from '@/components/ui';
import { PRIO_COLOR } from '@/lib/data';

const PRIO_LABEL = {high:'Alta',medium:'Media',low:'Baja'};
const PRIO_BADGE = {
  high:  {bg:'#FEF2F2',text:'#DC2626',border:'#FECACA'},
  medium:{bg:'#FFFBEB',text:'#D97706',border:'#FDE68A'},
  low:   {bg:'#F9FAFB',text:'#9CA3AF',border:'#E5E7EB'},
};

export default function WaitingRoomPage() {
  const { waiting, seats, assignWaiting, removeWaiting, addWalkin } = useStore();
  const [assigningId, setAssigningId] = useState(null);
  const [walkinName, setWalkinName] = useState('');
  const [walkinService, setWalkinService] = useState('');
  const availSeats = seats.filter(s => s.state === 'available');

  return (
    <div className="flex flex-col gap-3 fade-up">
      {/* Stats */}
      <div className="grid grid-cols-4 gap-3">
        {[
          {l:'En espera',     v:waiting.length,                                      c:'#F97316'},
          {l:'Walk-ins hoy',  v:waiting.filter(w=>w.walkin).length,                  c:'#2563EB'},
          {l:'Puestos libres',v:availSeats.length,                                    c:'#16A34A'},
          {l:'Espera media',  v:waiting.length?`${Math.round(waiting.reduce((s,w)=>s+w.waitMinutes,0)/waiting.length)}m`:'0m', c:'#D97706'},
        ].map(s=>(
          <div key={s.l} className="bg-white border border-[#E2E2E2] rounded-lg p-3.5">
            <div className="text-[10px] font-bold text-[#999] uppercase tracking-wider mb-1">{s.l}</div>
            <div className="text-[22px] font-bold" style={{color:s.c}}>{s.v}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[1fr_300px] gap-3">
        {/* Queue */}
        <Card>
          <CardHead icon="◷" title="Cola de espera"><LiveDot /><span className="text-[10px] text-[#999]">{waiting.length} personas</span></CardHead>
          <CardBody>
            {waiting.length === 0 ? (
              <div className="py-10 text-center text-[#999] text-[12px]">No hay clientes en espera ✓</div>
            ) : (
              <div className="flex flex-col gap-2">
                {waiting.map((w,i) => (
                  <div key={w.id} className={['flex items-center gap-3 px-4 py-3 rounded-xl border transition-all',
                    assigningId===w.id?'bg-[rgba(249,115,22,0.05)] border-[#FED7AA]':'bg-[#F9FAFB] border-[#E2E2E2] hover:border-[#FDBA74]'].join(' ')}>
                    <span className="font-mono text-[11px] font-bold text-[#999] min-w-[22px]">#{i+1}</span>
                    <span className="w-2 h-2 rounded-full flex-shrink-0" style={{background:PRIO_COLOR[w.priority]}} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[13px] font-bold text-[#1A1A1A]">{w.name}</span>
                        {w.walkin&&<span className="text-[9px] font-bold px-1.5 py-px rounded-full bg-[#EFF6FF] text-[#2563EB] border border-[#BFDBFE]">WALK-IN</span>}
                      </div>
                      <div className="text-[10px] text-[#999]">{w.service}</div>
                    </div>
                    <span className="text-[9px] font-bold px-2 py-px rounded-full border" style={PRIO_BADGE[w.priority]?{background:PRIO_BADGE[w.priority].bg,color:PRIO_BADGE[w.priority].text,borderColor:PRIO_BADGE[w.priority].border}:{}}>{PRIO_LABEL[w.priority]}</span>
                    <span className="font-mono text-[12px] font-bold text-[#D97706] min-w-[30px] text-right">{w.waitMinutes}m</span>
                    <div className="flex gap-1.5">
                      <Btn variant={assigningId===w.id?'primary':'default'} size="xs" onClick={() => setAssigningId(assigningId===w.id?null:w.id)}>
                        {assigningId===w.id?'Cancelar':'Asignar'}
                      </Btn>
                      <Btn variant="danger" size="xs" onClick={() => removeWaiting(w.id)}>✕</Btn>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {assigningId && (
              <div className="mt-4 p-4 bg-[#FFF7F0] border border-[#FED7AA] rounded-xl">
                <div className="text-[11px] font-bold text-[#EA6C10] mb-3">Selecciona un puesto disponible:</div>
                <div className="grid grid-cols-3 gap-2">
                  {availSeats.map(seat => (
                    <button key={seat.id} onClick={() => { assignWaiting(assigningId, seat.id); setAssigningId(null); }}
                      className="py-2 px-3 bg-[#F0FDF4] border border-[#BBF7D0] rounded-lg text-[11px] text-[#16A34A] font-semibold hover:bg-[#DCFCE7] transition-colors">
                      {seat.name}
                    </button>
                  ))}
                  {availSeats.length===0&&<div className="col-span-3 text-[11px] text-[#999] text-center py-2">No hay puestos disponibles</div>}
                </div>
              </div>
            )}
          </CardBody>
        </Card>

        {/* Right panel */}
        <div className="flex flex-col gap-3">
          <Card>
            <CardHead icon="+" title="Añadir walk-in" iconColor="#16A34A" />
            <CardBody>
              <div className="flex flex-col gap-2">
                <Input placeholder="Nombre del cliente" value={walkinName} onChange={e=>setWalkinName(e.target.value)} />
                <Input placeholder="Servicio solicitado" value={walkinService} onChange={e=>setWalkinService(e.target.value)} />
                <Btn variant="primary" size="md" className="w-full justify-center" onClick={() => { addWalkin(walkinName,walkinService); setWalkinName(''); setWalkinService(''); }}>
                  + Añadir a la cola
                </Btn>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHead icon="▣" title="Estado puestos" />
            <CardBody className="p-2">
              <div className="grid grid-cols-1 gap-1.5">
                {seats.map(seat => <SeatCard key={seat.id} seat={seat} />)}
              </div>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
