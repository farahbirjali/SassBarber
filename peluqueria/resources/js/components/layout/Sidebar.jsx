import React from 'react';
import { useStore } from '@/store/useStore';
import { NAV } from '@/lib/data';

export default function Sidebar() {
  const { currentView, setView, waiting, inventory } = useStore();
  const alertStock = inventory.filter(i=>i.alert).length;
  const alertWait  = waiting.length;

  function badge(item) {
    if (item.badge==='waiting')  return alertWait  > 0 ? alertWait  : null;
    if (item.badge==='stock')    return alertStock  > 0 ? alertStock  : null;
    if (item.badge==='turnos')   return 8;
    return null;
  }

  return (
    <aside className="w-[190px] min-w-[190px] bg-[#1E1E1E] flex flex-col h-full overflow-hidden">
      {/* Logo */}
      <div className="bg-[#F97316] px-4 py-3 flex items-center gap-2.5 flex-shrink-0">
        <div className="w-7 h-7 bg-white rounded-md flex items-center justify-center text-[11px] font-black text-[#F97316] flex-shrink-0">XS</div>
        <div>
          <div className="text-[14px] font-bold text-white leading-tight">XScissors</div>
          <div className="text-[9px] text-white/70">Peluquería Sol</div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto py-1">
        {NAV.map(group => (
          <div key={group.section} className="mb-1">
            <div className="px-4 pt-3 pb-1 text-[9px] font-bold text-[#555] uppercase tracking-widest">
              {group.section}
            </div>
            {group.items.map(item => {
              const b = badge(item);
              const active = currentView === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setView(item.id)}
                  className={[
                    'w-full flex items-center gap-2.5 px-4 py-[7px] text-[12px] border-l-[3px] transition-all text-left',
                    active
                      ? 'bg-[rgba(249,115,22,0.15)] text-[#F97316] border-[#F97316] font-semibold'
                      : 'text-[#AAA] border-transparent hover:bg-[#2A2A2A] hover:text-white',
                  ].join(' ')}
                >
                  <span className="text-sm w-4 text-center flex-shrink-0">{item.icon}</span>
                  <span className="flex-1 truncate">{item.label}</span>
                  {b !== null && (
                    <span className={[
                      'text-[9px] font-bold px-1.5 py-px rounded-full flex-shrink-0',
                      item.badgeRed ? 'bg-[#DC2626] text-white' : 'bg-[#F97316] text-white',
                    ].join(' ')}>
                      {b}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      {/* User */}
      <div className="border-t border-[#333] p-3 flex-shrink-0">
        <div className="flex items-center gap-2 cursor-pointer px-1 py-1 rounded-lg hover:bg-[#2A2A2A] transition-colors">
          <div className="w-7 h-7 rounded-[7px] bg-[#F97316] flex items-center justify-center text-[10px] font-bold text-white flex-shrink-0">RC</div>
          <div className="min-w-0">
            <div className="text-[11px] font-semibold text-[#CCC] truncate">Recepción</div>
            <div className="text-[9px] text-[#555] truncate">Admin · Peluquería Sol</div>
          </div>
          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] flex-shrink-0 ml-auto" />
        </div>
      </div>
    </aside>
  );
}
