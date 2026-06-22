import { useMemo } from 'react';
import type { Receipt } from '../types';
import type { ViewState } from '../App';

interface DashboardViewProps {
  receipts: Receipt[];
  onNavigate: (view: ViewState) => void;
}

export function DashboardView({ receipts }: DashboardViewProps) {
  const stats = useMemo(() => {
    const necessaryAmount = receipts
      .filter(r => r.status === 'necessary')
      .reduce((sum, r) => sum + r.amount, 0);
      
    const unnecessaryAmount = receipts
      .filter(r => r.status === 'unnecessary')
      .reduce((sum, r) => sum + r.amount, 0);
      
    const total = necessaryAmount + unnecessaryAmount;
    
    return {
      necessaryAmount,
      unnecessaryAmount,
      total
    };
  }, [receipts]);

  return (
    <div className="h-full flex flex-col overflow-y-auto pb-10 animate-in fade-in duration-700 custom-scrollbar pr-2">
      
      <header className="mb-10 text-center mt-6">
        <h1 className="font-serif italic text-[4rem] leading-none text-dusty-gray font-normal tracking-wide">Report.</h1>
        <p className="font-pixel text-[10px] text-silver-dark tracking-[0.4em] mt-3 uppercase">
          Weekly log analysis
        </p>
      </header>

      {stats.total === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center opacity-60">
          <div className="font-serif italic text-5xl text-silver-dark mb-6">*</div>
          <p className="font-hand text-[2rem] text-dusty-gray mb-3">아직 기록이 없습니다.</p>
          <p className="font-pixel text-[10px] text-silver uppercase tracking-[0.2em]">No Data Generated</p>
        </div>
      ) : (
        <div className="flex flex-col gap-8 max-w-[360px] mx-auto w-full">
          <div className="text-center border-b border-silver/30 pb-8 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-pale-pink rounded-full blur-[40px] -z-10 opacity-50"></div>
            <p className="font-pixel text-[10px] text-silver tracking-[0.3em] uppercase mb-3">* Total Expense *</p>
            <div className="font-serif text-[2.5rem] text-ink tracking-tight italic">
              {stats.total.toLocaleString()} <span className="text-2xl text-dusty-gray">₩</span>
            </div>
          </div>

          <div className="flex gap-4">
            <div className="flex-1 fairy-window p-6 text-center group">
              <p className="font-serif italic text-xl text-rose-pink mb-1">Need.</p>
              <p className="font-hand text-2xl text-silver-dark mb-4">필수</p>
              <p className="font-sans font-medium text-lg text-ink">{stats.necessaryAmount.toLocaleString()} <span className="text-sm font-serif italic text-silver">₩</span></p>
            </div>
            <div className="flex-1 fairy-window p-6 text-center group">
              <p className="font-serif italic text-xl text-dusty-gray mb-1">Waste.</p>
              <p className="font-hand text-2xl text-silver-dark mb-4">낭비</p>
              <p className="font-sans font-medium text-lg text-ink">{stats.unnecessaryAmount.toLocaleString()} <span className="text-sm font-serif italic text-silver">₩</span></p>
            </div>
          </div>
          
          <div className="mt-6 pt-2">
             <div className="flex items-center justify-between mb-6">
                 <div className="flex items-center gap-3">
                     <span className="font-pixel text-rose-pink text-[10px]">*</span> 
                     <h2 className="font-serif italic text-[1.75rem] text-dusty-gray">History...</h2>
                 </div>
                 <button 
                   onClick={() => {
                     const headers = ['Merchant,Date,Amount,Status,Items'];
                     const rows = receipts.map(r => `"${r.merchant}","${r.date}",${r.amount},${r.status},"${r.items.join(' / ')}"`);
                     const blob = new Blob([headers.concat(rows).join('\n')], { type: 'text/csv' });
                     const url = URL.createObjectURL(blob);
                     const a = document.createElement('a');
                     a.href = url;
                     a.download = `receipt_log_${new Date().toISOString().split('T')[0]}.csv`;
                     document.body.appendChild(a);
                     a.click();
                     document.body.removeChild(a);
                     URL.revokeObjectURL(url);
                   }}
                   className="font-pixel text-[8px] tracking-[0.2em] border border-dusty-gray/30 text-dusty-gray px-4 py-2 rounded-sm hover:bg-pale-pink hover:border-pale-pink hover:text-ink transition-colors uppercase"
                 >
                   Export File
                 </button>
             </div>
             <div className="space-y-4">
               {receipts.filter(r => r.status !== 'unreviewed').map(receipt => (
                 <div key={receipt.id} className="flex justify-between items-center pb-3 border-b border-rose-pink/10 hover:border-rose-pink/40 transition-colors">
                   <div className="flex items-center gap-5">
                     <span className="font-pixel text-[10px] tracking-widest uppercase w-8 text-center bg-white/50 py-1 border border-silver/20">
                       {receipt.status === 'necessary' ? <span className="text-rose-pink">ND</span> : <span className="text-dusty-gray">WS</span>}
                     </span>
                     <div className="flex flex-col gap-1">
                       <h4 className="font-pixel text-xl text-ink leading-tight">{receipt.merchant}</h4>
                       <p className="font-pixel text-[8px] text-silver tracking-widest mt-1">{receipt.date}</p>
                     </div>
                   </div>
                   <span className="font-serif text-xl italic text-dusty-gray tracking-wide">{receipt.amount.toLocaleString()} <span className="text-sm">₩</span></span>
                 </div>
               ))}
             </div>
          </div>
        </div>
      )}
    </div>
  );
}
