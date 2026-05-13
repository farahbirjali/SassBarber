import { create } from 'zustand';
import { EMPLOYEES, SEATS, WAITING, APPOINTMENTS, CLIENTS, INVENTORY } from '@/lib/data';

export const useStore = create((set) => ({
  employees:    EMPLOYEES,
  seats:        [...SEATS],
  waiting:      [...WAITING],
  appointments: [...APPOINTMENTS],
  clients:      CLIENTS,
  inventory:    INVENTORY,
  currentView:  'dashboard',
  stats: { revenueToday:1247, apptToday:24, activeEmp:6, waitingCount:4, avgTicket:52 },

  setView: (v) => set({ currentView: v }),

  updateSeatState: (id, state) =>
    set(s => ({ seats: s.seats.map(x => x.id===id ? {...x,state} : x) })),

  assignWaiting: (waitId, seatId) => set(s => {
    const w = s.waiting.find(x => x.id===waitId);
    if (!w) return {};
    return {
      waiting: s.waiting.filter(x => x.id!==waitId),
      seats:   s.seats.map(x => x.id===seatId ? {...x,state:'occupied',clientName:w.name,service:w.service} : x),
      stats:   {...s.stats, waitingCount: Math.max(0,s.stats.waitingCount-1)},
    };
  }),
  removeWaiting: (id) => set(s => ({
    waiting: s.waiting.filter(x => x.id!==id),
    stats:   {...s.stats, waitingCount: Math.max(0,s.stats.waitingCount-1)},
  })),
  addWalkin: (name, service) => set(s => ({
    waiting: [...s.waiting, {id:Date.now(),name:name||'Walk-in',service:service||'Sin asignar',waitMinutes:0,priority:'medium',walkin:true}],
    stats:   {...s.stats, waitingCount:s.stats.waitingCount+1},
  })),
  setEmpStatus: (id, status) =>
    set(s => ({ employees: s.employees.map(e => e.id===id ? {...e,status} : e) })),
  adjustStock: (id, delta) =>
    set(s => ({ inventory: s.inventory.map(i => i.id===id ? {...i,stock:Math.max(0,i.stock+delta),alert:(i.stock+delta)<=i.minStock} : i) })),
}));
