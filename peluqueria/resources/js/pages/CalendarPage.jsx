import React, { useRef, useState } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useStore } from '@/store/useStore';
import { Card, CardHead, CardBody, Btn, Select } from '@/components/ui';

const ES = {
  code:'es', week:{dow:1,doy:4},
  buttonText:{prev:'‹',next:'›',today:'Hoy',month:'Mes',week:'Semana',day:'Día'},
  allDayText:'Todo el día', moreLinkText:'más', noEventsText:'Sin eventos',
};

export default function CalendarPage() {
  const { appointments, employees } = useStore();
  const calRef = useRef(null);
  const [view, setView]     = useState('timeGridWeek');
  const [empF, setEmpF]     = useState('all');
  const [events, setEvents] = useState(appointments.map(a => ({
    id:String(a.id), title:a.title, start:a.start, end:a.end,
    backgroundColor:a.color+'cc', borderColor:a.color, textColor:'#fff',
    extendedProps:{status:a.status,employeeId:a.employeeId,amount:a.amount},
  })));

  const filtered = empF==='all' ? events : events.filter(e=>String(e.extendedProps.employeeId)===empF);

  function changeView(v) { setView(v); calRef.current?.getApi().changeView(v); }
  function onDrop({event}) { setEvents(p=>p.map(e=>e.id===event.id?{...e,start:event.startStr,end:event.endStr}:e)); }

  return (
    <div className="flex flex-col gap-3 fade-up h-full">
      <div className="flex items-center gap-3 flex-wrap bg-white border border-[#E2E2E2] rounded-lg px-4 py-2.5">
        <div className="flex bg-[#F4F5F7] rounded-lg p-0.5 gap-0.5">
          {[['Día','timeGridDay'],['Semana','timeGridWeek'],['Mes','dayGridMonth']].map(([l,v])=>(
            <button key={v} onClick={()=>changeView(v)}
              className={['px-3 py-1.5 text-[11px] font-semibold rounded-md transition-all',view===v?'bg-white text-[#F97316] border border-[#E2E2E2]':'text-[#999] hover:text-[#1A1A1A]'].join(' ')}>
              {l}
            </button>
          ))}
        </div>
        <Select value={empF} onChange={setEmpF} className="min-w-[160px]">
          <option value="all">Todos los empleados</option>
          {employees.map(e=><option key={e.id} value={String(e.id)}>{e.name}</option>)}
        </Select>
        <div className="flex items-center gap-3">
          {employees.slice(0,5).map(e=>(
            <div key={e.id} className="flex items-center gap-1.5 text-[10px] text-[#666]">
              <span className="w-2 h-2 rounded-full" style={{background:e.color}}/>{e.name.split(' ')[0]}
            </div>
          ))}
        </div>
        <div className="ml-auto"><Btn variant="primary" size="sm">+ Nuevo turno</Btn></div>
      </div>

      <Card className="flex-1" style={{minHeight:520}}>
        <CardBody className="p-0" style={{height:520}}>
          <FullCalendar ref={calRef} plugins={[dayGridPlugin,timeGridPlugin,interactionPlugin]}
            initialView={view} locale={ES}
            headerToolbar={{left:'prev,next today',center:'title',right:''}}
            events={filtered} editable droppable selectable nowIndicator height="100%"
            slotMinTime="08:00:00" slotMaxTime="21:00:00" slotDuration="00:30:00" allDaySlot={false}
            eventDrop={onDrop} eventResize={onDrop}
            dayHeaderFormat={{weekday:'short',day:'numeric'}}
            eventTimeFormat={{hour:'2-digit',minute:'2-digit',hour12:false}} />
        </CardBody>
      </Card>
    </div>
  );
}
