import React from 'react';
import { useStore } from '@/store/useStore';
import Sidebar from './Sidebar';
import Topbar from './Topbar';
import DashboardPage  from '@/pages/DashboardPage';
import CalendarPage   from '@/pages/CalendarPage';
import WaitingRoomPage from '@/pages/WaitingRoomPage';
import SeatsPage      from '@/pages/SeatsPage';
import EmployeesPage  from '@/pages/EmployeesPage';
import ClientsPage    from '@/pages/ClientsPage';
import InventoryPage  from '@/pages/InventoryPage';
import StatsPage      from '@/pages/StatsPage';
import ServicesPage   from '@/pages/ServicesPage';
import PosPage        from '@/pages/PosPage';

const VIEWS = {
  dashboard: DashboardPage,
  calendar:  CalendarPage,
  waiting:   WaitingRoomPage,
  seats:     SeatsPage,
  employees: EmployeesPage,
  clients:   ClientsPage,
  inventory: InventoryPage,
  stats:     StatsPage,
  services:  ServicesPage,
  pos:       PosPage,
};

function Placeholder({ title }) {
  return (
    <div className="flex items-center justify-center h-full text-[#999] text-[13px]">
      Módulo {title} — próximamente
    </div>
  );
}

export default function AppLayout() {
  const { currentView } = useStore();
  const Page = VIEWS[currentView] || (() => <Placeholder title={currentView} />);
  return (
    <div className="flex h-screen overflow-hidden bg-[#F4F5F7]">
      <Sidebar />
      <div className="flex flex-col flex-1 overflow-hidden min-w-0">
        <Topbar />
        <main className="flex-1 overflow-y-auto p-4">
          <Page />
        </main>
      </div>
    </div>
  );
}
