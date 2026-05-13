import React from 'react';
import { C, STATUS, SEAT_STATE } from '@/lib/data';

export const cn = (...c) => c.filter(Boolean).join(' ');
export const fmt$ = (n) => '$' + Number(n).toLocaleString('es-ES',{minimumFractionDigits:2,maximumFractionDigits:2});
export const ini = (name) => (name||'').split(' ').map(n=>n[0]).slice(0,2).join('').toUpperCase();

export function Card({ children, className }) {
  return <div className={cn('bg-white border border-[#E2E2E2] rounded-lg overflow-hidden',className)}>{children}</div>;
}
export function CardHead({ icon, title, sub, children, iconColor='#F97316' }) {
  return (
    <div className="flex items-center gap-2 px-4 py-2.5 border-b border-[#E2E2E2] flex-shrink-0">
      {icon&&<span style={{color:iconColor,fontSize:14}}>{icon}</span>}
      <span className="text-[12px] font-bold text-[#1A1A1A]">{title}</span>
      {sub&&<span className="text-[10px] text-[#999] ml-auto">{sub}</span>}
      {children&&<div className={cn(!sub&&'ml-auto','flex items-center gap-2')}>{children}</div>}
    </div>
  );
}
export function CardBody({ children, className }) {
  return <div className={cn('p-4',className)}>{children}</div>;
}
export function Btn({ children, variant='default', size='sm', onClick, className, disabled }) {
  const v={
    default:'bg-white border-[#E2E2E2] text-[#666] hover:bg-[#F4F5F7] hover:text-[#1A1A1A]',
    primary:'bg-[#F97316] border-[#F97316] text-white hover:bg-[#EA6C10] font-semibold',
    danger: 'bg-white border-[#FECACA] text-[#DC2626] hover:bg-[#FEF2F2]',
    ghost:  'bg-transparent border-transparent text-[#666] hover:text-[#1A1A1A] hover:bg-[#F4F5F7]',
  };
  const s={xs:'px-2 py-0.5 text-[10px] rounded-md',sm:'px-3 py-1.5 text-[11px] rounded-lg',md:'px-4 py-2 text-[12px] rounded-lg'};
  return (
    <button onClick={onClick} disabled={disabled}
      className={cn('inline-flex items-center gap-1.5 border font-medium transition-all duration-150 cursor-pointer disabled:opacity-40',v[variant],s[size],className)}>
      {children}
    </button>
  );
}
export function StatusPill({ status }) {
  const s=STATUS[status]||STATUS.pending;
  return <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[9px] font-bold border" style={{background:s.bg,color:s.text,borderColor:s.border}}>{s.label}</span>;
}
export function SeatPill({ state }) {
  const s=SEAT_STATE[state]||SEAT_STATE.disabled;
  return <span className="inline-flex items-center gap-1 text-[10px] font-semibold" style={{color:s.text}}><span className="w-1.5 h-1.5 rounded-full inline-block" style={{background:s.dot}}/>{s.label}</span>;
}
export function VipBadge() {
  return <span className="text-[9px] font-bold px-1.5 py-px rounded-full bg-[#FFF7F0] text-[#EA6C10] border border-[#FED7AA]">★ VIP</span>;
}
export function Avatar({ name, color, size=28 }) {
  return <div className="rounded-[7px] flex items-center justify-center font-bold flex-shrink-0 text-white" style={{width:size,height:size,background:color,fontSize:size<32?10:12}}>{ini(name)}</div>;
}
export function StatCard({ label, value, delta, deltaUp, icon, accent='#F97316' }) {
  return (
    <div className="bg-white border border-[#E2E2E2] rounded-lg p-3.5 relative overflow-hidden hover:border-[#F97316] transition-colors cursor-default">
      <div className="absolute top-0 left-0 w-[3px] h-full rounded-l" style={{background:accent}}/>
      <div className="text-[10px] text-[#999] font-semibold uppercase tracking-wider mb-1.5">{label}</div>
      <div className="text-[20px] font-bold text-[#1A1A1A] tracking-tight mb-1">{value}</div>
      {delta!==undefined&&<div className="text-[10px] flex items-center gap-1" style={{color:deltaUp?'#16A34A':'#DC2626'}}>{deltaUp?'↑':'↓'} {delta}</div>}
      <div className="absolute right-3 top-3 text-[18px] opacity-10">{icon}</div>
    </div>
  );
}
export function Input({ placeholder, value, onChange, className, icon }) {
  return (
    <div className="relative">
      {icon&&<span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#999] text-xs">{icon}</span>}
      <input value={value} onChange={onChange} placeholder={placeholder}
        className={cn('w-full bg-white border border-[#E2E2E2] rounded-lg text-[11px] text-[#1A1A1A] placeholder-[#999] focus:outline-none focus:border-[#F97316] focus:ring-1 focus:ring-[rgba(249,115,22,0.2)] transition-all',icon?'pl-8 pr-3 py-1.5':'px-3 py-1.5',className)}/>
    </div>
  );
}
export function Select({ value, onChange, children, className }) {
  return (
    <select value={value} onChange={e=>onChange(e.target.value)}
      className={cn('bg-white border border-[#E2E2E2] rounded-lg text-[11px] text-[#666] px-3 py-1.5 focus:outline-none focus:border-[#F97316] cursor-pointer transition-all appearance-none',className)}>
      {children}
    </select>
  );
}
export function ProgressBar({ label, value, color='#F97316', suffix='%' }) {
  return (
    <div className="mb-2.5">
      <div className="flex justify-between mb-1 text-[10px]"><span className="text-[#666]">{label}</span><span className="text-[#999] font-mono">{value}{suffix}</span></div>
      <div className="h-1.5 bg-[#F0F0F0] rounded-full overflow-hidden"><div className="h-full rounded-full transition-all duration-700" style={{width:`${value}%`,background:color}}/></div>
    </div>
  );
}
export function LiveDot({ label='En línea' }) {
  return <span className="flex items-center gap-1.5 text-[10px] font-semibold text-[#16A34A]"><span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] blink"/>{label}</span>;
}
export function Table({ children }) {
  return <div className="overflow-x-auto"><table className="w-full border-collapse text-[11px]" style={{tableLayout:'fixed'}}>{children}</table></div>;
}
export function Th({ children, w }) {
  return <th className="bg-[#F8F8F8] px-3 py-2 text-left text-[9px] font-bold text-[#999] uppercase tracking-wider border-b border-[#E2E2E2]" style={w?{width:w}:{}}>{children}</th>;
}
export function Td({ children, className }) {
  return <td className={cn('px-3 py-2 border-b border-[#F5F5F5] text-[#1A1A1A] overflow-hidden text-ellipsis whitespace-nowrap',className)}>{children}</td>;
}
export function Tr({ children, onClick }) {
  return <tr onClick={onClick} className={cn('transition-colors',onClick?'cursor-pointer hover:bg-[#FFFAF7]':'hover:bg-[#FAFAFA]')}>{children}</tr>;
}
export function SeatCard({ seat, onClick, selected }) {
  const s=SEAT_STATE[seat.state]||SEAT_STATE.disabled;
  const icons={chair:'💺',bed:'🛏',wash:'🚿',nail:'💅'};
  return (
    <div onClick={()=>onClick&&onClick(seat)} className="rounded-lg border p-3 cursor-pointer transition-all" style={{background:selected?`${s.dot}12`:s.bg,borderColor:selected?s.dot:s.border,boxShadow:selected?`0 0 0 2px ${s.dot}30`:'none'}}>
      <div className="flex items-start justify-between mb-1.5">
        <span className="text-[13px] font-bold text-[#1A1A1A]">{seat.name}</span>
        <span className="text-base opacity-50">{icons[seat.type]||'◻'}</span>
      </div>
      <SeatPill state={seat.state}/>
      {seat.clientName&&<div className="text-[10px] text-[#666] mt-1 truncate">{seat.clientName}</div>}
      {seat.service&&<div className="text-[10px] text-[#999] truncate">{seat.service}</div>}
      {seat.endsAt&&<div className="text-[10px] font-mono text-[#999] mt-1">hasta {seat.endsAt}</div>}
    </div>
  );
}
