import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout    from './components/layout/Layout'
import Login     from './pages/login'
import Home      from './pages/home'
import Calendar  from './pages/calendar'
import Queue     from './pages/queue'
import POS       from './pages/pos'
import Clients   from './pages/clients'
import Employees from './pages/employees'
import Services  from './pages/services'
import Products  from './pages/products'
import Sales     from './pages/sales'
import Invoices  from './pages/invoices'
import Schedule  from './pages/schedule'
import Closures  from './pages/closures'
import Absences  from './pages/absences'
import Coverages from './pages/coverages'

function PrivateRoute({ children }) {
  return localStorage.getItem('token') ? children : <Navigate to="/login" />
}

function WithLayout({ children }) {
  return <PrivateRoute><Layout>{children}</Layout></PrivateRoute>
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login"      element={<Login />} />
        <Route path="/"           element={<PrivateRoute><Home /></PrivateRoute>} />
        <Route path="/calendario" element={<WithLayout><Calendar /></WithLayout>} />
        <Route path="/espera"     element={<WithLayout><Queue /></WithLayout>} />
        <Route path="/caja"       element={<WithLayout><POS /></WithLayout>} />
        <Route path="/clientes"   element={<WithLayout><Clients /></WithLayout>} />
        <Route path="/empleados"  element={<WithLayout><Employees /></WithLayout>} />
        <Route path="/servicios"  element={<WithLayout><Services /></WithLayout>} />
        <Route path="/productos"  element={<WithLayout><Products /></WithLayout>} />
        <Route path="/ventas"     element={<WithLayout><Sales /></WithLayout>} />
        <Route path="/facturas"   element={<WithLayout><Invoices /></WithLayout>} />
        <Route path="/horarios"   element={<WithLayout><Schedule /></WithLayout>} />
        <Route path="/festivos"   element={<WithLayout><Closures /></WithLayout>} />
        <Route path="/ausencias"  element={<WithLayout><Absences /></WithLayout>} />
        <Route path="/coberturas" element={<WithLayout><Coverages /></WithLayout>} />
      </Routes>
    </BrowserRouter>
  )
}
