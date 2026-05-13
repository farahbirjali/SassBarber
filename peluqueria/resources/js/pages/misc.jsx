import React from 'react';
import { Card, CardHeader, CardTitle, CardBody, Button } from '@/components/ui';

export function BillingPage() {
    const invoices = [
        { id: 'F-2026-0312', client: 'Laura Martínez', amount: 85,  date: '12/05/2026', status: 'paid'    },
        { id: 'F-2026-0311', client: 'Miguel Torres',  amount: 35,  date: '12/05/2026', status: 'paid'    },
        { id: 'F-2026-0310', client: 'Sofía Hernández',amount: 120, date: '11/05/2026', status: 'pending' },
        { id: 'F-2026-0309', client: 'Carlos Ruiz',    amount: 25,  date: '10/05/2026', status: 'paid'    },
    ];
    const ST = {
        paid:    { bg:'rgba(34,197,94,0.1)', text:'#22c55e', border:'rgba(34,197,94,0.2)',  label:'Pagada'   },
        pending: { bg:'rgba(245,158,11,0.1)',text:'#f59e0b', border:'rgba(245,158,11,0.2)', label:'Pendiente'},
    };
    return (
        <div className="flex flex-col gap-4 animate-fade-in">
            <div className="grid grid-cols-3 gap-3">
                {[
                    { label:'Facturado este mes', value:'€18,420', color:'#6366f1' },
                    { label:'Facturas emitidas',  value:'312',      color:'#06b6d4' },
                    { label:'Pendiente de cobro', value:'€340',     color:'#f59e0b' },
                ].map(s=>(
                    <div key={s.label} className="bg-[#18181b] border border-[#2a2a32] rounded-xl p-4">
                        <div className="text-[11px] text-[#5a5a68] uppercase tracking-wider font-semibold">{s.label}</div>
                        <div className="text-[22px] font-semibold font-mono mt-1" style={{color:s.color}}>{s.value}</div>
                    </div>
                ))}
            </div>
            <Card>
                <CardHeader>
                    <CardTitle>Facturas recientes</CardTitle>
                    <Button variant="primary" size="sm" className="ml-auto">+ Nueva factura</Button>
                </CardHeader>
                <CardBody className="p-0">
                    <div className="grid grid-cols-[1fr_1.5fr_80px_100px_80px] px-4 py-2.5 border-b border-[#2a2a32] bg-[#1e1e23]">
                        {['Nº Factura','Cliente','Importe','Fecha','Estado'].map(h=>(
                            <div key={h} className="text-[10px] font-semibold text-[#5a5a68] uppercase tracking-wider">{h}</div>
                        ))}
                    </div>
                    {invoices.map(inv=>(
                        <div key={inv.id} className="grid grid-cols-[1fr_1.5fr_80px_100px_80px] px-4 py-3 border-b border-[#2a2a32] hover:bg-[#1e1e23] items-center last:border-0">
                            <span className="font-mono text-[12px] text-[#818cf8]">{inv.id}</span>
                            <span className="text-[13px] text-[#f0f0f2]">{inv.client}</span>
                            <span className="font-mono text-[13px] font-medium text-[#f0f0f2]">€{inv.amount}</span>
                            <span className="text-[11px] text-[#5a5a68]">{inv.date}</span>
                            <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border"
                                style={{background:ST[inv.status].bg,color:ST[inv.status].text,borderColor:ST[inv.status].border}}>
                                {ST[inv.status].label}
                            </span>
                        </div>
                    ))}
                </CardBody>
            </Card>
            <div className="bg-[rgba(99,102,241,0.06)] border border-[rgba(99,102,241,0.15)] rounded-xl p-4 text-[12px] text-[#9898a8]">
                🔗 Integración con AEAT / TicketBAI disponible próximamente. Contacta con soporte para activarla.
            </div>
        </div>
    );
}

export function SettingsPage() {
    const sections = [
        { title: 'Perfil del negocio', desc: 'Nombre, dirección, logo, horario de apertura', icon: '◇' },
        { title: 'Roles y permisos',   desc: 'Admin · Manager · Recepción · Empleado', icon: '◈' },
        { title: 'Servicios y precios',desc: 'Catálogo de servicios, duraciones y precios', icon: '▦' },
        { title: 'Notificaciones',     desc: 'WhatsApp, email, recordatorios automáticos', icon: '◯' },
        { title: 'WebSocket / API',    desc: 'Tiempo real, webhooks, integración externa', icon: '⬡' },
        { title: 'Integraciones',      desc: 'Mercado Libre, Tienda Nube, bancos', icon: '◰' },
        { title: 'Base de datos',      desc: 'PostgreSQL · Backup · Exportar datos', icon: '◫' },
        { title: 'Seguridad',          desc: '2FA, sesiones, contraseñas, auditoría', icon: '◻' },
    ];
    return (
        <div className="flex flex-col gap-4 animate-fade-in">
            <div className="grid grid-cols-2 gap-3">
                {sections.map(s=>(
                    <div key={s.title} className="bg-[#18181b] border border-[#2a2a32] rounded-xl p-4 hover:bg-[#1e1e23] hover:border-[#353540] cursor-pointer transition-all">
                        <div className="flex items-center gap-3">
                            <span className="text-xl opacity-50">{s.icon}</span>
                            <div>
                                <div className="text-[13px] font-semibold text-[#f0f0f2]">{s.title}</div>
                                <div className="text-[11px] text-[#5a5a68] mt-0.5">{s.desc}</div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>
            <div className="bg-[#18181b] border border-[#2a2a32] rounded-xl p-4 text-[11px] text-[#5a5a68]">
                Shear OS ERP v2.0 · Laravel 13 · React 19 · Tailwind v4 · PostgreSQL · WebSockets
            </div>
        </div>
    );
}

export default BillingPage;
