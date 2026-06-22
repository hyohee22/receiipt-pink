import { useState } from 'react';
import { HomeView } from './components/HomeView';
import { ScanView } from './components/ScanView';
import { SwipeReview } from './components/SwipeReview';
import { DashboardView } from './components/DashboardView';
import { BackgroundDecoration } from './components/BackgroundDecoration';
import type { Receipt } from './types';

const INITIAL_RECEIPTS: Receipt[] = [
  { id: '1', merchant: '스타벅스', amount: 5600, date: '2023-10-24', items: ['아이스 아메리카노', '스콘'], status: 'unreviewed' },
  { id: '2', merchant: '올리브영', amount: 32000, date: '2023-10-25', items: ['화장품', '간식'], status: 'unreviewed' },
  { id: '3', merchant: '쿠팡', amount: 15400, date: '2023-10-26', items: ['고양이 사료'], status: 'necessary' },
  { id: '4', merchant: '카카오택시', amount: 12000, date: '2023-10-26', items: ['택시비'], status: 'unnecessary' },
  { id: '5', merchant: 'GS25', amount: 4500, date: '2023-10-27', items: ['맥주', '과자'], status: 'unreviewed' },
];

export type ViewState = 'home' | 'scan' | 'review' | 'dashboard';

export default function App() {
  const [view, setView] = useState<ViewState>('home');
  const [receipts, setReceipts] = useState<Receipt[]>(INITIAL_RECEIPTS);

  const addReceipt = (receipt: Receipt) => {
    setReceipts(prev => [receipt, ...prev]);
    setView('home');
  };

  const updateReceiptStatus = (id: string, status: 'necessary' | 'unnecessary') => {
    setReceipts(prev => prev.map(r => r.id === id ? { ...r, status } : r));
  };

  const updateReceipt = (id: string, data: Partial<Receipt>) => {
    setReceipts(prev => prev.map(r => r.id === id ? { ...r, ...data } : r));
  };

  const deleteReceipt = (id: string) => {
    setReceipts(prev => prev.filter(r => r.id !== id));
  };

  return (
    <div className="relative min-h-screen overflow-hidden flex justify-center text-ink font-sans selection:bg-rose-pink selection:text-white">
      <BackgroundDecoration />
      
      <div className="relative w-full max-w-md bg-white/40 backdrop-blur-[2px] min-h-screen flex flex-col z-10 border-x border-white/60">
        
        {/* Minimalist Top Bar */}
        <div className="h-14 flex items-center justify-between px-6 pt-4">
          <span className="font-pixel text-[10px] text-silver-dark tracking-[0.2em]">* REC_LOG *</span>
          <span className="font-serif italic text-silver-dark text-sm">Menu.</span>
        </div>

        <main className="flex-1 overflow-y-auto overflow-x-hidden p-6 relative custom-scrollbar">
          {view === 'home' && (
            <HomeView
              receipts={receipts}
              onNavigate={setView}
              onUpdate={updateReceipt}
              onDelete={deleteReceipt}
            />
          )}
          {view === 'scan' && (
            <ScanView 
              onCancel={() => setView('home')} 
              onAdd={addReceipt} 
            />
          )}
          {view === 'review' && (
            <SwipeReview 
              receipts={receipts.filter(r => r.status === 'unreviewed')}
              onUpdateStatus={updateReceiptStatus}
              onComplete={() => setView('dashboard')}
              onClose={() => setView('home')}
            />
          )}
          {view === 'dashboard' && (
            <DashboardView 
              receipts={receipts}
              onNavigate={setView}
            />
          )}
        </main>
        
        {(view === 'home' || view === 'dashboard') && (
          <nav className="pb-10 pt-4 px-10 flex justify-between items-center z-50">
            <button 
              onClick={() => setView('home')}
              className={`font-serif italic text-2xl transition-colors duration-300 ${view === 'home' ? 'text-dusty-gray' : 'text-silver hover:text-rose-pink'}`}
            >
              Home
            </button>
            <button 
              onClick={() => setView('scan')}
              className="font-pixel text-xs text-rose-pink tracking-widest border border-rose-pink/50 rounded-full px-6 py-2 hover:bg-rose-pink hover:text-white transition-all duration-300"
            >
              [ SCAN ]
            </button>
            <button 
              onClick={() => setView('dashboard')}
              className={`font-serif italic text-2xl transition-colors duration-300 ${view === 'dashboard' ? 'text-dusty-gray' : 'text-silver hover:text-rose-pink'}`}
            >
              Report
            </button>
          </nav>
        )}
      </div>
    </div>
  );
}
