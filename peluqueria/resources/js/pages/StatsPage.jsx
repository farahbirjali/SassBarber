import React from 'react';
import { BarChart,Bar,LineChart,Line,PieChart,Pie,Cell,XAxis,YAxis,Tooltip,ResponsiveContainer,CartesianGrid } from 'recharts';
import { Card, CardHead, CardBody, ProgressBar } from '@/components/ui';

const TT = {background:'#fff',border:'1px solid #E2E2E2',borderRadius:6,fontSize:11,color:'#1A1A1A'};
const MONTHS = [{m:'Ene',rev:12400,appts:240},{m:'Feb',rev:13800,appts:265},{m:'Mar',rev:15200,appts:298},{m:'Abr',rev:14900,appts:285},{m:'May',rev:18420,appts:312}];
const SERVICES = [{name:'Corte',v:35,c:'#F97316'},{name:'Tinte',v:28,c:'#EC4899'},{name:'Tratamiento',v:18,c:'#2563EB'},{name:'Barba',v:12,c:'#D97706'},{name:'Nail',v:7,c:'#16A34A'}];
const HOURS = [{h:'9h',l:60},{h:'10h',l:85},{h:'11h',l:95},{h:'12h',l:100},{h:'13h',l:70},{h:'14h',l:40},{h:'15h',l:75},{h:'16h',l:90},{h:'17h',l:80},{h:'18h',l:65},{h:'19h',l:30}];

export default function StatsPage() {
  return (
    <div className="flex flex-col gap-3 fade-up">
      <div className="grid grid-cols-5 gap-3">
        {[{l:'Ingresos mes',v:'$18.420',d:'+22%',c:'#F97316'},{l:'Citas mes',v:'312',d:'+15%',c:'#2563EB'},{l:'Nuevos clientes',v:'48',d:'+8',c:'#16A34A'},{l:'Retención',v:'78%',d:'+3%',c:'#D97706'},{l:'Satisfacción',v:'4.8★',d:'+0.2',c:'#EC4899'}].map(s=>(
          <div key={s.l} className="bg-white border border-[#E2E2E2] rounded-lg p-3.5">
            <div className="text-[10px] font-bold text-[#999] uppercase tracking-wider mb-1">{s.l}</div>
            <div className="text-[18px] font-bold mb-1" style={{color:s.c}}>{s.v}</div>
            <div className="text-[10px] text-[#16A34A] font-semibold">↑ {s.d} vs mes anterior</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-[1fr_240px] gap-3">
        <Card>
          <CardHead icon="◰" title="Ingresos y citas — 2026" sub="Enero → Mayo" />
          <CardBody>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={MONTHS} margin={{top:4,right:4,bottom:0,left:-15}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" vertical={false}/>
                <XAxis dataKey="m" tick={{fill:'#999',fontSize:10,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fill:'#999',fontSize:10}} axisLine={false} tickLine={false}/>
                <Tooltip contentStyle={TT} formatter={(v,n)=>[n==='rev'?`$${v}`:v,n==='rev'?'Ingresos':'Citas']}/>
                <Bar dataKey="rev"   fill="#F97316" radius={[4,4,0,0]} fillOpacity={0.85}/>
                <Bar dataKey="appts" fill="#FED7AA" radius={[4,4,0,0]} fillOpacity={0.7}/>
              </BarChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
        <Card>
          <CardHead icon="◎" title="Servicios" />
          <CardBody>
            <ResponsiveContainer width="100%" height={120}>
              <PieChart>
                <Pie data={SERVICES} cx="50%" cy="50%" innerRadius={35} outerRadius={55} paddingAngle={3} dataKey="v">
                  {SERVICES.map((e,i) => <Cell key={i} fill={e.c} fillOpacity={0.85}/>)}
                </Pie>
                <Tooltip contentStyle={TT} formatter={v=>[`${v}%`,'%']}/>
              </PieChart>
            </ResponsiveContainer>
            {SERVICES.map(s=>(
              <div key={s.name} className="flex items-center gap-2 mb-1 last:mb-0">
                <span className="w-2 h-2 rounded-full flex-shrink-0" style={{background:s.c}}/>
                <span className="text-[10px] text-[#666] flex-1">{s.name}</span>
                <span className="text-[10px] font-mono text-[#999]">{s.v}%</span>
              </div>
            ))}
          </CardBody>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <Card>
          <CardHead icon="◷" title="Horas pico" />
          <CardBody>
            <ResponsiveContainer width="100%" height={120}>
              <LineChart data={HOURS} margin={{top:4,right:4,bottom:0,left:-15}}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0F0F0" vertical={false}/>
                <XAxis dataKey="h" tick={{fill:'#999',fontSize:9,fontFamily:'JetBrains Mono'}} axisLine={false} tickLine={false}/>
                <YAxis tick={{fill:'#999',fontSize:9}} axisLine={false} tickLine={false} domain={[0,100]}/>
                <Tooltip contentStyle={TT} formatter={v=>[`${v}%`,'Ocupación']}/>
                <Line type="monotone" dataKey="l" stroke="#F97316" strokeWidth={2} dot={false}/>
              </LineChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>
        <Card>
          <CardHead icon="◈" title="Productividad empleados" sub="mes actual" />
          <CardBody>
            {[{n:'Clara Mesa',r:6120,p:92,c:'#F97316'},{n:'María López',r:5130,p:85,c:'#EC4899'},{n:'Antonio Pérez',r:4680,p:78,c:'#D97706'},{n:'Javier Romero',r:3780,p:72,c:'#2563EB'},{n:'Lucía Soto',r:3240,p:65,c:'#16A34A'}].map(e=>(
              <ProgressBar key={e.n} label={`${e.n} · $${e.r.toLocaleString()}`} value={e.p} color={e.c}/>
            ))}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
