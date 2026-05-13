import React, { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { StatCard, Card, CardHead, CardBody, StatusPill, Avatar, SeatCard, ProgressBar, Btn, fmt$, LiveDot } from '@/components/ui';
import { WEEK_REVENUE, EMP_COLORS, SEAT_STATE } from '@/lib/data';

export default function DashboardPage() {
  const { stats, appointments, employees, seats, waiting, setView } = useStore();
  const [rev, setRev] = useState(0);
  const [period, setPeriod] = useState('Hoy');

  useEffect(() => {
    let c = 0; const t = stats.revenueToday;
    const id = setInterval(() => { c = Math.min(c + Math.ceil(t/40), t); setRev(c); if(c>=t) clearInterval(id); }, 28);
    return () => clearInterval(id);
  }, []);

  const todayAppts = appointments.filter(a => a.start.startsWith('2026-05-12')).sort((a,b)=>a.start.localeCompare(b.start));
  const activeEmps = employees.filter(e => e.status !== 'off');
  const maxRev = Math.max(...WEEK_REVENUE.map(d=>d.val));

  return (
    <div className="flex flex-col gap-3 fade-up">

      {/* Filter bar */}
      <div className="bg-white border border-[#E2E2E2] rounded-lg px-4 py-2.5 flex items-center gap-3 flex-wrap">
        <span className="text-[10px] font-bold text-[#999] uppercase tracking-wider">Período</span>
        <div className="flex gap-1">
          {['Hoy','Semana','Mes'].map(p => (
            <button key={p} onClick={() => setPeriod(p)}
              className={['px-3 py-1 rounded-md text-[11px] font-medium border transition-all', period===p?'bg-[#F97316] text-white border-[#F97316]':'bg-white text-[#666] border-[#E2E2E2] hover:bg-[#F4F5F7]'].join(' ')}>
              {p}
            </button>
          ))}
        </div>
        <div className="w-px h-4 bg-[#E2E2E2]" />
        <span className="text-[10px] font-bold text-[#999] uppercase tracking-wider">Sucursal</span>
        <select className="bg-white border border-[#E2E2E2] rounded-lg text-[11px] text-[#666] px-2 py-1 focus:outline-none appearance-none">
          <option>Peluquería Sol</option>
        </select>
        <span className="text-[10px] text-[#999] ml-auto">Martes, 12 de mayo 2026</span>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-5 gap-3">
        <StatCard label="Ingresos hoy"     value={`$${rev.toLocaleString('es-ES')}`} delta="18% vs ayer" deltaUp icon="$"  accent="#F97316" />
        <StatCard label="Turnos hoy"        value="24"   delta="6 vs ayer"   deltaUp icon="▦" accent="#2563EB" />
        <StatCard label="Ocupación"         value="87%"  delta="12%"         deltaUp icon="%" accent="#16A34A" />
        <StatCard label="En espera"         value={waiting.length} delta="2 walk-ins" icon="◷" accent="#D97706" />
        <StatCard label="Stock crítico"     value={useStore.getState().inventory.filter(i=>i.alert).length} delta="bajo mínimo" icon="▤" accent="#DC2626" />
      </div>

      {/* Row 2: Chart + Appointments */}
      <div className="grid grid-cols-[1fr_340px] gap-3">
        {/* Revenue chart */}
        <Card>
          <CardHead icon="◰" title="Ingresos de la semana" sub="12–18 mayo 2026" />
          <CardBody>
            <div className="flex items-baseline gap-3 mb-3">
              <span className="text-[20px] font-bold text-[#1A1A1A]">$8.470</span>
              <span className="text-[11px] text-[#16A34A] font-semibold">↑ 12% vs semana anterior</span>
            </div>
            {/* Bars */}
            <div className="flex items-end gap-1.5 h-[70px]">
              {WEEK_REVENUE.map(d => {
                const pct = Math.round((d.val/maxRev)*100);
                return (
                  <div key={d.day} className="flex-1 flex flex-col items-center gap-1">
                    <span className="text-[9px] text-[#999] font-mono">{d.val >= 1000 ? (d.val/1000).toFixed(1)+'k' : d.val}</span>
                    <div className="w-full rounded-t" style={{height:`${pct}%`,background:d.today?'#F97316':'#FED7AA',border:d.today?'none':'1px solid #FDBA74'}} />
                    <span className="text-[9px] font-semibold" style={{color:d.today?'#F97316':'#999'}}>{d.day}</span>
                  </div>
                );
              })}
            </div>
            <div className="flex justify-between text-[10px] text-[#999] mt-3 pt-3 border-t border-[#F0F0F0]">
              <span>Ticket prom: <strong className="text-[#1A1A1A]">$52</strong></span>
              <span>Mejor día: <strong className="text-[#1A1A1A]">Sábado $1.380</strong></span>
              <span>Proy. mes: <strong className="text-[#F97316]">$18.400</strong></span>
            </div>
          </CardBody>
        </Card>

        {/* Today appointments */}
        <Card>
          <CardHead icon="▦" title="Turnos de hoy">
            <LiveDot label="24 total" />
          </CardHead>
          <div className="overflow-y-auto max-h-[200px]">
            {todayAppts.map(appt => {
              const t = new Date(appt.start).toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});
              return (
                <div key={appt.id} className="flex items-center gap-2.5 px-4 py-2 border-b border-[#F5F5F5] hover:bg-[#FFFAF7] cursor-pointer transition-colors last:border-0">
                  <span className="font-mono text-[10px] text-[#999] min-w-[34px]">{t}</span>
                  <div className="w-[3px] h-6 rounded flex-shrink-0" style={{background:appt.color}} />
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] font-semibold text-[#1A1A1A] truncate">{appt.title}</div>
                  </div>
                  <span className="text-[11px] font-bold font-mono text-[#666]">${appt.amount}</span>
                  <StatusPill status={appt.status} />
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      {/* Row 3: Employees + Seats + Waiting/Caja */}
      <div className="grid grid-cols-3 gap-3">
        {/* Employees */}
        <Card>
          <CardHead icon="◈" title="Empleados" sub={`${activeEmps.length} activos`} />
          <CardBody className="p-0">
            {activeEmps.map((emp, i) => (
              <div key={emp.id} className="flex items-center gap-2.5 px-4 py-2 border-b border-[#F5F5F5] hover:bg-[#FAFAFA] cursor-pointer transition-colors last:border-0" onClick={() => setView('employees')}>
                <Avatar name={emp.name} color={emp.color} size={28} />
                <div className="flex-1 min-w-0">
                  <div className="text-[12px] font-semibold text-[#1A1A1A] truncate">{emp.name}</div>
                  <div className="text-[10px] text-[#999]">{emp.role}</div>
                </div>
                <div className="text-right">
                  <div className="text-[11px] font-bold font-mono text-[#666]">${emp.revenue}</div>
                  <div className="text-[9px] text-[#999]">{emp.appts} turnos</div>
                </div>
                <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{background:emp.status==='active'?'#16A34A':emp.status==='break'?'#D97706':'#9CA3AF'}} />
              </div>
            ))}
          </CardBody>
        </Card>

        {/* Seats grid */}
        <Card>
          <CardHead icon="▣" title="Puestos" sub={`${seats.filter(s=>s.state==='occupied').length}/${seats.length} ocupados`} />
          <CardBody>
            <div className="grid grid-cols-2 gap-2">
              {seats.map(seat => <SeatCard key={seat.id} seat={seat} onClick={() => setView('seats')} />)}
            </div>
          </CardBody>
        </Card>

        {/* Waiting + Caja */}
        <div className="flex flex-col gap-3">
          <Card>
            <CardHead icon="◷" title="En espera"><LiveDot /></CardHead>
            <CardBody className="p-0">
              {waiting.map((w,i) => (
                <div key={w.id} onClick={() => setView('waiting')} className="flex items-center gap-2 px-4 py-2 border-b border-[#F5F5F5] hover:bg-[#FFFAF7] cursor-pointer transition-colors last:border-0">
                  <span className="font-mono text-[10px] text-[#999] min-w-[18px]">#{i+1}</span>
                  <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{background:w.priority==='high'?'#DC2626':w.priority==='medium'?'#D97706':'#9CA3AF'}} />
                  <span className="flex-1 text-[12px] font-semibold text-[#1A1A1A] truncate">{w.name}</span>
                  <span className="font-mono text-[11px] font-bold text-[#D97706]">{w.waitMinutes}m</span>
                </div>
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHead icon="◉" title="Caja del día" sub="resumen" />
            <CardBody className="p-3">
              {[['Efectivo','$340,00'],['Tarjetas','$800,00'],['Transferencia','$107,00'],['Descuentos','-$45,00']].map(([l,v]) => (
                <div key={l} className="flex justify-between py-1 border-b border-[#F5F5F5] last:border-0 text-[11px]">
                  <span className="text-[#666]">{l}</span>
                  <span className="font-bold text-[#1A1A1A]" style={{color:l==='Descuentos'?'#DC2626':undefined}}>{v}</span>
                </div>
              ))}
              <div className="flex justify-between pt-2 mt-1 border-t-2 border-[#F97316]">
                <span className="font-bold text-[12px]">Total</span>
                <span className="font-bold text-[15px] text-[#F97316]">$1.202,00</span>
              </div>
            </CardBody>
          </Card>
        </div>
      </div>

      {/* Sales table */}
      <Card>
        <CardHead icon="◇" title="Últimas ventas del día">
          <Btn variant="default" size="xs" onClick={() => setView('billing')}>Ver todas →</Btn>
        </CardHead>
        <table className="w-full border-collapse text-[11px]" style={{tableLayout:'fixed'}}>
          <thead>
            <tr>
              {[['Hora','50px'],['Cliente','130px'],['Servicio','120px'],['Empleado','100px'],['Importe','70px'],['Pago','80px'],['Estado','90px']].map(([h,w]) => (
                <th key={h} className="bg-[#F8F8F8] px-3 py-2 text-left text-[9px] font-bold text-[#999] uppercase tracking-wider border-b border-[#E2E2E2]" style={{width:w}}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {[
              ['09:00','Laura Martínez','Corte + Tinte','Clara M.','$85,00','Efectivo','completed'],
              ['09:30','Miguel Torres','Barba + Corte','Javier R.','$35,00','Tarjeta','inprogress'],
              ['08:30','Rocío Varela','Tinte completo','María L.','$95,00','Tarjeta','completed'],
              ['08:00','Fernando Leal','Corte caballero','Antonio P.','$28,00','Efectivo','completed'],
              ['08:45','Isabel Moreno','Manicura + Pedicura','Lucía S.','$75,00','Transferencia','completed'],
            ].map(([h,c,sv,e,amt,pay,st]) => (
              <tr key={h+c} className="hover:bg-[#FFFAF7] cursor-pointer transition-colors">
                <td className="px-3 py-2 border-b border-[#F5F5F5] font-mono">{h}</td>
                <td className="px-3 py-2 border-b border-[#F5F5F5] font-semibold">{c}</td>
                <td className="px-3 py-2 border-b border-[#F5F5F5] text-[#666]">{sv}</td>
                <td className="px-3 py-2 border-b border-[#F5F5F5] text-[#666]">{e}</td>
                <td className="px-3 py-2 border-b border-[#F5F5F5] font-bold">{amt}</td>
                <td className="px-3 py-2 border-b border-[#F5F5F5] text-[#666]">{pay}</td>
                <td className="px-3 py-2 border-b border-[#F5F5F5]"><StatusPill status={st} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
