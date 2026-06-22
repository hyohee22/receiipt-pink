import { useState } from 'react';
import { motion } from 'motion/react';
import type { Receipt } from '../types';

interface ScanViewProps {
  onCancel: () => void;
  onAdd: (r: Receipt) => void;
}

export function ScanView({ onCancel, onAdd }: ScanViewProps) {
  const [isScanning, setIsScanning] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const handleCapture = () => {
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      setIsDone(true);
      setTimeout(() => {
        const id = typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : Math.random().toString();
        const mockedReceipt: Receipt = {
          id: id,
          merchant: ['무인양품', '오브젝트', '서점', '카페꼼마', '이솝'][Math.floor(Math.random() * 5)],
          amount: Math.floor(Math.random() * 50000) + 5000,
          date: new Date().toISOString().split('T')[0],
          items: ['선택한 물건', '작은 기쁨'],
          status: 'unreviewed'
        };
        onAdd(mockedReceipt);
      }, 700);
    }, 1800);
  };

  return (
    <div className="fixed inset-0 bg-soft-bg/80 backdrop-blur-md z-50 flex flex-col items-center justify-between font-sans p-6 touch-none">
      
      <div className="w-full flex justify-between items-center mt-6">
        <button onClick={onCancel} className="font-hand text-3xl text-dusty-gray hover:text-rose-pink transition-colors">
          취소
        </button>
        <span className="font-pixel text-[10px] tracking-[0.3em] text-silver-dark uppercase">
           scan_module
        </span>
        <div className="w-10"></div>
      </div>

      <div className="relative w-full aspect-[3/4] max-w-[320px] border border-silver/40 rounded-sm overflow-hidden bg-white/30 backdrop-blur-xl">
        {/* Delicate corner markers */}
        <div className="absolute top-5 left-5 w-4 h-4 border-t border-l border-dusty-gray/50"></div>
        <div className="absolute top-5 right-5 w-4 h-4 border-t border-r border-dusty-gray/50"></div>
        <div className="absolute bottom-5 left-5 w-4 h-4 border-b border-l border-dusty-gray/50"></div>
        <div className="absolute bottom-5 right-5 w-4 h-4 border-b border-r border-dusty-gray/50"></div>

        <div className="absolute top-4 left-1/2 -translate-x-1/2 font-pixel text-[9px] text-rose-pink tracking-[0.2em] animate-pulse">
          * REC
        </div>

        <div className="absolute inset-0 flex items-center justify-center">
            {isDone ? (
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="text-center"
              >
                <p className="font-serif italic text-4xl text-rose-pink mb-3">Captured</p>
                <p className="font-pixel text-[10px] text-silver-dark tracking-widest">log saved successfully.</p>
              </motion.div>
            ) : (
              <p className="font-hand text-3xl text-dusty-gray/60 px-8 text-center leading-relaxed">
                영수증을 화면에<br/>맞춰주세요.
              </p>
            )}
        </div>

        {isScanning && (
          <motion.div 
            initial={{ top: '0%' }}
            animate={{ top: '100%' }}
            transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
            className="absolute left-0 right-0 h-[1px] bg-rose-pink shadow-[0_0_15px_#e8b0c8] z-10"
          />
        )}
      </div>

      <div className="mb-12 flex flex-col items-center gap-7">
        <button 
          onClick={handleCapture}
          disabled={isScanning || isDone}
          className="w-16 h-16 rounded-full border border-silver-dark flex items-center justify-center active:scale-95 transition-transform disabled:opacity-50"
        >
          <div className="w-12 h-12 bg-pale-pink rounded-full border border-white"></div>
        </button>
        <p className="font-pixel text-[10px] text-silver-dark uppercase tracking-[0.2em]">
          {isScanning ? "processing . . ." : isDone ? "done" : "tap to capture"}
        </p>
      </div>
    </div>
  );
}
