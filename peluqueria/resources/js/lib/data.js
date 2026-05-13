// ── Colors ──────────────────────────────────────────────
export const C = {
  brand:   '#F97316',
  brandD:  '#EA6C10',
  brandBg: '#FFF7F0',
  brandBd: '#FED7AA',
  sidebar: '#1E1E1E',
  bg:      '#F4F5F7',
  white:   '#FFFFFF',
  border:  '#E2E2E2',
  borderL: '#F0F0F0',
  text:    '#1A1A1A',
  text2:   '#666666',
  text3:   '#999999',
  green:   '#16A34A',
  greenBg: '#F0FDF4',
  greenBd: '#BBF7D0',
  red:     '#DC2626',
  redBg:   '#FEF2F2',
  redBd:   '#FECACA',
  blue:    '#2563EB',
  blueBg:  '#EFF6FF',
  blueBd:  '#BFDBFE',
  amber:   '#D97706',
  amberBg: '#FFFBEB',
  amberBd: '#FDE68A',
};

// ── Employee palette ─────────────────────────────────────
export const EMP_COLORS = [
  '#F97316','#2563EB','#EC4899','#D97706','#16A34A','#7C3AED','#0891B2',
];

// ── Seat states ──────────────────────────────────────────
export const SEAT_STATE = {
  available:   { label:'Disponible',    bg:'#F0FDF4', border:'#BBF7D0', text:'#16A34A', dot:'#16A34A' },
  occupied:    { label:'Ocupado',       bg:'#EFF6FF', border:'#BFDBFE', text:'#2563EB', dot:'#2563EB' },
  cleaning:    { label:'Limpieza',      bg:'#FFF7F0', border:'#FED7AA', text:'#EA6C10', dot:'#F97316' },
  maintenance: { label:'Mantenimiento', bg:'#FEF2F2', border:'#FECACA', text:'#DC2626', dot:'#DC2626' },
  disabled:    { label:'Desactivado',   bg:'#F9FAFB', border:'#E5E7EB', text:'#9CA3AF', dot:'#D1D5DB' },
};

// ── Status pills ─────────────────────────────────────────
export const STATUS = {
  confirmed:  { label:'Confirmado',  bg:'#F0FDF4', text:'#15803D', border:'#BBF7D0' },
  pending:    { label:'Pendiente',   bg:'#FFF7F0', text:'#EA6C10', border:'#FED7AA' },
  inprogress: { label:'En curso',    bg:'#EFF6FF', text:'#1D4ED8', border:'#BFDBFE' },
  waiting:    { label:'Esperando',   bg:'#F9FAFB', text:'#6B7280', border:'#E5E7EB' },
  completed:  { label:'Completado',  bg:'#F0FDF4', text:'#15803D', border:'#BBF7D0' },
  cancelled:  { label:'Cancelado',   bg:'#FEF2F2', text:'#DC2626', border:'#FECACA' },
};

export const PRIO_COLOR = { high:'#DC2626', medium:'#D97706', low:'#9CA3AF' };

// ── Nav structure ────────────────────────────────────────
export const NAV = [
  { section: 'Principal', items: [
    { id:'dashboard', label:'Dashboard',      icon:'⊞' },
    { id:'calendar',  label:'Turnos',         icon:'▦', badge:'turnos' },
    { id:'waiting',   label:'Lista de Espera',icon:'◷', badge:'waiting', badgeRed:true },
    { id:'seats',     label:'Puestos',        icon:'▣' },
  ]},
  { section: 'Gestión', items: [
    { id:'clients',   label:'Clientes',   icon:'◎' },
    { id:'employees', label:'Empleados',  icon:'◈' },
    { id:'services',  label:'Servicios',  icon:'✦' },
    { id:'inventory', label:'Stock',      icon:'▤', badge:'stock', badgeRed:true },
  ]},
  { section: 'Caja', items: [
    { id:'pos',      label:'Punto de Venta', icon:'◉' },
    { id:'billing',  label:'Facturación',    icon:'◇' },
    { id:'stats',    label:'Estadísticas',   icon:'◰' },
  ]},
  { section: 'Sistema', items: [
    { id:'settings', label:'Configuración', icon:'⚙' },
  ]},
];

