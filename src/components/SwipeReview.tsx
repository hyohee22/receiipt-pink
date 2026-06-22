import { useState } from 'react';
import { motion, useMotionValue, useTransform, AnimatePresence } from 'motion/react';
import type { Receipt } from '../types';

interface SwipeReviewProps {
  receipts: Receipt[];
  onUpdateStatus: (id: string, status: 'necessary' | 'unnecessary') => void;
  onComplete: () => void;
  onClose: () => void;
}

export function SwipeReview({ receipts, onUpdateStatus, onComplete, onClose }: SwipeReviewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  
  if (receipts.length === 0 || currentIndex >= receipts.length) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full animate-in fade-in duration-700">
        <div className="text-center max-w-[320px] relative">
          <div className="font-serif italic text-6xl text-rose-pink mb-6">Fin.</div>
          <p className="font-hand text-[2rem] text-dusty-gray mb-12">모든 소비를 돌아보았습니다.</p>
          
          <button 
            onClick={onComplete}
            className="font-pixel text-[12px] tracking-[0.2em] border border-dusty-gray/30 text-dusty-gray px-8 py-3 rounded-sm hover:bg-pale-pink hover:border-pale-pink hover:text-ink transition-colors"
          >
            [ VIEW REPORT ]
          </button>
        </div>
      </div>
    );
  }

  const receipt = receipts[currentIndex];

  return (
    <div className="h-full flex flex-col items-center justify-between pb-6 overflow-hidden relative w-full">
      
      <div className="w-full flex justify-between items-center mt-2 z-10 px-2 opacity-80">
        <button onClick={onClose} className="font-hand text-3xl text-dusty-gray hover:text-ink transition-colors pb-1">
          닫기
        </button>
        <span className="font-pixel text-[10px] tracking-[0.2em] text-silver-dark uppercase">
          {currentIndex + 1} / {receipts.length}
        </span>
        <div className="w-10"></div>
      </div>

      <div className="flex-1 w-full flex items-center justify-center relative my-4">
        <AnimatePresence mode="popLayout">
           <SwipeableCard 
             key={receipt.id}
             receipt={receipt}
             onSwipe={(result) => {
               onUpdateStatus(receipt.id, result);
               setCurrentIndex(prev => prev + 1);
             }}
           />
        </AnimatePresence>
      </div>

      <div className="w-full flex justify-between px-6 z-10 max-w-[340px]">
        <div className="flex flex-col items-center gap-1 opacity-70">
          <span className="font-serif italic text-xl text-dusty-gray tracking-wide">Waste.</span>
          <span className="font-hand text-2xl text-silver-dark mt-1">낭비 (왼쪽)</span>
        </div>
        <div className="flex flex-col items-center gap-1 opacity-70">
          <span className="font-serif italic text-xl text-rose-pink tracking-wide">Need.</span>
          <span className="font-hand text-2xl text-silver-dark mt-1">필수 (오른쪽)</span>
        </div>
      </div>
    </div>
  );
}

interface SwipeableCardProps {
  receipt: Receipt;
  onSwipe: (result: 'necessary' | 'unnecessary') => void;
}

function SwipeableCard({ receipt, onSwipe }: SwipeableCardProps) {
  const x = useMotionValue(0);
  const rotate = useTransform(x, [-200, 200], [-8, 8]);
  const opacity = useTransform(x, [-200, -100, 0, 100, 200], [0, 1, 1, 1, 0]);
  
  const leftColorIndicator = useTransform(x, [-100, 0], [1, 0]);
  const rightColorIndicator = useTransform(x, [0, 100], [0, 1]);

  const handleDragEnd = (event: any, info: any) => {
    if (info.offset.x > 80) {
      onSwipe('necessary');
    } else if (info.offset.x < -80) {
      onSwipe('unnecessary');
    }
  };

  return (
    <motion.div
      style={{ x, rotate, opacity }}
      drag="x"
      dragConstraints={{ left: 0, right: 0 }}
      dragElastic={0.6}
      onDragEnd={handleDragEnd}
      initial={{ scale: 0.95, opacity: 0, y: 20 }}
      animate={{ scale: 1, opacity: 1, y: 0 }}
      exit={{ scale: 0.9, opacity: 0 }}
      transition={{ type: 'spring', damping: 20, stiffness: 200 }}
      className="absolute w-full max-w-[300px] aspect-[4/5] fairy-window rounded-sm flex flex-col p-6 cursor-grab active:cursor-grabbing"
    >
      <div className="absolute inset-0 pointer-events-none rounded-sm overflow-hidden z-20">
        <motion.div style={{ opacity: leftColorIndicator }} className="absolute inset-0 bg-silver/10" />
        <motion.div style={{ opacity: rightColorIndicator }} className="absolute inset-0 bg-pale-pink/20" />
        
        <motion.div 
          style={{ opacity: leftColorIndicator, scale: leftColorIndicator }} 
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 font-serif italic text-6xl text-dusty-gray drop-shadow-md -rotate-12 tracking-wide"
        >
          Waste.
        </motion.div>
        <motion.div 
          style={{ opacity: rightColorIndicator, scale: rightColorIndicator }} 
          className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 font-serif italic text-6xl text-rose-pink drop-shadow-md rotate-12 tracking-wide"
        >
          Need.
        </motion.div>
      </div>

      <div className="text-center pb-5 border-b border-silver/30">
         <h3 className="font-pixel text-[1.75rem] tracking-wide text-ink mb-1 leading-tight">{receipt.merchant}</h3>
         <p className="font-pixel text-[10px] tracking-widest text-silver-dark opacity-80">{receipt.date}</p>
      </div>
      
      <div className="flex-1 overflow-y-auto py-5 space-y-4 custom-scrollbar">
         {receipt.items.map((item, i) => (
           <div key={i} className="flex justify-between border-b border-silver/20 pb-2">
             <span className="font-sans text-[15px] font-light text-ink/80">{item}</span>
           </div>
         ))}
      </div>

      <div className="mt-2 pt-5 border-t border-silver/40 flex justify-between items-baseline">
         <span className="font-serif italic text-silver-dark tracking-wide">Total.</span>
         <span className="font-serif text-[1.75rem] text-dusty-gray">{receipt.amount.toLocaleString()} <span className="text-lg">₩</span></span>
      </div>
    </motion.div>
  );
}
