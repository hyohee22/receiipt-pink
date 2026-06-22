export function BackgroundDecoration() {
  return (
    <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden font-pixel selection:bg-transparent">
      {/* Faint Stars and Pixels */}
      <div className="absolute top-10 left-8 text-silver-dark text-sm animate-pulse">*</div>
      <div className="absolute top-32 right-12 text-rose-pink text-xs"># . . .</div>
      <div className="absolute top-1/4 left-5 text-silver text-lg">✧</div>
      <div className="absolute top-1/2 right-8 text-silver-dark text-[10px]">&lt;3</div>
      <div className="absolute bottom-32 left-12 text-rose-pink text-base">★</div>
      <div className="absolute top-1/3 right-1/4 text-silver text-xs rotate-45">+</div>
      <div className="absolute bottom-1/4 right-[40%] text-silver-dark text-[10px] tracking-widest leading-relaxed opacity-50">
        SYSTEM<br/>ONLINE
      </div>
      <div className="absolute bottom-12 left-10 text-[10px] text-silver tracking-widest">
        * dont blink *
      </div>
      
      <div className="absolute -top-20 -right-20 w-[400px] h-[400px] bg-pale-pink rounded-full blur-[90px] opacity-70" />
      <div className="absolute top-1/3 -left-20 w-[300px] h-[300px] bg-white rounded-full blur-[70px] opacity-90" />
    </div>
  );
}
