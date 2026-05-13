import React, { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Card, CardHead, CardBody, SeatCard, Btn } from '@/components/ui';
import { SEAT_STATE } from '@/lib/data';

const ALL_STATES = ['available','occupied','cleaning','maintenance','disabled'];

export default function SeatsPage() {
  const { seats, employees, updateSeatState } = useStore();
  const [selected, setSelected] = useState(null);
  const sel = seats.find(s => s.id === selected);

  return (
    <div className="flex flex-col gap-3 fade-up">
      {/* Summary */}
      <div className="grid grid-cols-5 gap-3">
        {Object.entries(SEAT_STATE).map(([key,val]) => (
          <div key={key} className="bg-white border border-[#E2E2E2] rounded-lg p-3.5">
            <div className="text-[10px] font-bold text-[#999] uppercase tracking-wider mb-1">{val.label}</div>
            <div className="text-[22px] font-bold" style={{color:val.dot}}>{seats.filter(s=>s.state===key).length}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[1fr_280px] gap-3">
        <Card>
          <CardHead icon="▣" title="Plano de puestos" sub={`${seats.filter(s=>s.state==='occupied').length}/${seats.length} ocupados`} />
          <CardBody>
            <div className="grid grid-cols-4 gap-3">
              {seats.map(seat => (
                <SeatCard key={seat.id} seat={seat} selected={selected===seat.id} onClick={s => setSelected(s.id===selected?null:s.id)} />
              ))}
            </div>
          </CardBody>
        </Card>

        <div className="flex flex-col gap-3">
          {sel ? (
            <Card>
              <CardHead icon="▣" title={sel.name} />
              <CardBody>
                <div className="p-3 rounded-lg border mb-4" style={{background:`${SEAT_STATE[sel.state]?.dot}0f`,borderColor:`${SEAT_STATE[sel.state]?.dot}30`}}>
                  <div className="text-[10px] text-[#999] mb-1">Estado actual</div>
                  <div className="text-[14px] font-bold" style={{color:SEAT_STATE[sel.state]?.dot}}>{SEAT_STATE[sel.state]?.label}</div>
                  {sel.clientName&&<div className="text-[11px] text-[#666] mt-1">{sel.clientName}</div>}
                  {sel.service&&<div className="text-[10px] text-[#999]">{sel.service}</div>}
                  {sel.endsAt&&<div className="text-[10px] font-mono text-[#999] mt-1">Termina: {sel.endsAt}</div>}
                </div>
                <div className="text-[10px] font-bold text-[#999] uppercase tracking-wider mb-2">Cambiar estado</div>
                <div className="flex flex-col gap-1.5">
                  {ALL_STATES.map(st => {
                    const sc = SEAT_STATE[st];
                    const isActive = sel.state === st;
                    return (
                      <button key={st} onClick={() => updateSeatState(sel.id,st)} disabled={isActive}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-lg border text-left transition-all disabled:cursor-default text-[11px] font-medium"
                        style={{background:isActive?`${sc.dot}12`:'transparent',borderColor:isActive?sc.dot:'#E2E2E2',color:isActive?sc.dot:'#666'}}>
                        <span className="w-2 h-2 rounded-full flex-shrink-0" style={{background:sc.dot}} />
                        {sc.label}
                        {isActive&&<span className="ml-auto text-[9px] font-mono">activo</span>}
                      </button>
                    );
                  })}
                </div>
                <Btn variant="ghost" size="sm" className="w-full justify-center mt-3" onClick={() => setSelected(null)}>Cerrar</Btn>
              </CardBody>
            </Card>
          ) : (
            <Card><CardBody><div className="py-12 text-center text-[#999] text-[12px]">Selecciona un puesto para gestionarlo</div></CardBody></Card>
          )}

          <Card>
            <CardHead icon="◎" title="Leyenda" />
            <CardBody className="p-3">
              {Object.entries(SEAT_STATE).map(([k,v]) => (
                <div key={k} className="flex items-center gap-2 mb-2 last:mb-0">
                  <span className="w-2.5 h-2.5 rounded-full" style={{background:v.dot}} />
                  <span className="text-[11px] text-[#666]">{v.label}</span>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
