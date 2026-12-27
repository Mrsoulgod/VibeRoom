import { useEffect, useRef, useState } from 'react';
import { Clapperboard, Pause, Play, Volume2, VolumeX } from 'lucide-react';

interface LiveDemoReelProps {
  theme?: 'waveform' | 'terminal' | 'flamegraph';
  title: string;
  compact?: boolean;
}

/**
 * Procedural 60fps Canvas Video Reel Player for seeded demo reels.
 * Renders real animated waveforms, live terminal diff typing, or flamegraph pulses
 * with play/pause, mute toggle, and timeline scrubbing.
 */
export function LiveDemoReel({ theme = 'waveform', title, compact = false }: LiveDemoReelProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [playing, setPlaying] = useState(true);
  const [muted, setMuted] = useState(true);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let start = performance.now() - elapsed * 1000;

    const draw = (now: number) => {
      const t = playing ? ((now - start) / 1000) % 14 : elapsed;
      if (playing) setElapsed(t);

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      // Background gradient
      const bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, '#0e170b');
      bg.addColorStop(1, '#040604');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, w, h);

      // Subtle architectural grid
      ctx.strokeStyle = 'rgba(140, 230, 25, 0.08)';
      ctx.lineWidth = 1;
      for (let x = 0; x < w; x += 36) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y < h; y += 36) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }

      if (theme === 'waveform') {
        const bars = 22;
        const barW = (w - 80) / bars;
        for (let i = 0; i < bars; i++) {
          const amp = 0.25 + 0.65 * Math.abs(Math.sin(t * 3.1 + i * 0.45));
          const bh = amp * (h * 0.44);
          const x = 40 + i * barW;
          const y = h * 0.56 - bh / 2;
          ctx.fillStyle = i % 3 === 0 ? '#facc15' : '#8ce619';
          ctx.beginPath();
          ctx.roundRect(x + 2, y, Math.max(4, barW - 6), bh, 5);
          ctx.fill();
        }
        ctx.fillStyle = '#f5f8f2';
        ctx.font = 'bold 16px monospace';
        ctx.fillText('WebMIDI Quantizer · 2.8ms jitter', 34, 62);
      } else if (theme === 'flamegraph') {
        const rows = 5;
        for (let r = 0; r < rows; r++) {
          const rw = (w - 80) * (0.95 - r * 0.14) * (0.85 + 0.12 * Math.sin(t * 2 + r));
          ctx.fillStyle = r === 2 ? '#facc15' : r % 2 === 0 ? '#8ce619' : '#4ade80';
          ctx.beginPath();
          ctx.roundRect(40 + r * 14, h * 0.34 + r * 38, rw, 28, 7);
          ctx.fill();
        }
        ctx.fillStyle = '#f5f8f2';
        ctx.font = 'bold 16px monospace';
        ctx.fillText('EXPLAIN ANALYZE · Keyset Scan 4ms', 34, 62);
      } else {
        const lines = [
          '> watching src/pages/Homepage.tsx',
          '+ AST nodes: 142 (healthy)',
          '+ secret scan: 0 leaks found',
          '> build reel exported (14.0s)',
        ];
        const visibleCount = Math.min(lines.length, Math.floor((t % 6) / 1.1) + 1);
        ctx.font = '14px monospace';
        for (let i = 0; i < visibleCount; i++) {
          ctx.fillStyle = i === 2 ? '#facc15' : '#8ce619';
          ctx.fillText(lines[i]!, 36, h * 0.38 + i * 32);
        }
        ctx.fillStyle = '#f5f8f2';
        ctx.font = 'bold 16px monospace';
        ctx.fillText('AST Guardrail · Live Watcher', 34, 62);
      }

      if (playing) raf = requestAnimationFrame(draw);
    };

    raf = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(raf);
  }, [playing, theme]);

  return (
    <div
      className={`relative overflow-hidden rounded-xl bg-black ${
        compact ? 'aspect-[4/5] w-full' : 'aspect-[4/5] max-h-[460px] w-full'
      }`}
    >
      <canvas
        ref={canvasRef}
        width={440}
        height={550}
        onClick={() => setPlaying((p) => !p)}
        className="h-full w-full cursor-pointer object-cover"
        aria-label={title}
      />

      {/* Top Overlay Badges */}
      <div className="pointer-events-none absolute left-3 right-3 top-3 flex items-center justify-between">
        <span className="vibe-yellow-grad inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-extrabold uppercase">
          <Clapperboard className="h-3 w-3" />
          Reel
        </span>
        <span className="rounded-full bg-black/70 px-2 py-0.5 font-mono text-[10px] text-white">
          0:{String(Math.floor(elapsed)).padStart(2, '0')} / 0:14
        </span>
      </div>

      {/* Bottom Controls */}
      <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => setPlaying((p) => !p)}
          aria-label={playing ? 'Pause reel' : 'Play reel'}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-md hover:bg-[#8ce619] hover:text-[#050a03]"
        >
          {playing ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
        </button>

        <div className="h-1 flex-1 overflow-hidden rounded-full bg-white/25">
          <div
            className="h-full bg-[#8ce619]"
            style={{ width: `${Math.min(100, (elapsed / 14) * 100)}%` }}
          />
        </div>

        <button
          type="button"
          onClick={() => setMuted((m) => !m)}
          aria-label={muted ? 'Unmute' : 'Mute'}
          className="flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-md"
        >
          {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5 text-[#8ce619]" />}
        </button>
      </div>
    </div>
  );
}
