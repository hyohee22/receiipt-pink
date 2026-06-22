import type { ChangeEvent } from 'react';
import { useState, useRef, useEffect, useCallback } from 'react';
import { motion } from 'motion/react';
import type { Receipt } from '../types';
import { recognizeReceipt, hasApiKey, setApiKey } from '../lib/receipt-ocr';

interface ScanViewProps {
  onCancel: () => void;
  onAdd: (r: Receipt) => void;
}

type ScanState = 'camera' | 'preview' | 'processing' | 'result' | 'done';

export function ScanView({ onCancel, onAdd }: ScanViewProps) {
  const [state, setState] = useState<ScanState>('camera');
  const [error, setError] = useState<string | null>(null);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [ocrResult, setOcrResult] = useState<{ merchant: string; amount: number; date: string; items: string[]; error?: string } | null>(null);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [editMerchant, setEditMerchant] = useState('');
  const [editAmount, setEditAmount] = useState('');
  const [editDate, setEditDate] = useState('');
  const [editItems, setEditItems] = useState('');
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [keyInput, setKeyInput] = useState('');

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(t => t.stop());
      streamRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!hasApiKey()) setShowKeyInput(true);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function startCamera() {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 1920 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach(t => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch {
        if (!cancelled) setError('카메라 접근이 거부되었습니다. 설정에서 카메라 권한을 허용해주세요.');
      }
    }

    startCamera();
    return () => {
      cancelled = true;
      stopCamera();
    };
  }, [stopCamera]);

  const handleCapture = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.95);
    setCapturedImage(dataUrl);
    stopCamera();
    setState('preview');
  };

  const handleRetake = async () => {
    setCapturedImage(null);
    setOcrResult(null);
    setState('camera');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 1920 } },
        audio: false,
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch {
      setError('카메라를 다시 시작할 수 없습니다.');
    }
  };

  const handleConfirm = async () => {
    if (!capturedImage) return;
    setState('processing');
    setOcrError(null);

    const result = await recognizeReceipt(capturedImage);
    setOcrResult(result);
    setEditMerchant(result.merchant);
    setEditAmount(result.amount.toString());
    setEditDate(result.date);
    setEditItems(result.items.join(', '));
    if (result.error) setOcrError(result.error);
    setState('result');
  };

  const handleSave = () => {
    setState('done');
    setTimeout(() => {
      const id = crypto.randomUUID?.() ?? Math.random().toString();
      const receipt: Receipt = {
        id,
        merchant: editMerchant.trim() || '스캔한 영수증',
        amount: parseInt(editAmount) || 0,
        date: editDate || new Date().toISOString().split('T')[0],
        items: editItems.split(',').map(s => s.trim()).filter(Boolean),
        status: 'unreviewed',
        image: capturedImage ?? undefined,
      };
      onAdd(receipt);
    }, 600);
  };

  const handleFileUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result as string;
      setCapturedImage(dataUrl);
      stopCamera();
      setState('preview');
    };
    reader.readAsDataURL(file);
  };

  const handleSaveKey = () => {
    if (keyInput.trim()) {
      setApiKey(keyInput.trim());
      setShowKeyInput(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-soft-bg/80 backdrop-blur-md z-50 flex flex-col items-center justify-between font-sans p-6 touch-none">
      <div className="w-full flex justify-between items-center mt-6">
        <button onClick={() => { stopCamera(); onCancel(); }} className="font-hand text-3xl text-dusty-gray hover:text-rose-pink transition-colors">
          취소
        </button>
        <span className="font-pixel text-[10px] tracking-[0.3em] text-silver-dark uppercase">
          scan_module
        </span>
        <div className="w-10"></div>
      </div>

      {showKeyInput && (
        <div className="absolute inset-0 z-[60] bg-black/30 backdrop-blur-sm flex items-center justify-center p-6">
          <div className="bg-white/95 rounded-2xl p-6 w-full max-w-sm border border-pale-pink shadow-xl">
            <p className="font-pixel text-xs text-silver-dark tracking-widest text-center mb-2">API KEY 설정</p>
            <p className="font-hand text-xl text-dusty-gray text-center mb-4">영수증 인식을 위해<br/>Gemini API 키가 필요합니다</p>
            <input
              type="password"
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              placeholder="Gemini API Key"
              className="w-full px-4 py-3 rounded-lg border border-silver/30 bg-white/60 font-pixel text-sm text-ink focus:outline-none focus:border-rose-pink/60 transition-colors mb-4"
            />
            <div className="flex gap-3">
              <button
                onClick={() => setShowKeyInput(false)}
                className="flex-1 py-3 font-hand text-xl text-silver-dark"
              >
                나중에
              </button>
              <button
                onClick={handleSaveKey}
                className="flex-1 py-3 font-pixel text-xs text-white tracking-widest bg-rose-pink rounded-lg hover:bg-rose-pink/80 transition-all"
              >
                저장
              </button>
            </div>
            <p className="font-pixel text-[9px] text-silver text-center mt-3 leading-relaxed">
              키 없이도 촬영은 가능하지만<br/>자동 인식은 작동하지 않습니다
            </p>
          </div>
        </div>
      )}

      <div className="relative w-full aspect-[3/4] max-w-[320px] border border-silver/40 rounded-sm overflow-hidden bg-black/5 backdrop-blur-xl">
        <div className="absolute top-5 left-5 w-4 h-4 border-t border-l border-dusty-gray/50 z-20"></div>
        <div className="absolute top-5 right-5 w-4 h-4 border-t border-r border-dusty-gray/50 z-20"></div>
        <div className="absolute bottom-5 left-5 w-4 h-4 border-b border-l border-dusty-gray/50 z-20"></div>
        <div className="absolute bottom-5 right-5 w-4 h-4 border-b border-r border-dusty-gray/50 z-20"></div>

        <div className="absolute top-4 left-1/2 -translate-x-1/2 font-pixel text-[9px] text-rose-pink tracking-[0.2em] animate-pulse z-20">
          * REC
        </div>

        {error ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center gap-4">
            <p className="font-hand text-2xl text-dusty-gray leading-relaxed">{error}</p>
            <label className="font-pixel text-xs text-rose-pink tracking-widest border border-rose-pink/50 rounded-full px-6 py-2 hover:bg-rose-pink hover:text-white transition-all cursor-pointer">
              갤러리에서 선택
              <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
            </label>
          </div>
        ) : state === 'camera' ? (
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="absolute inset-0 w-full h-full object-cover"
          />
        ) : (state === 'preview' || state === 'result') && capturedImage ? (
          <img src={capturedImage} alt="촬영된 영수증" className="absolute inset-0 w-full h-full object-cover" />
        ) : state === 'processing' ? (
          <div className="absolute inset-0 flex items-center justify-center bg-white/40">
            {capturedImage && <img src={capturedImage} alt="" className="absolute inset-0 w-full h-full object-cover opacity-30" />}
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center relative z-10">
              <p className="font-serif italic text-3xl text-rose-pink mb-3 animate-pulse">분석 중...</p>
              <p className="font-pixel text-[10px] text-silver-dark tracking-widest">영수증을 읽고 있습니다</p>
            </motion.div>
          </div>
        ) : state === 'done' ? (
          <div className="absolute inset-0 flex items-center justify-center">
            <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="text-center">
              <p className="font-serif italic text-4xl text-rose-pink mb-3">Captured</p>
              <p className="font-pixel text-[10px] text-silver-dark tracking-widest">log saved successfully.</p>
            </motion.div>
          </div>
        ) : null}

        {state === 'processing' && (
          <motion.div
            initial={{ top: '0%' }}
            animate={{ top: '100%' }}
            transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
            className="absolute left-0 right-0 h-[1px] bg-rose-pink shadow-[0_0_15px_#e8b0c8] z-10"
          />
        )}
      </div>

      <canvas ref={canvasRef} className="hidden" />

      <div className="mb-8 flex flex-col items-center gap-5 w-full max-w-[320px]">
        {state === 'camera' && !error && (
          <>
            <button
              onClick={handleCapture}
              className="w-16 h-16 rounded-full border border-silver-dark flex items-center justify-center active:scale-95 transition-transform"
            >
              <div className="w-12 h-12 bg-pale-pink rounded-full border border-white"></div>
            </button>
            <div className="flex items-center gap-6">
              <p className="font-pixel text-[10px] text-silver-dark uppercase tracking-[0.2em]">
                tap to capture
              </p>
              <label className="font-pixel text-[10px] text-rose-pink uppercase tracking-[0.2em] cursor-pointer hover:underline">
                갤러리
                <input type="file" accept="image/*" className="hidden" onChange={handleFileUpload} />
              </label>
            </div>
          </>
        )}

        {state === 'preview' && (
          <div className="flex gap-6">
            <button
              onClick={handleRetake}
              className="font-pixel text-xs text-dusty-gray tracking-widest border border-silver/50 rounded-full px-6 py-3 hover:border-dusty-gray transition-all"
            >
              다시 찍기
            </button>
            <button
              onClick={handleConfirm}
              className="font-pixel text-xs text-white tracking-widest bg-rose-pink rounded-full px-6 py-3 hover:bg-rose-pink/80 transition-all"
            >
              인식하기
            </button>
          </div>
        )}

        {state === 'result' && ocrResult && (
          <div className="w-full space-y-3 bg-white/80 rounded-xl p-4 border border-pale-pink">
            <p className="font-pixel text-[10px] text-silver-dark tracking-widest text-center mb-2">인식 결과</p>
            {ocrError && (
              <p className="font-pixel text-[9px] text-rose-pink bg-rose-pink/10 rounded-lg p-2 text-center break-all">{ocrError}</p>
            )}
            <div>
              <label className="font-pixel text-[9px] text-silver-dark tracking-widest block mb-1">상호명</label>
              <input
                type="text"
                value={editMerchant}
                onChange={(e) => setEditMerchant(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-silver/30 bg-white/60 font-pixel text-base text-ink focus:outline-none focus:border-rose-pink/60"
              />
            </div>
            <div className="flex gap-3">
              <div className="flex-1">
                <label className="font-pixel text-[9px] text-silver-dark tracking-widest block mb-1">금액</label>
                <input
                  type="number"
                  value={editAmount}
                  onChange={(e) => setEditAmount(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-silver/30 bg-white/60 font-pixel text-base text-ink focus:outline-none focus:border-rose-pink/60"
                />
              </div>
              <div className="flex-1">
                <label className="font-pixel text-[9px] text-silver-dark tracking-widest block mb-1">날짜</label>
                <input
                  type="date"
                  value={editDate}
                  onChange={(e) => setEditDate(e.target.value)}
                  className="w-full px-3 py-2 rounded-lg border border-silver/30 bg-white/60 font-pixel text-base text-ink focus:outline-none focus:border-rose-pink/60"
                />
              </div>
            </div>
            <div>
              <label className="font-pixel text-[9px] text-silver-dark tracking-widest block mb-1">항목</label>
              <input
                type="text"
                value={editItems}
                onChange={(e) => setEditItems(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-silver/30 bg-white/60 font-pixel text-base text-ink focus:outline-none focus:border-rose-pink/60"
              />
            </div>
            <div className="flex gap-3 pt-2">
              <button
                onClick={handleRetake}
                className="flex-1 py-3 font-hand text-xl text-silver-dark hover:text-dusty-gray transition-colors"
              >
                다시 찍기
              </button>
              <button
                onClick={handleSave}
                className="flex-1 py-3 font-pixel text-xs text-white tracking-widest bg-rose-pink rounded-lg hover:bg-rose-pink/80 transition-all"
              >
                저장
              </button>
            </div>
          </div>
        )}

        {state === 'processing' && (
          <p className="font-pixel text-[10px] text-silver-dark uppercase tracking-[0.2em]">
            analyzing . . .
          </p>
        )}

        {state === 'done' && (
          <p className="font-pixel text-[10px] text-silver-dark uppercase tracking-[0.2em]">
            done
          </p>
        )}
      </div>
    </div>
  );
}
