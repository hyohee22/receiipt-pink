import type { Receipt } from '../types';
import type { ViewState } from '../App';

interface HomeViewProps {
  receipts: Receipt[];
  onNavigate: (view: ViewState) => void;
}

export function HomeView({ receipts, onNavigate }: HomeViewProps) {
  const unreviewed = receipts.filter(r => r.status === 'unreviewed');

  return (
    <div className="h-full flex flex-col relative z-10 w-full animate-in fade-in duration-700">
      <header className="mt-8 mb-10 text-center">
         <h1 className="font-serif italic text-[3.5rem] text-dusty-gray drop-shadow-sm font-normal tracking-wide leading-none">Receipts...</h1>
         <p className="font-pixel text-[10px] text-silver-dark tracking-[0.4em] mt-4 uppercase">
           you have {unreviewed.length} logs
         </p>
      </header>

      <button
        onClick={() => onNavigate('scan')}
        className="w-full py-5 mb-8 font-serif italic text-3xl text-dusty-gray border border-silver/30 rounded-lg hover:border-rose-pink/50 hover:text-rose-pink hover:bg-rose-pink/5 transition-all flex items-center justify-center gap-3 tracking-wider"
      >
        <span className="font-pixel text-xs tracking-[0.2em] not-italic">[ SCAN ]</span>
        영수증 스캔
      </button>

      <div className="flex-1 overflow-y-auto mb-4 px-2 custom-scrollbar pr-4">
        {unreviewed.length > 0 ? (
          <div className="space-y-4">
            {unreviewed.map((receipt) => (
              <div
                key={receipt.id}
                className="flex justify-between items-center pb-3 border-b border-rose-pink/20 group hover:border-rose-pink/60 transition-colors"
              >
                <div className="flex flex-col gap-1">
                   <span className="font-pixel text-2xl text-ink leading-tight">{receipt.merchant}</span>
                   <div className="flex gap-2 text-[10px] font-pixel text-silver-dark items-center">
                     <span>{receipt.date}</span>
                     <span className="text-rose-pink scale-75">*</span>
                     <span className="text-rose-pink">NEW</span>
                   </div>
                </div>
                <div className="text-right flex flex-col items-end">
                   <span className="font-serif italic text-2xl text-dusty-gray">{receipt.amount.toLocaleString()} <span className="text-sm">₩</span></span>
                   <span className="font-pixel text-[8px] text-silver tracking-widest mt-1 opacity-0 group-hover:opacity-100 transition-opacity">pending</span>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center flex flex-col items-center justify-center h-64 opacity-70">
            <div className="font-serif italic text-4xl text-silver-dark mb-6">*</div>
            <p className="font-hand text-3xl text-dusty-gray mb-3 pb-1">모든 기록을 확인했습니다.</p>
            <p className="font-pixel text-[10px] text-silver tracking-widest">NO PENDING LOGS</p>
          </div>
        )}
      </div>

      <div className="mt-auto pt-6 pb-2">
        {unreviewed.length > 0 && (
          <button
            onClick={() => onNavigate('review')}
            className="w-full py-4 font-serif italic text-3xl text-rose-pink border border-rose-pink/30 rounded-lg hover:bg-rose-pink/5 transition-colors flex items-center justify-center gap-2 tracking-wider"
          >
            Start Sorting <span className="font-serif italic text-2xl ml-1 text-silver-dark">✧</span>
          </button>
        )}
      </div>
    </div>
  );
}
