import React, { useState, useEffect } from 'react';
import { useStore } from '@/store/useStore';
import { Btn, LiveDot } from '@/components/ui';

const TITLES = {
  dashboard:'Dashboard', calendar:'Agenda de Turnos', waiting:'Lista de Espera',
  seats:'Puestos Físicos', clients:'Clientes', employees:'Empleados',
  services:'Servicios', inventory:'Inventario / Stock',
  pos:'Punto de Venta', billing:'Facturación', stats:'Estadísticas', settings:'Configuración',
};

export default function Topbar() {
  const { currentView, setView } = useStore();
  const [time, setTime] = useState('');
  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString('es-ES'));
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, []);

  return (
    <header className="h-11 bg-white border-b border-[#E2E2E2] flex items-center px-4 gap-3 flex-shrink-0">
      <h1 className="text-[14px] font-bold text-[#1A1A1A]">{TITLES[currentView] || 'XScissors'}</h1>
      <div className="w-px h-4 bg-[#E2E2E2]" />
      <LiveDot />
      <div className="ml-auto flex items-center gap-2">
        <span className="font-mono text-[10px] text-[#999] bg-[#F4F5F7] border border-[#E2E2E2] px-2 py-1 rounded-md">{time}</span>
        <Btn variant="default" size="sm" onClick={() => setView('calendar')}>+ Turno</Btn>
        <Btn variant="default" size="sm" onClick={() => setView('waiting')}>Walk-in</Btn>
        <Btn variant="primary" size="sm" onClick={() => setView('pos')}>💰 Cobrar</Btn>
      </div>
    </header>
  );
}
