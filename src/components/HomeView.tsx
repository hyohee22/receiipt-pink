import { useState, useRef, useCallback, useEffect } from 'react';
import type { Receipt } from '../types';
import type { ViewState } from '../App';

interface HomeViewProps {
  receipts: Receipt[];
  onNavigate: (view: ViewState) => void;
  onUpdate: (id: string, data: Partial<Receipt>) => void;
  onDelete: (id: string) => void;
}

type ModalMode = 'actions' | 'edit' | 'delete';

export function HomeView({ receipts, onNavigate, onUpdate, onDelete }: HomeViewProps) {
  const unreviewed = receipts.filter(r => r.status === 'unreviewed');
  const [selectedReceipt, setSelectedReceipt] = useState<Receipt | null>(null);
  const [modalMode, setModalMode] = useState<ModalMode>('actions');
  const [editMerchant, setEditMerchant] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editItems, setEditItems] = useState('');

  const longPressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pressedRef = useRef(false);

  const openModal = useCallback((receipt: Receipt) => {
    setSelectedReceipt(receipt);
    setModalMode('actions');
    setEditMerchant(receipt.merchant);
    setEditAmount(receipt.amount.toString());
    setEditDate(receipt.date);
    setEditItems(receipt.items.join(', '));
  }, []);

  const closeModal = () => {
    setSelectedReceipt(null);
    setModalMode('actions');
  };

  const handlePointerDown = useCallback((receipt: Receipt) => {
    pressedRef.current = false;
    longPressTimer.current = setTimeout(() => {
      pressedRef.current = true;
      openModal(receipt);
      if (navigator.vibrate) navigator.vibrate(30);
    }, 500);
  }, [openModal]);

  const handlePointerUp = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  const handlePointerLeave = useCallback(() => {
    if (longPressTimer.current) {
      clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      if (longPressTimer.current) clearTimeout(longPressTimer.current);
    };
  }, []);

  const handleSaveEdit = () => {
    if (!selectedReceipt) return;
    onUpdate(selectedReceipt.id, {
      merchant: editMerchant.trim() || selectedReceipt.merchant,
      amount: parseInt(editAmount) || selectedReceipt.amount,
      date: editDate || selectedReceipt.date,
      items: editItems.split(',').map(s => s.trim()).filter(Boolean),
    });
    closeModal();
  };

  const handleConfirmDelete = () => {
    if (!selectedReceipt) return;
    onDelete(selectedReceipt.id);
    closeModal();
  };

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
            <p className="font-pixel text-[9px] text-silver tracking-widest text-center mb-2">LONG PRESS TO EDIT / DELETE</p>
            {unreviewed.map((receipt) => (
              <div
                key={receipt.id}
                onPointerDown={() => handlePointerDown(receipt)}
                onPointerUp={handlePointerUp}
                onPointerLeave={handlePointerLeave}
                onContextMenu={(e) => e.preventDefault()}
                className="flex justify-between items-center pb-3 border-b border-rose-pink/20 group hover:border-rose-pink/60 transition-colors select-none cursor-pointer active:bg-rose-pink/5 rounded-sm"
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

      {selectedReceipt && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center" onClick={closeModal}>
          <div className="absolute inset-0 bg-black/20 backdrop-blur-sm" />
          <div
            className="relative w-full max-w-md bg-white/95 backdrop-blur-xl rounded-t-2xl border-t border-x border-pale-pink shadow-xl p-6 pb-10 animate-in slide-in-from-bottom duration-300"
            onClick={(e) => e.stopPropagation()}
          >
            {modalMode === 'actions' && (
              <>
                <div className="text-center mb-6">
                  <p className="font-pixel text-2xl text-ink">{selectedReceipt.merchant}</p>
                  <p className="font-serif italic text-xl text-dusty-gray mt-1">
                    {selectedReceipt.amount.toLocaleString()}₩ · {selectedReceipt.date}
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setModalMode('edit')}
                    className="flex-1 py-4 font-pixel text-sm text-dusty-gray tracking-widest border border-silver/40 rounded-lg hover:border-rose-pink/50 hover:text-rose-pink transition-all"
                  >
                    수정
                  </button>
                  <button
                    onClick={() => setModalMode('delete')}
                    className="flex-1 py-4 font-pixel text-sm text-rose-pink tracking-widest border border-rose-pink/40 rounded-lg hover:bg-rose-pink hover:text-white transition-all"
                  >
                    삭제
                  </button>
                </div>
                <button
                  onClick={closeModal}
                  className="w-full mt-3 py-3 font-hand text-2xl text-silver-dark hover:text-dusty-gray transition-colors"
                >
                  닫기
                </button>
              </>
            )}

            {modalMode === 'edit' && (
              <>
                <p className="font-pixel text-xs text-silver-dark tracking-widest text-center mb-5">EDIT LOG</p>
                <div className="space-y-4">
                  <div>
                    <label className="font-pixel text-[10px] text-silver-dark tracking-widest block mb-1">상호명</label>
                    <input
                      type="text"
                      value={editMerchant}
                      onChange={(e) => setEditMerchant(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-silver/30 bg-white/60 font-pixel text-lg text-ink focus:outline-none focus:border-rose-pink/60 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="font-pixel text-[10px] text-silver-dark tracking-widest block mb-1">금액 (₩)</label>
                    <input
                      type="number"
                      value={editAmount}
                      onChange={(e) => setEditAmount(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-silver/30 bg-white/60 font-pixel text-lg text-ink focus:outline-none focus:border-rose-pink/60 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="font-pixel text-[10px] text-silver-dark tracking-widest block mb-1">날짜</label>
                    <input
                      type="date"
                      value={editDate}
                      onChange={(e) => setEditDate(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-silver/30 bg-white/60 font-pixel text-lg text-ink focus:outline-none focus:border-rose-pink/60 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="font-pixel text-[10px] text-silver-dark tracking-widest block mb-1">항목 (쉼표로 구분)</label>
                    <input
                      type="text"
                      value={editItems}
                      onChange={(e) => setEditItems(e.target.value)}
                      className="w-full px-4 py-3 rounded-lg border border-silver/30 bg-white/60 font-pixel text-lg text-ink focus:outline-none focus:border-rose-pink/60 transition-colors"
                    />
                  </div>
                </div>
                <div className="flex gap-3 mt-6">
                  <button
                    onClick={() => setModalMode('actions')}
                    className="flex-1 py-3 font-hand text-2xl text-silver-dark hover:text-dusty-gray transition-colors"
                  >
                    뒤로
                  </button>
                  <button
                    onClick={handleSaveEdit}
                    className="flex-1 py-3 font-pixel text-sm text-white tracking-widest bg-rose-pink rounded-lg hover:bg-rose-pink/80 transition-all"
                  >
                    저장
                  </button>
                </div>
              </>
            )}

            {modalMode === 'delete' && (
              <>
                <div className="text-center mb-6">
                  <p className="font-serif italic text-3xl text-dusty-gray mb-3">정말 삭제할까요?</p>
                  <p className="font-pixel text-lg text-ink">{selectedReceipt.merchant}</p>
                  <p className="font-pixel text-sm text-silver-dark mt-1">
                    {selectedReceipt.amount.toLocaleString()}₩
                  </p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setModalMode('actions')}
                    className="flex-1 py-4 font-hand text-2xl text-silver-dark hover:text-dusty-gray transition-colors border border-silver/30 rounded-lg"
                  >
                    취소
                  </button>
                  <button
                    onClick={handleConfirmDelete}
                    className="flex-1 py-4 font-pixel text-sm text-white tracking-widest bg-rose-pink rounded-lg hover:bg-rose-pink/80 transition-all"
                  >
                    삭제
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
