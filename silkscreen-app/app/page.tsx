'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { processWarhol, processDuotone, processMono } from './lib/silkscreen';

type StyleType = 'warhol' | 'duotone' | 'mono';

const STYLES = [
  {
    id: 'warhol' as StyleType,
    label: '1',
    name: 'Warhol',
    desc: 'ポップ・4分割・鮮やか多色',
    colors: ['#FF1493', '#00BFFF', '#32CD32', '#FF8C00'],
  },
  {
    id: 'duotone' as StyleType,
    label: '2',
    name: 'Duotone',
    desc: '2〜3色・グラフィック・ポスター風',
    colors: ['#F0E6D2', '#1E1E78'],
  },
  {
    id: 'mono' as StyleType,
    label: '3',
    name: 'Mono+',
    desc: 'モノクロ＋1色アクセント',
    colors: ['#0A0A0A', '#FF3366'],
  },
];

const ACCENT_COLORS = ['#FF3366', '#00FFCC', '#FFD700', '#FF6B00', '#A855F7'];

export default function Home() {
  const [style, setStyle] = useState<StyleType>('warhol');
  const [accentIdx, setAccentIdx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [hasResult, setHasResult] = useState(false);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const sourceCanvasRef = useRef<HTMLCanvasElement>(null);
  const resultCanvasRef = useRef<HTMLCanvasElement>(null);

  const processImage = useCallback((file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        setIsProcessing(true);
        setOriginalUrl(e.target?.result as string);

        setTimeout(() => {
          const src = sourceCanvasRef.current!;
          const size = Math.min(img.width, img.height, 800);
          src.width = size;
          src.height = size;
          const sCtx = src.getContext('2d')!;
          const sx = (img.width - size) / 2;
          const sy = (img.height - size) / 2;
          sCtx.drawImage(img, sx, sy, size, size, 0, 0, size, size);

          const dst = resultCanvasRef.current!;

          if (style === 'warhol') {
            processWarhol(src, dst);
          } else if (style === 'duotone') {
            processDuotone(src, dst);
          } else {
            processMono(src, dst, ACCENT_COLORS[accentIdx]);
          }

          setIsProcessing(false);
          setHasResult(true);
        }, 50);
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  }, [style, accentIdx]);

  const handleFile = (file: File) => {
    if (!file.type.startsWith('image/')) return;
    processImage(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  const handleDownload = () => {
    const canvas = resultCanvasRef.current;
    if (!canvas) return;
    const link = document.createElement('a');
    link.download = `silkscreen-${style}-${Date.now()}.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  useEffect(() => {
    if (!originalUrl || !sourceCanvasRef.current) return;
    const src = sourceCanvasRef.current;
    if (src.width === 0) return;
    setIsProcessing(true);
    setTimeout(() => {
      const dst = resultCanvasRef.current!;
      if (style === 'warhol') {
        processWarhol(src, dst);
      } else if (style === 'duotone') {
        processDuotone(src, dst);
      } else {
        processMono(src, dst, ACCENT_COLORS[accentIdx]);
      }
      setIsProcessing(false);
    }, 50);
  }, [style, accentIdx, originalUrl]);

  return (
    <main className="min-h-screen bg-[#0D0D0D] text-white font-mono overflow-x-hidden">
      <header className="border-b border-white/10 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#FF1493] rounded-sm rotate-12" />
          <span className="text-xl font-bold tracking-widest uppercase">SILK•SCREEN</span>
        </div>
        <span className="text-white/30 text-xs tracking-widest">PHOTO → ART</span>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-10">
        <section className="mb-10">
          <p className="text-white/40 text-xs tracking-widest mb-4 uppercase">— Style</p>
          <div className="grid grid-cols-3 gap-3">
            {STYLES.map((s) => (
              <button
                key={s.id}
                onClick={() => setStyle(s.id)}
                className={`relative p-4 border-2 rounded text-left transition-all duration-200 ${
                  style === s.id
                    ? 'border-white bg-white/5'
                    : 'border-white/10 hover:border-white/30'
                }`}
              >
                <div className="flex gap-1 mb-3">
                  {s.colors.map((c, i) => (
                    <div key={i} className="h-3 rounded-sm flex-1" style={{ backgroundColor: c }} />
                  ))}
                </div>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold text-white/20">{s.label}</span>
                  <span className="text-sm font-bold tracking-wider">{s.name}</span>
                </div>
                <p className="text-xs text-white/40 mt-1">{s.desc}</p>
                {style === s.id && (
                  <div className="absolute top-2 right-2 w-2 h-2 bg-white rounded-full" />
                )}
              </button>
            ))}
          </div>

          {style === 'mono' && (
            <div className="mt-4 flex items-center gap-3">
              <span className="text-xs text-white/40 tracking-widest uppercase">Accent —</span>
              {ACCENT_COLORS.map((c, i) => (
                <button
                  key={i}
                  onClick={() => setAccentIdx(i)}
                  className={`w-8 h-8 rounded-full border-2 transition-all ${
                    accentIdx === i ? 'border-white scale-110' : 'border-transparent scale-100'
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          )}
        </section>

        <section className="mb-10">
          <p className="text-white/40 text-xs tracking-widest mb-4 uppercase">— Upload</p>
          <div
            className={`relative border-2 border-dashed rounded-lg p-12 text-center cursor-pointer transition-all duration-200 ${
              isDragging
                ? 'border-white bg-white/5'
                : 'border-white/20 hover:border-white/40 hover:bg-white/5'
            }`}
            onDrop={handleDrop}
            onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
            onDragLeave={() => setIsDragging(false)}
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
            />
            <div className="text-5xl mb-4">{isDragging ? '⬇' : '＋'}</div>
            <p className="text-white/60 text-sm tracking-wider">
              写真をドラッグ＆ドロップ、またはクリックして選択
            </p>
            <p className="text-white/20 text-xs mt-2">JPG / PNG / WEBP</p>
          </div>
        </section>

        <canvas ref={sourceCanvasRef} className="hidden" />

        {(isProcessing || hasResult) && (
          <section>
            <p className="text-white/40 text-xs tracking-widest mb-4 uppercase">— Result</p>
            <div className="relative rounded-lg overflow-hidden bg-black">
              {isProcessing && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/80 z-10">
                  <div className="text-center">
                    <div className="w-12 h-12 border-2 border-white border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                    <p className="text-white/60 text-sm tracking-widest">PROCESSING...</p>
                  </div>
                </div>
              )}
              <canvas ref={resultCanvasRef} className="w-full max-w-2xl mx-auto block" />
            </div>
            {hasResult && !isProcessing && (
              <div className="flex gap-3 mt-4">
                <button
                  onClick={handleDownload}
                  className="flex-1 py-3 bg-white text-black font-bold tracking-widest text-sm uppercase rounded hover:bg-white/90 transition-colors"
                >
                  ↓ DOWNLOAD PNG
                </button>
                <button
                  onClick={() => { setHasResult(false); setOriginalUrl(null); }}
                  className="px-6 py-3 border border-white/20 text-white/60 text-sm tracking-widest uppercase rounded hover:border-white/40 transition-colors"
                >
                  RESET
                </button>
              </div>
            )}
          </section>
        )}
      </div>

      <footer className="border-t border-white/10 px-6 py-4 mt-20 text-center text-white/20 text-xs tracking-widest">
        SILK•SCREEN — NO SERVER · NO UPLOAD · RUNS IN YOUR BROWSER
      </footer>
    </main>
  );
}