// ── Mock data ────────────────────────────────────────────
export const EMPLOYEES = [
  { id:1, name:'Clara Mesa',     initials:'CM', role:'Estilista Senior', color:'#F97316', status:'active',  revenue:340, appts:6,  commission:0.35 },
  { id:2, name:'Javier Romero',  initials:'JR', role:'Barbero',          color:'#2563EB', status:'active',  revenue:210, appts:5,  commission:0.30 },
  { id:3, name:'María López',    initials:'ML', role:'Colorista',        color:'#EC4899', status:'active',  revenue:285, appts:4,  commission:0.35 },
  { id:4, name:'Antonio Pérez',  initials:'AP', role:'Estilista',        color:'#D97706', status:'break',   revenue:195, appts:4,  commission:0.30 },
  { id:5, name:'Lucía Soto',     initials:'LS', role:'Nail Tech',        color:'#16A34A', status:'active',  revenue:180, appts:3,  commission:0.32 },
  { id:6, name:'Roberto García', initials:'RG', role:'Estilista',        color:'#9CA3AF', status:'off',     revenue:0,   appts:0,  commission:0.30 },
  { id:7, name:'Paula Moreno',   initials:'PM', role:'Recepcionista',    color:'#7C3AED', status:'active',  revenue:0,   appts:0,  commission:0.00 },
];

export const SEATS = [
  { id:1, name:'Silla 1',  type:'chair', state:'occupied',   employeeId:1, clientName:'Laura Martínez', service:'Corte+Tinte',   endsAt:'10:30' },
  { id:2, name:'Silla 2',  type:'chair', state:'available',  employeeId:null, clientName:null, service:null, endsAt:null },
  { id:3, name:'Silla 3',  type:'chair', state:'occupied',   employeeId:2, clientName:'Miguel Torres',  service:'Barba',         endsAt:'10:00' },
  { id:4, name:'Silla 4',  type:'chair', state:'cleaning',   employeeId:null, clientName:null, service:null, endsAt:null },
  { id:5, name:'Cama 1',   type:'bed',   state:'occupied',   employeeId:3, clientName:'Ana García',     service:'Keratina',      endsAt:'11:30' },
  { id:6, name:'Cama 2',   type:'bed',   state:'available',  employeeId:null, clientName:null, service:null, endsAt:null },
  { id:7, name:'Lavado 1', type:'wash',  state:'maintenance',employeeId:null, clientName:null, service:null, endsAt:null },
  { id:8, name:'Nail Spa', type:'nail',  state:'available',  employeeId:5,  clientName:null, service:null, endsAt:null },
];

export const WAITING = [
  { id:1, name:'Ramón Gil',    service:'Corte + Barba',  waitMinutes:23, priority:'high',   walkin:false },
  { id:2, name:'Isabel Vega',  service:'Tinte completo', waitMinutes:18, priority:'high',   walkin:false },
  { id:3, name:'Tomás Díaz',   service:'Corte',          waitMinutes:11, priority:'medium', walkin:false },
  { id:4, name:'Walk-in',      service:'Sin asignar',    waitMinutes:4,  priority:'low',    walkin:true  },
];

export const APPOINTMENTS = [
  { id:1,  title:'Laura M.',    start:'2026-05-12T09:00', end:'2026-05-12T10:30', employeeId:1, color:'#F97316', status:'completed',  amount:85  },
  { id:2,  title:'Miguel T.',   start:'2026-05-12T09:30', end:'2026-05-12T10:00', employeeId:2, color:'#2563EB', status:'inprogress',  amount:35  },
  { id:3,  title:'Ana G.',      start:'2026-05-12T10:00', end:'2026-05-12T11:30', employeeId:5, color:'#16A34A', status:'waiting',     amount:60  },
  { id:4,  title:'Carlos R.',   start:'2026-05-12T10:30', end:'2026-05-12T11:00', employeeId:4, color:'#D97706', status:'pending',     amount:25  },
  { id:5,  title:'Sofía H.',    start:'2026-05-12T11:00', end:'2026-05-12T13:00', employeeId:3, color:'#EC4899', status:'confirmed',   amount:120 },
  { id:6,  title:'Pedro S.',    start:'2026-05-12T11:30', end:'2026-05-12T13:00', employeeId:1, color:'#F97316', status:'confirmed',   amount:75  },
  { id:7,  title:'Rosa M.',     start:'2026-05-12T14:00', end:'2026-05-12T14:45', employeeId:4, color:'#D97706', status:'confirmed',   amount:30  },
  { id:8,  title:'Jorge V.',    start:'2026-05-12T15:30', end:'2026-05-12T16:00', employeeId:2, color:'#2563EB', status:'confirmed',   amount:20  },
  { id:9,  title:'Marta P.',    start:'2026-05-13T10:00', end:'2026-05-13T11:30', employeeId:5, color:'#16A34A', status:'confirmed',   amount:45  },
  { id:10, title:'Luis R.',     start:'2026-05-14T09:00', end:'2026-05-14T11:00', employeeId:3, color:'#EC4899', status:'confirmed',   amount:90  },
  { id:11, title:'Carmen D.',   start:'2026-05-15T10:30', end:'2026-05-15T12:00', employeeId:1, color:'#F97316', status:'confirmed',   amount:110 },
  { id:12, title:'Noel B.',     start:'2026-05-16T09:00', end:'2026-05-16T09:30', employeeId:2, color:'#2563EB', status:'confirmed',   amount:22  },
];

