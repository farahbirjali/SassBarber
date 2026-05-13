import React from 'react';
import { useStore } from '@/store/useStore';
import { Card, CardHead, CardBody, Btn } from '@/components/ui';
import { SERVICES } from '@/lib/data';

export default function ServicesPage() {
  return (
    <div className="flex flex-col gap-3 fade-up">
      <Card>
        <CardHead icon="✦" title="Catálogo de servicios" sub={`${SERVICES.length} servicios`}>
          <Btn variant="primary" size="sm">+ Nuevo servicio</Btn>
        </CardHead>
        <table className="w-full border-collapse text-[11px]" style={{tableLayout:'fixed'}}>
          <thead><tr>{[['Servicio','160px'],['Categoría','100px'],['Duración','80px'],['Precio','70px'],['Color','60px'],['Acciones','90px']].map(([h,w])=>(
            <th key={h} className="bg-[#F8F8F8] px-3 py-2 text-left text-[9px] font-bold text-[#999] uppercase tracking-wider border-b border-[#E2E2E2]" style={{width:w}}>{h}</th>
          ))}</tr></thead>
          <tbody>
            {SERVICES.map(s=>(
              <tr key={s.id} className="hover:bg-[#FFFAF7] transition-colors">
                <td className="px-3 py-2.5 border-b border-[#F5F5F5]"><div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{background:s.color}}/><span className="font-semibold text-[#1A1A1A]">{s.name}</span></div></td>
                <td className="px-3 py-2.5 border-b border-[#F5F5F5] text-[#666]">{s.category}</td>
                <td className="px-3 py-2.5 border-b border-[#F5F5F5] font-mono text-[#666]">{s.duration} min</td>
                <td className="px-3 py-2.5 border-b border-[#F5F5F5] font-bold font-mono text-[#1A1A1A]">${s.price}</td>
                <td className="px-3 py-2.5 border-b border-[#F5F5F5]"><div className="w-5 h-5 rounded" style={{background:s.color}}/></td>
                <td className="px-3 py-2.5 border-b border-[#F5F5F5]"><div className="flex gap-1"><Btn variant="default" size="xs">Editar</Btn><Btn variant="danger" size="xs">✕</Btn></div></td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