export const CLIENTS = [
  { id:1, name:'Laura Martínez',  phone:'+34 612 345 678', email:'laura@mail.com',  visits:24, spent:1840, lastVisit:'Hoy',       vip:true,  notes:'Alérgica a amoniaco',      color:'#F97316' },
  { id:2, name:'Ana García',      phone:'+34 623 456 789', email:'ana@mail.com',    visits:18, spent:1200, lastVisit:'Hoy',       vip:false, notes:'',                         color:'#2563EB' },
  { id:3, name:'Miguel Torres',   phone:'+34 634 567 890', email:'miguel@mail.com', visits:12, spent:540,  lastVisit:'Hoy',       vip:false, notes:'Corte siempre máquina nº3', color:'#16A34A' },
  { id:4, name:'Sofía Hernández', phone:'+34 645 678 901', email:'sofia@mail.com',  visits:31, spent:2650, lastVisit:'Hace 3d',   vip:true,  notes:'Cliente VIP desde 2022',    color:'#EC4899' },
  { id:5, name:'Carlos Ruiz',     phone:'+34 656 789 012', email:'carlos@mail.com', visits:8,  spent:320,  lastVisit:'Hoy',       vip:false, notes:'',                         color:'#D97706' },
  { id:6, name:'Rocío Varela',    phone:'+34 667 890 123', email:'rocio@mail.com',  visits:45, spent:3780, lastVisit:'Hace 1sem', vip:true,  notes:'Prefiere horario mañana',   color:'#7C3AED' },
];

export const INVENTORY = [
  { id:1, name:'Tinte Loreal 6.0',      category:'Coloración', stock:2,  minStock:5,  unit:'uds',    price:12.50, supplier:'Loreal Pro',   alert:true  },
  { id:2, name:'Champú profesional 1L', category:'Tratamiento',stock:3,  minStock:8,  unit:'botes',  price:18.00, supplier:'Schwarzkopf',  alert:true  },
  { id:3, name:'Fijador Extra Fuerte',  category:'Styling',    stock:1,  minStock:4,  unit:'uds',    price:9.80,  supplier:'Revlon Prof',  alert:true  },
  { id:4, name:'Aceite argán 100ml',    category:'Tratamiento',stock:12, minStock:6,  unit:'frascos',price:22.00, supplier:'Moroccanoil',  alert:false },
  { id:5, name:'Gel color uñas',        category:'Nail',       stock:8,  minStock:10, unit:'uds',    price:15.00, supplier:'OPI Pro',      alert:true  },
  { id:6, name:'Tijeras Jaguar 5.5"',   category:'Herramienta',stock:4,  minStock:2,  unit:'uds',    price:89.00, supplier:'Jaguar',       alert:false },
  { id:7, name:'Capa de corte',         category:'Accesorio',  stock:18, minStock:10, unit:'uds',    price:7.50,  supplier:'General',      alert:false },
  { id:8, name:'Decoloración polvo',    category:'Coloración', stock:6,  minStock:4,  unit:'kg',     price:34.00, supplier:'Loreal Pro',   alert:false },
];

export const WEEK_REVENUE = [
  { day:'L', val:620  },
  { day:'M', val:840  },
  { day:'X', val:720  },
  { day:'J', val:1100 },
  { day:'V', val:960  },
  { day:'S', val:1380 },
  { day:'H', val:1247, today:true },
];

export const SERVICES = [
  { id:1, name:'Corte de cabello',    category:'Básico',     duration:30,  price:25,  color:'#F97316' },
  { id:2, name:'Tinte / Coloración',  category:'Color',      duration:90,  price:65,  color:'#EC4899' },
  { id:3, name:'Keratina',            category:'Tratamiento',duration:120, price:110, color:'#7C3AED' },
  { id:4, name:'Barba + perfilado',   category:'Barbería',   duration:30,  price:20,  color:'#2563EB' },
  { id:5, name:'Manicura',            category:'Uñas',       duration:45,  price:35,  color:'#16A34A' },
  { id:6, name:'Pedicura',            category:'Uñas',       duration:60,  price:40,  color:'#16A34A' },
  { id:7, name:'Lifting de pestañas', category:'Estética',   duration:60,  price:55,  color:'#D97706' },
  { id:8, name:'Depilación facial',   category:'Estética',   duration:30,  price:30,  color:'#0891B2' },
];
