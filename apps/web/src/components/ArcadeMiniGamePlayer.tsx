import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink, Heart, Maximize2, Minimize2, Play, Volume2, VolumeX } from 'lucide-react';
import type { ArcadeEngineKind } from '../lib/demoData.js';

interface ArcadeMiniGamePlayerProps {
  engine: ArcadeEngineKind;
  title: string;
  tagline?: string;
  howToPlay?: string;
  embedUrl?: string | null;
  playableShUrl?: string | null;
  thumbnailUrl?: string | null;
  externalLaunchOnly?: boolean;
  genreBadge?: string;
  releaseYear?: string;
  fullscreenSignal?: number;
  onFinishScore: (score: number) => void;
}

const W = 640;
const H = 360;

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
  size: number;
}

export function playRetroTone(enabled: boolean, freq: number, duration = 0.07, type: OscillatorType = 'square') {
  if (!enabled || typeof window === 'undefined') return;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, ctx.currentTime);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch {
    // Ignore autoplay restrictions
  }
}

export function ArcadeGamePoster({
  engine,
  title,
  genreBadge,
  thumbnailUrl,
  releaseYear,
}: {
  engine: ArcadeEngineKind;
  title: string;
  genreBadge?: string;
  thumbnailUrl?: string | null;
  releaseYear?: string;
}) {
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [thumbnailUrl]);

  const palettes: Record<ArcadeEngineKind, { bg: string; a: string; b: string; badge: string }> = {
    bug_whack: { bg: '#221410', a: '#ff6242', b: '#facc15', badge: 'FIGHTER' },
    token_dodge: { bg: '#121c24', a: '#38bdf8', b: '#facc15', badge: 'DODGE' },
    prompt_pong: { bg: '#191426', a: '#8ce619', b: '#c084fc', badge: 'SHOOTER' },
    regex_racer: { bg: '#221712', a: '#facc15', b: '#ff6242', badge: 'BREAKOUT' },
    memory_stack: { bg: '#112218', a: '#8ce619', b: '#4ade80', badge: 'SANDBOX' },
    timing_snap: { bg: '#171c28', a: '#facc15', b: '#38bdf8', badge: 'RACER' },
    color_hex: { bg: '#211520', a: '#f472b6', b: '#facc15', badge: '3D FPS' },
    key_mash: { bg: '#1d1c12', a: '#8ce619', b: '#facc15', badge: 'RUNNER' },
    orbit_hold: { bg: '#141926', a: '#38bdf8', b: '#8ce619', badge: '3D FLIGHT' },
    vibe_trivia: { bg: '#1e1913', a: '#facc15', b: '#ff6242', badge: 'PUZZLE' },
  };
  const pal = palettes[engine];
  const label = genreBadge || pal.badge;

  return (
    <div
      className="relative h-32 w-full overflow-hidden rounded-lg border-2 border-[#141711]"
      style={{ background: `linear-gradient(135deg, ${pal.bg}, #090b08)` }}
    >
      {thumbnailUrl && !imgFailed ? (
        <>
          <img
            src={thumbnailUrl}
            alt={title}
            loading="lazy"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />
        </>
      ) : (
        <svg viewBox="0 0 320 112" className="h-full w-full" aria-hidden="true">
          <circle cx="268" cy="24" r="38" fill={pal.a} fillOpacity="0.16" />
          <circle cx="52" cy="96" r="30" fill={pal.b} fillOpacity="0.18" />
          <path d="M0 90 Q80 65 160 85 T320 75 L320 112 L0 112 Z" fill={pal.a} fillOpacity="0.15" />
          <text x="18" y="76" fontSize="15" fontWeight="900" fill="#ffffff" fontFamily="sans-serif">
            {title.slice(0, 26)}
          </text>
        </svg>
      )}
      <div className="vibe-crt-scanlines pointer-events-none absolute inset-0" />
      <span
        className="absolute left-2 top-2 -rotate-2 rounded border border-[#141711] px-2 py-0.5 font-mono text-[9px] font-black text-[#141711] shadow"
        style={{ backgroundColor: pal.a }}
      >
        {label.slice(0, 14)}
      </span>
      {releaseYear && (
        <span className="absolute right-2 top-2 rotate-2 rounded border border-white/20 bg-black/80 px-1.5 py-0.5 font-mono text-[9px] font-bold text-[#f3eedc]">
          &apos;{releaseYear.slice(-2)}
        </span>
      )}
    </div>
  );
}

const DEFAULT_GUIDES: Record<ArcadeEngineKind, { keys: string; objective: string }> = {
  bug_whack: { keys: 'MOUSE / TAP', objective: 'Squash green (+2) & gold (+5) bugs. Clicking bombs costs 1 Heart!' },
  token_dodge: { keys: 'MOUSE or ← →', objective: 'Collect green ⚡ orbs (+2) & dodge $$$ cost spikes (-1 Heart).' },
  prompt_pong: { keys: 'MOUSE or ↑ ↓', objective: 'Bounce the ball past the right AI paddle to win points.' },
  regex_racer: { keys: 'MOUSE or ← →', objective: 'Keep the ball bouncing & break every CORS/RLS brick!' },
  memory_stack: { keys: '← ↑ ↓ → / WASD', objective: 'Steer Snake to eat yellow orbs (+4) without crashing.' },
  timing_snap: { keys: 'SPACE / CLICK', objective: 'Flap through gaps between red 502 pipes (+3 per pipe).' },
  color_hex: { keys: 'MOUSE / TAP', objective: 'Click only the moving orb matching the top target color!' },
  key_mash: { keys: 'SPACE / CLICK', objective: 'Jump (double-jump!) over incoming bug spikes (+2 each).' },
  orbit_hold: { keys: 'MOUSE + CLICK', objective: 'Aim turret and fire bolts to shatter CONFLICT asteroids.' },
  vibe_trivia: { keys: '← ↑ ↓ → / BUTTONS', objective: 'Slide & merge matching numbers (2+2→4, 4+4→8) toward 2048!' },
};

export function ArcadeMiniGamePlayer({
  engine,
  title,
  tagline,
  howToPlay,
  embedUrl,
  playableShUrl,
  thumbnailUrl,
  externalLaunchOnly,
  fullscreenSignal,
  onFinishScore,
}: ArcadeMiniGamePlayerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const [score, setScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(35);
  const [phase, setPhase] = useState<'briefing' | 'playing' | 'gameover'>('briefing');
  const [soundOn, setSoundOn] = useState(true);
  const [runSeed, setRunSeed] = useState(0);
  const [viewportMode, setViewportMode] = useState<'direct' | 'playable'>('direct');
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    if (fullscreenSignal && fullscreenSignal > 0) {
      setIsFullscreen(true);
    }
  }, [fullscreenSignal]);

  useEffect(() => {
    if (!isFullscreen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsFullscreen(false);
        if (document.fullscreenElement) {
          document.exitFullscreen().catch(() => {});
        }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isFullscreen]);

  const toggleFullscreen = () => {
    setIsFullscreen((prev) => {
      const next = !prev;
      if (next) {
        containerRef.current?.requestFullscreen?.().catch(() => {});
      } else if (document.fullscreenElement) {
        document.exitFullscreen().catch(() => {});
      }
      return next;
    });
  };

  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const finishCbRef = useRef(onFinishScore);
  finishCbRef.current = onFinishScore;
  const scoreRef = useRef(0);
  const livesRef = useRef(3);

  const [board2048, setBoard2048] = useState<number[][]>(() =>
    spawn2048Tile(spawn2048Tile([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]]))
  );

  function spawn2048Tile(grid: number[][]): number[][] {
    const copy = grid.map((r) => [...r]);
    const empties: [number, number][] = [];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 4; c++) {
        if (copy[r]![c] === 0) empties.push([r, c]);
      }
    }
    if (empties.length > 0) {
      const [r, c] = empties[Math.floor(Math.random() * empties.length)]!;
      copy[r]![c] = Math.random() < 0.85 ? 2 : 4;
    }
    return copy;
  }

  function slide2048(dir: 'left' | 'right' | 'up' | 'down') {
    if (phase !== 'playing') return;
    setBoard2048((prev) => {
      let gained = 0;
      const rotateRight = (g: number[][]) => g[0]!.map((_, c) => g.map((r) => r[c]!).reverse());
      let cur = prev.map((r) => [...r]);
      const turns = dir === 'left' ? 0 : dir === 'down' ? 1 : dir === 'right' ? 2 : 3;
      for (let i = 0; i < turns; i++) cur = rotateRight(cur);

      let moved = false;
      const next = cur.map((row) => {
        const filtered = row.filter((v) => v !== 0);
        const merged: number[] = [];
        for (let i = 0; i < filtered.length; i++) {
          if (i + 1 < filtered.length && filtered[i] === filtered[i + 1]) {
            const val = filtered[i]! * 2;
            merged.push(val);
            gained += val;
            i++;
          } else {
            merged.push(filtered[i]!);
          }
        }
        while (merged.length < 4) merged.push(0);
        if (merged.some((v, idx) => v !== row[idx])) moved = true;
        return merged;
      });

      cur = next;
      for (let i = 0; i < (4 - turns) % 4; i++) cur = rotateRight(cur);
      if (moved) {
        scoreRef.current += Math.max(1, Math.round(gained / 2));
        setScore(scoreRef.current);
        playRetroTone(soundRef.current, gained > 0 ? 620 : 280, 0.06, 'triangle');
        return spawn2048Tile(cur);
      }
      return prev;
    });
  }

  // Return to Briefing & default live view whenever user picks a different game!
  useEffect(() => {
    scoreRef.current = 0;
    livesRef.current = 3;
    setScore(0);
    setLives(3);
    setTimeLeft(engine === 'vibe_trivia' ? 60 : 35);
    setPhase('briefing');
    setViewportMode('direct');
    if (engine === 'vibe_trivia') {
      setBoard2048(spawn2048Tile(spawn2048Tile([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]])));
    }
  }, [engine, title, embedUrl, playableShUrl]);

  const startPlay = () => {
    scoreRef.current = 0;
    livesRef.current = 3;
    setScore(0);
    setLives(3);
    setTimeLeft(engine === 'vibe_trivia' ? 60 : 35);
    if (engine === 'vibe_trivia') {
      setBoard2048(spawn2048Tile(spawn2048Tile([[0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0], [0, 0, 0, 0]])));
    }
    setPhase('playing');
    setRunSeed((s) => s + 1);
    playRetroTone(soundRef.current, 520, 0.08, 'triangle');
  };

  // Timer countdown while playing
  useEffect(() => {
    if (phase !== 'playing' || embedUrl) return;
    const t = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setPhase('gameover');
          playRetroTone(soundRef.current, 210, 0.22, 'sawtooth');
          finishCbRef.current(scoreRef.current);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(t);
  }, [phase, embedUrl]);

  // Keyboard listener for 2048
  useEffect(() => {
    if (engine !== 'vibe_trivia' || phase !== 'playing') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a') { e.preventDefault(); slide2048('left'); }
      if (e.key === 'ArrowRight' || e.key === 'd') { e.preventDefault(); slide2048('right'); }
      if (e.key === 'ArrowUp' || e.key === 'w') { e.preventDefault(); slide2048('up'); }
      if (e.key === 'ArrowDown' || e.key === 's') { e.preventDefault(); slide2048('down'); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [engine, phase]);

  // 60FPS CANVAS LOOP
  useEffect(() => {
    if (embedUrl || engine === 'vibe_trivia' || phase !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let lastTs = performance.now();
    const keys: Record<string, boolean> = {};
    let pointerX = W / 2;
    let pointerY = H / 2;
    const particles: Particle[] = [];

    const addBurst = (x: number, y: number, color: string, count = 12) => {
      for (let i = 0; i < count; i++) {
        const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
        const spd = 40 + Math.random() * 140;
        particles.push({ x, y, vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd, life: 0.45, color, size: 3 });
      }
    };

    const loseLife = () => {
      livesRef.current -= 1;
      setLives(livesRef.current);
      playRetroTone(soundRef.current, 145, 0.16, 'sawtooth');
      if (livesRef.current <= 0) {
        setPhase('gameover');
        finishCbRef.current(scoreRef.current);
      }
    };

    const bumpScore = (delta: number, freq = 540) => {
      scoreRef.current = Math.max(0, scoreRef.current + delta);
      setScore(scoreRef.current);
      playRetroTone(soundRef.current, freq, 0.05, delta > 0 ? 'triangle' : 'sawtooth');
    };

    const moles: { x: number; y: number; r: number; kind: 'bug' | 'gold' | 'bomb'; ttl: number }[] = [];
    let moleSpawnTimer = 0.1;

    let shipX = W / 2;
    const falling: { x: number; y: number; vy: number; kind: 'token' | 'spike'; r: number }[] = [];
    let dodgeTimer = 0;

    let pPaddleY = H / 2 - 42;
    let aiPaddleY = H / 2 - 42;
    let ballX = W / 2;
    let ballY = H / 2;
    let ballVx = 260;
    let ballVy = 165;

    let brPaddleX = W / 2 - 55;
    let brBallX = W / 2;
    let brBallY = H - 65;
    let brVx = 215;
    let brVy = -235;
    const bricks: { x: number; y: number; w: number; h: number; label: string; color: string; alive: boolean }[] = [];
    const brickLabels = ['CORS', 'RLS', 'EXIF', 'XSS', 'ENV', 'JWT', '502', 'SQL'];
    const brickColors = ['#8ce619', '#facc15', '#38bdf8', '#ff6242'];
    for (let r = 0; r < 4; r++) {
      for (let c = 0; c < 8; c++) {
        bricks.push({
          x: 24 + c * 75,
          y: 34 + r * 30,
          w: 67,
          h: 22,
          label: brickLabels[(r * 8 + c) % brickLabels.length]!,
          color: brickColors[r % brickColors.length]!,
          alive: true,
        });
      }
    }

    const CELL = 20;
    const snake: { x: number; y: number }[] = [{ x: 10, y: 9 }, { x: 9, y: 9 }, { x: 8, y: 9 }];
    let snakeDir = { x: 1, y: 0 };
    let nextDir = { x: 1, y: 0 };
    let food = { x: 20, y: 9 };
    let snakeStep = 0;

    let birdY = H / 2;
    let birdVy = 0;
    const pipes: { x: number; gapY: number; passed: boolean }[] = [
      { x: W + 40, gapY: 170, passed: false },
      { x: W + 280, gapY: 200, passed: false },
      { x: W + 520, gapY: 145, passed: false },
    ];

    const palette = ['#8ce619', '#facc15', '#ff6242', '#38bdf8', '#c084fc'];
    let sniperTargetColor = palette[0]!;
    const orbs = palette.map((col, idx) => ({
      x: 90 + idx * 115,
      y: 120 + (idx % 2) * 110,
      vx: (idx % 2 === 0 ? 1 : -1) * (90 + idx * 12),
      vy: (idx % 3 === 0 ? 1 : -1) * 80,
      color: col,
      r: 28,
    }));

    let dinoY = H - 56;
    let dinoVy = 0;
    let jumpsLeft = 2;
    const obstacles: { x: number; h: number; w: number; passed: boolean }[] = [
      { x: W + 80, h: 36, w: 26, passed: false },
      { x: W + 360, h: 46, w: 24, passed: false },
    ];

    let turretAngle = -Math.PI / 2;
    const bullets: { x: number; y: number; vx: number; vy: number }[] = [];
    const asteroids: { x: number; y: number; vx: number; vy: number; r: number }[] = [];
    let astTimer = 0.25;
    let fireCooldown = 0;

    const toCanvasCoords = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * W,
        y: ((clientY - rect.top) / rect.height) * H,
      };
    };

    const triggerAction = (cx?: number, cy?: number) => {
      if (engine === 'timing_snap') {
        birdVy = -260;
        addBurst(120, birdY + 12, '#facc15', 6);
        playRetroTone(soundRef.current, 420, 0.05);
      } else if (engine === 'key_mash') {
        if (jumpsLeft > 0) {
          dinoVy = -390;
          jumpsLeft--;
          addBurst(100, dinoY, '#8ce619', 7);
          playRetroTone(soundRef.current, 480, 0.05);
        }
      } else if (engine === 'orbit_hold' && fireCooldown <= 0) {
        const ang = cx !== undefined && cy !== undefined ? Math.atan2(cy - (H - 36), cx - W / 2) : turretAngle;
        turretAngle = ang;
        bullets.push({ x: W / 2, y: H - 36, vx: Math.cos(ang) * 460, vy: Math.sin(ang) * 460 });
        fireCooldown = 0.14;
        playRetroTone(soundRef.current, 680, 0.04);
      } else if (engine === 'bug_whack' && cx !== undefined && cy !== undefined) {
        for (let i = moles.length - 1; i >= 0; i--) {
          const m = moles[i]!;
          if (Math.hypot(m.x - cx, m.y - cy) <= m.r + 12) {
            moles.splice(i, 1);
            if (m.kind === 'bomb') {
              addBurst(m.x, m.y, '#ff6242', 16);
              loseLife();
            } else if (m.kind === 'gold') {
              bumpScore(5, 840);
              addBurst(m.x, m.y, '#facc15', 18);
            } else {
              bumpScore(2, 560);
              addBurst(m.x, m.y, '#8ce619', 14);
            }
            break;
          }
        }
      } else if (engine === 'color_hex' && cx !== undefined && cy !== undefined) {
        for (const o of orbs) {
          if (Math.hypot(o.x - cx, o.y - cy) <= o.r + 8) {
            if (o.color === sniperTargetColor) {
              bumpScore(3, 720);
              addBurst(o.x, o.y, o.color, 18);
              sniperTargetColor = palette[Math.floor(Math.random() * palette.length)]!;
            } else {
              addBurst(o.x, o.y, '#ff6242', 8);
              loseLife();
            }
            break;
          }
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const pt = toCanvasCoords(e.clientX, e.clientY);
      pointerX = pt.x;
      pointerY = pt.y;
      triggerAction(pt.x, pt.y);
    };
    const onPointerMove = (e: PointerEvent) => {
      const pt = toCanvasCoords(e.clientX, e.clientY);
      pointerX = pt.x;
      pointerY = pt.y;
      if (engine === 'orbit_hold') {
        turretAngle = Math.atan2(pt.y - (H - 36), pt.x - W / 2);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      keys[e.key] = true;
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w') {
        if (['timing_snap', 'key_mash', 'orbit_hold'].includes(engine)) {
          e.preventDefault();
          triggerAction();
        }
      }
      if (engine === 'memory_stack') {
        if (e.key === 'ArrowUp' || e.key === 'w') { e.preventDefault(); if (snakeDir.y === 0) nextDir = { x: 0, y: -1 }; }
        if (e.key === 'ArrowDown' || e.key === 's') { e.preventDefault(); if (snakeDir.y === 0) nextDir = { x: 0, y: 1 }; }
        if (e.key === 'ArrowLeft' || e.key === 'a') { e.preventDefault(); if (snakeDir.x === 0) nextDir = { x: -1, y: 0 }; }
        if (e.key === 'ArrowRight' || e.key === 'd') { e.preventDefault(); if (snakeDir.x === 0) nextDir = { x: 1, y: 0 }; }
      }
    };
    const onKeyUp = (e: KeyboardEvent) => { keys[e.key] = false; };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const step = (ts: number) => {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;

      ctx.fillStyle = '#090d08';
      ctx.fillRect(0, 0, W, H);
      ctx.strokeStyle = 'rgba(140,230,25,0.06)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx < W; gx += 32) { ctx.beginPath(); ctx.moveTo(gx, 0); ctx.lineTo(gx, H); ctx.stroke(); }
      for (let gy = 0; gy < H; gy += 32) { ctx.beginPath(); ctx.moveTo(0, gy); ctx.lineTo(W, gy); ctx.stroke(); }

      if (engine === 'bug_whack') {
        moleSpawnTimer -= dt;
        if (moleSpawnTimer <= 0 && moles.length < 4) {
          moleSpawnTimer = 0.45;
          const rRoll = Math.random();
          moles.push({
            x: 64 + Math.random() * (W - 128),
            y: 64 + Math.random() * (H - 128),
            r: 25,
            kind: rRoll > 0.84 ? 'gold' : rRoll < 0.2 ? 'bomb' : 'bug',
            ttl: 1.55,
          });
        }
        for (let i = moles.length - 1; i >= 0; i--) {
          const m = moles[i]!;
          m.ttl -= dt;
          if (m.ttl <= 0) { moles.splice(i, 1); continue; }
          ctx.beginPath(); ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
          ctx.fillStyle = m.kind === 'gold' ? '#facc15' : m.kind === 'bomb' ? '#ff6242' : '#8ce619';
          ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#141711'; ctx.stroke();
          ctx.fillStyle = '#141711'; ctx.font = 'bold 16px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(m.kind === 'bomb' ? '💣' : m.kind === 'gold' ? '⭐' : '🐛', m.x, m.y + 1);
        }
      } else if (engine === 'token_dodge') {
        if (keys.ArrowLeft || keys.a) shipX -= 360 * dt;
        else if (keys.ArrowRight || keys.d) shipX += 360 * dt;
        else shipX += (pointerX - shipX) * 0.22;
        shipX = Math.max(24, Math.min(W - 24, shipX));

        dodgeTimer -= dt;
        if (dodgeTimer <= 0) {
          dodgeTimer = 0.26;
          const isSpike = Math.random() < 0.42;
          falling.push({ x: 24 + Math.random() * (W - 48), y: -20, vy: 165 + Math.random() * 130, kind: isSpike ? 'spike' : 'token', r: isSpike ? 16 : 13 });
        }
        for (let i = falling.length - 1; i >= 0; i--) {
          const f = falling[i]!;
          f.y += f.vy * dt;
          if (Math.hypot(f.x - shipX, f.y - (H - 36)) < f.r + 18) {
            falling.splice(i, 1);
            if (f.kind === 'token') { bumpScore(2, 620); addBurst(f.x, f.y, '#8ce619', 10); }
            else { addBurst(f.x, f.y, '#ff6242', 14); loseLife(); }
            continue;
          }
          if (f.y > H + 30) { falling.splice(i, 1); continue; }
          ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fillStyle = f.kind === 'spike' ? '#ff6242' : '#8ce619'; ctx.fill();
          ctx.fillStyle = '#141711'; ctx.font = 'bold 11px monospace'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          ctx.fillText(f.kind === 'spike' ? '$$$' : '⚡', f.x, f.y);
        }
        ctx.beginPath(); ctx.moveTo(shipX, H - 56); ctx.lineTo(shipX - 18, H - 22); ctx.lineTo(shipX + 18, H - 22); ctx.closePath();
        ctx.fillStyle = '#facc15'; ctx.fill();
      } else if (engine === 'prompt_pong') {
        if (keys.ArrowUp || keys.w) pPaddleY -= 340 * dt;
        else if (keys.ArrowDown || keys.s) pPaddleY += 340 * dt;
        else pPaddleY += (pointerY - 42 - pPaddleY) * 0.22;
        pPaddleY = Math.max(10, Math.min(H - 94, pPaddleY));
        aiPaddleY += ((ballY - 42) - aiPaddleY) * 0.1;
        aiPaddleY = Math.max(10, Math.min(H - 94, aiPaddleY));

        ballX += ballVx * dt; ballY += ballVy * dt;
        if (ballY < 12 || ballY > H - 12) ballVy *= -1;
        if (ballX < 36 && ballX > 18 && ballY > pPaddleY && ballY < pPaddleY + 84 && ballVx < 0) {
          ballVx = Math.abs(ballVx) * 1.04;
          ballVy += ((ballY - (pPaddleY + 42)) / 42) * 110;
          bumpScore(2, 560); addBurst(ballX, ballY, '#8ce619', 10);
        }
        if (ballX > W - 36 && ballX < W - 18 && ballY > aiPaddleY && ballY < aiPaddleY + 84 && ballVx > 0) {
          ballVx = -Math.abs(ballVx) * 1.02;
          playRetroTone(soundRef.current, 400, 0.04); addBurst(ballX, ballY, '#facc15', 8);
        }
        if (ballX < 0) { ballX = W / 2; ballY = H / 2; ballVx = 260; loseLife(); }
        if (ballX > W) { ballX = W / 2; ballY = H / 2; ballVx = -260; bumpScore(4, 780); }

        ctx.fillStyle = '#8ce619'; ctx.fillRect(18, pPaddleY, 14, 84);
        ctx.fillStyle = '#facc15'; ctx.fillRect(W - 32, aiPaddleY, 14, 84);
        ctx.beginPath(); ctx.arc(ballX, ballY, 10, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
      } else if (engine === 'regex_racer') {
        if (keys.ArrowLeft || keys.a) brPaddleX -= 400 * dt;
        else if (keys.ArrowRight || keys.d) brPaddleX += 400 * dt;
        else brPaddleX += (pointerX - 55 - brPaddleX) * 0.25;
        brPaddleX = Math.max(8, Math.min(W - 118, brPaddleX));

        brBallX += brVx * dt; brBallY += brVy * dt;
        if (brBallX < 10 || brBallX > W - 10) brVx *= -1;
        if (brBallY < 10) brVy = Math.abs(brVy);
        if (brBallY > H - 38 && brBallX > brPaddleX && brBallX < brPaddleX + 110 && brVy > 0) {
          brVy = -Math.abs(brVy);
          brVx = ((brBallX - (brPaddleX + 55)) / 55) * 280;
          playRetroTone(soundRef.current, 420, 0.04);
        }
        if (brBallY > H + 12) { brBallX = W / 2; brBallY = H - 70; brVy = -240; loseLife(); }

        for (const b of bricks) {
          if (!b.alive) continue;
          if (brBallX > b.x && brBallX < b.x + b.w && brBallY > b.y && brBallY < b.y + b.h) {
            b.alive = false; brVy *= -1;
            bumpScore(3, 640); addBurst(b.x + b.w / 2, b.y + b.h / 2, b.color, 12);
          }
          if (b.alive) {
            ctx.fillStyle = b.color; ctx.fillRect(b.x, b.y, b.w, b.h);
            ctx.fillStyle = '#141711'; ctx.font = 'bold 10px monospace'; ctx.textAlign = 'center';
            ctx.fillText(b.label, b.x + b.w / 2, b.y + 15);
          }
        }
        ctx.fillStyle = '#8ce619'; ctx.fillRect(brPaddleX, H - 28, 110, 12);
        ctx.beginPath(); ctx.arc(brBallX, brBallY, 8, 0, Math.PI * 2); ctx.fillStyle = '#facc15'; ctx.fill();
      } else if (engine === 'memory_stack') {
        snakeStep += dt;
        if (snakeStep >= 0.095) {
          snakeStep = 0; snakeDir = nextDir;
          const head = { x: (snake[0]!.x + snakeDir.x + 32) % 32, y: (snake[0]!.y + snakeDir.y + 18) % 18 };
          if (snake.some((s) => s.x === head.x && s.y === head.y)) {
            snake.splice(3); loseLife();
          }
          snake.unshift(head);
          if (head.x === food.x && head.y === food.y) {
            bumpScore(4, 720); addBurst(food.x * CELL + 10, food.y * CELL + 10, '#facc15', 14);
            food = { x: Math.floor(Math.random() * 32), y: Math.floor(Math.random() * 18) };
          } else {
            snake.pop();
          }
        }
        ctx.fillStyle = '#facc15'; ctx.beginPath(); ctx.arc(food.x * CELL + 10, food.y * CELL + 10, 8, 0, Math.PI * 2); ctx.fill();
        snake.forEach((seg, idx) => {
          ctx.fillStyle = idx === 0 ? '#8ce619' : '#4ade80';
          ctx.fillRect(seg.x * CELL + 2, seg.y * CELL + 2, CELL - 4, CELL - 4);
        });
      } else if (engine === 'timing_snap') {
        birdVy += 620 * dt;
        birdY = Math.max(16, Math.min(H - 16, birdY + birdVy * dt));
        for (const p of pipes) {
          p.x -= 165 * dt;
          if (!p.passed && p.x + 44 < 120) { p.passed = true; bumpScore(3, 660); }
          if (p.x < -56) { p.x = W + 80; p.gapY = 95 + Math.random() * 165; p.passed = false; }
          const topH = p.gapY - 62;
          const botY = p.gapY + 62;
          if (120 + 12 > p.x && 120 - 12 < p.x + 44 && (birdY - 12 < topH || birdY + 12 > botY)) {
            birdY = H / 2; birdVy = 0; p.x = W + 120;
            addBurst(120, birdY, '#ff6242', 14); loseLife();
          }
          ctx.fillStyle = '#ff6242'; ctx.fillRect(p.x, 0, 44, topH); ctx.fillRect(p.x, botY, 44, H - botY);
        }
        ctx.beginPath(); ctx.arc(120, birdY, 13, 0, Math.PI * 2); ctx.fillStyle = '#facc15'; ctx.fill();
      } else if (engine === 'color_hex') {
        ctx.fillStyle = sniperTargetColor; ctx.fillRect(W / 2 - 70, 14, 140, 28);
        ctx.fillStyle = '#141711'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
        ctx.fillText(`SHOOT ${sniperTargetColor.toUpperCase()}`, W / 2, 32);
        for (const o of orbs) {
          o.x += o.vx * dt; o.y += o.vy * dt;
          if (o.x < 40 || o.x > W - 40) o.vx *= -1;
          if (o.y < 75 || o.y > H - 40) o.vy *= -1;
          ctx.beginPath(); ctx.arc(o.x, o.y, o.r, 0, Math.PI * 2);
          ctx.fillStyle = o.color; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#ffffff'; ctx.stroke();
        }
      } else if (engine === 'key_mash') {
        dinoVy += 940 * dt; dinoY += dinoVy * dt;
        if (dinoY >= H - 56) { dinoY = H - 56; dinoVy = 0; jumpsLeft = 2; }
        ctx.fillStyle = '#25331e'; ctx.fillRect(0, H - 30, W, 30);
        for (const ob of obstacles) {
          ob.x -= 250 * dt;
          if (!ob.passed && ob.x + ob.w < 84) { ob.passed = true; bumpScore(2, 620); }
          if (ob.x < -30) { ob.x = W + 80 + Math.random() * 140; ob.passed = false; }
          if (100 + 16 > ob.x && 84 < ob.x + ob.w && dinoY + 26 > H - 30 - ob.h) {
            ob.x = W + 160; addBurst(100, dinoY, '#ff6242', 12); loseLife();
          }
          ctx.fillStyle = '#ff6242'; ctx.fillRect(ob.x, H - 30 - ob.h, ob.w, ob.h);
        }
        ctx.fillStyle = '#8ce619'; ctx.fillRect(84, dinoY - 2, 28, 28);
      } else if (engine === 'orbit_hold') {
        fireCooldown = Math.max(0, fireCooldown - dt);
        astTimer -= dt;
        if (astTimer <= 0) {
          astTimer = 0.6;
          asteroids.push({ x: 30 + Math.random() * (W - 60), y: -20, vx: (Math.random() - 0.5) * 60, vy: 85 + Math.random() * 75, r: 20 });
        }
        for (let bi = bullets.length - 1; bi >= 0; bi--) {
          const b = bullets[bi]!;
          b.x += b.vx * dt; b.y += b.vy * dt;
          ctx.fillStyle = '#8ce619'; ctx.beginPath(); ctx.arc(b.x, b.y, 4, 0, Math.PI * 2); ctx.fill();
          if (b.x < 0 || b.x > W || b.y < 0 || b.y > H) bullets.splice(bi, 1);
        }
        for (let ai = asteroids.length - 1; ai >= 0; ai--) {
          const a = asteroids[ai]!;
          a.x += a.vx * dt; a.y += a.vy * dt;
          let hit = false;
          for (let bi = bullets.length - 1; bi >= 0; bi--) {
            if (Math.hypot(a.x - bullets[bi]!.x, a.y - bullets[bi]!.y) < a.r + 5) { bullets.splice(bi, 1); hit = true; break; }
          }
          if (hit) { asteroids.splice(ai, 1); bumpScore(3, 680); addBurst(a.x, a.y, '#facc15', 14); continue; }
          if (a.y > H + 20) { asteroids.splice(ai, 1); loseLife(); continue; }
          ctx.beginPath(); ctx.arc(a.x, a.y, a.r, 0, Math.PI * 2);
          ctx.fillStyle = '#ff6242'; ctx.fill(); ctx.fillStyle = '#fff'; ctx.font = 'bold 9px monospace'; ctx.textAlign = 'center';
          ctx.fillText('CONFLICT', a.x, a.y + 3);
        }
        ctx.save(); ctx.translate(W / 2, H - 36); ctx.rotate(turretAngle);
        ctx.fillStyle = '#facc15'; ctx.fillRect(0, -5, 28, 10); ctx.restore();
        ctx.beginPath(); ctx.arc(W / 2, H - 36, 16, 0, Math.PI * 2); ctx.fillStyle = '#8ce619'; ctx.fill();
      }

      for (let i = particles.length - 1; i >= 0; i--) {
        const pt = particles[i]!; pt.life -= dt;
        if (pt.life <= 0) { particles.splice(i, 1); continue; }
        pt.x += pt.vx * dt; pt.y += pt.vy * dt;
        ctx.globalAlpha = Math.max(0, pt.life * 2);
        ctx.fillStyle = pt.color; ctx.fillRect(pt.x, pt.y, pt.size, pt.size);
        ctx.globalAlpha = 1;
      }

      raf = requestAnimationFrame(step);
    };

    raf = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(raf);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
    };
  }, [engine, phase, runSeed, embedUrl]);

  const guide = DEFAULT_GUIDES[engine];

  return (
    <div
      ref={containerRef}
      className={
        isFullscreen
          ? 'fixed inset-0 z-50 flex flex-col bg-[#060805] p-3 sm:p-5'
          : 'vibe-rolling-frame shadow-2xl'
      }
    >
      <div
        className={
          isFullscreen
            ? 'flex flex-1 flex-col rounded-2xl border-2 border-[#8ce619]/40 bg-[#0c100a] p-3 sm:p-4 space-y-3 min-h-0'
            : 'rounded-[calc(1.5rem-2px)] bg-[#0c100a] p-4 space-y-3'
        }
      >
        {/* Top Arcade Cabinet HUD */}
        <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs shrink-0">
          <div className="flex items-center gap-2">
            <span className="rounded bg-[#8ce619] px-2 py-0.5 font-black text-[#141711]">ARCADE</span>
            <span className="font-bold text-white">{title}</span>
          </div>
          <div className="flex items-center gap-2.5">
            {!embedUrl && phase === 'playing' && (
              <div className="flex items-center gap-0.5" title="Remaining lives">
                {[0, 1, 2].map((i) => (
                  <Heart
                    key={i}
                    className={`h-3.5 w-3.5 ${
                      i < lives ? 'fill-[#ff6242] text-[#ff6242]' : 'text-zinc-700'
                    }`}
                  />
                ))}
              </div>
            )}
            <button
              type="button"
              onClick={() => setSoundOn((s) => !s)}
              className="rounded border border-white/15 p-1 text-zinc-300 hover:text-white"
              title="Toggle arcade audio"
            >
              {soundOn ? <Volume2 className="h-3.5 w-3.5 text-[#8ce619]" /> : <VolumeX className="h-3.5 w-3.5" />}
            </button>
            {!embedUrl && (
              <>
                <span className="font-black text-[#facc15]">SCORE: {score}</span>
                <span className="rounded bg-white/10 px-2 py-0.5 font-bold text-white">{timeLeft}s</span>
              </>
            )}
            <button
              type="button"
              onClick={toggleFullscreen}
              className="inline-flex items-center gap-1 rounded-lg border border-[#8ce619]/50 bg-[#8ce619]/15 px-2.5 py-1 text-[11px] font-black text-[#8ce619] transition hover:bg-[#8ce619] hover:text-[#141711]"
              title={isFullscreen ? 'Exit fullscreen (Esc)' : 'Expand gameplay to full screen'}
            >
              {isFullscreen ? (
                <>
                  <Minimize2 className="h-3.5 w-3.5" /> Exit Fullscreen
                </>
              ) : (
                <>
                  <Maximize2 className="h-3.5 w-3.5" /> Fullscreen
                </>
              )}
            </button>
          </div>
        </div>

        {/* Real Live Browser Game (In-App Game Viewport OR playable.sh Interface OR Launch Card) */}
        {embedUrl ? (
          <div className={`flex flex-col space-y-2.5 ${isFullscreen ? 'flex-1 min-h-0' : ''}`}>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[#8ce619]/30 bg-[#121810] px-3 py-1.5 font-mono text-[10px] text-[#8ce619] shrink-0">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setViewportMode('direct')}
                  className={`rounded px-2 py-0.5 font-black transition ${
                    viewportMode === 'direct'
                      ? 'bg-[#8ce619] text-[#141711]'
                      : 'border border-white/15 bg-black/40 text-zinc-300 hover:text-white'
                  }`}
                >
                  {externalLaunchOnly ? 'Game Card' : `Play Live (${new URL(embedUrl).hostname})`}
                </button>
                {playableShUrl && (
                  <button
                    type="button"
                    onClick={() => setViewportMode('playable')}
                    className={`rounded px-2 py-0.5 font-black transition ${
                      viewportMode === 'playable'
                        ? 'bg-[#facc15] text-[#141711]'
                        : 'border border-white/15 bg-black/40 text-zinc-300 hover:text-white'
                    }`}
                  >
                    playable.sh View
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onFinishScore(100)}
                  className="rounded bg-[#8ce619] px-2 py-0.5 font-black text-[#141711] hover:bg-[#facc15]"
                >
                  Log Play (+20 Karma)
                </button>
                <a
                  href={embedUrl}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="inline-flex items-center gap-1 text-[#facc15] hover:underline"
                >
                  Open Tab <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            {viewportMode === 'playable' && playableShUrl ? (
              <iframe
                src={playableShUrl}
                title={`${title} on playable.sh`}
                sandbox="allow-scripts allow-same-origin allow-popups allow-forms"
                className={`w-full rounded-xl border-2 border-[#facc15]/40 bg-white ${
                  isFullscreen ? 'flex-1 min-h-0' : 'h-[74vh] min-h-[560px]'
                }`}
              />
            ) : externalLaunchOnly ? (
              <div className="vibe-paper-note vibe-tape-strip flex min-h-[420px] flex-1 flex-col justify-between rounded-xl p-6 text-[#141711] space-y-5">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-black uppercase">
                    <span className="rounded bg-[#ff6242] px-2.5 py-0.5 text-white">
                      DIRECT PLAY LAUNCH
                    </span>
                    <span className="rounded bg-[#141711] px-2.5 py-0.5 text-[#8ce619]">
                      {new URL(embedUrl).hostname}
                    </span>
                  </div>
                  {thumbnailUrl && (
                    <div className="overflow-hidden rounded-xl border-2 border-[#141711]">
                      <img
                        src={thumbnailUrl}
                        alt={title}
                        className="h-60 w-full object-cover"
                      />
                    </div>
                  )}
                  <h3 className="font-display text-2xl font-black text-[#141711]">{title}</h3>
                  {tagline && <p className="text-xs leading-relaxed text-neutral-800">{tagline}</p>}
                  {howToPlay && (
                    <p className="rounded-lg border border-[#141711]/30 bg-white/80 px-3 py-2 text-[11px] font-medium text-neutral-800">
                      {howToPlay}
                    </p>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <a
                    href={embedUrl}
                    target="_blank"
                    rel="noreferrer noopener"
                    className="vibe-accent-grad inline-flex flex-1 items-center justify-center gap-2 rounded-xl border-2 border-[#141711] px-5 py-3 text-sm font-black vibe-stamp-shadow transition hover:-translate-y-0.5"
                  >
                    <Play className="h-4 w-4 fill-current" />
                    Play {title.split('—')[0]?.trim()} Direct
                    <ExternalLink className="h-4 w-4" />
                  </a>
                  {playableShUrl && (
                    <button
                      type="button"
                      onClick={() => setViewportMode('playable')}
                      className="rounded-xl border-2 border-[#141711] bg-[#facc15] px-4 py-3 text-xs font-black text-[#141711] hover:bg-white"
                    >
                      Open playable.sh Here
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <>
                <iframe
                  src={embedUrl}
                  title={title}
                  sandbox="allow-scripts allow-same-origin allow-pointer-lock allow-forms allow-popups"
                  allow="fullscreen; pointer-lock"
                  className={`w-full rounded-xl border-2 border-white/15 bg-black ${
                    isFullscreen ? 'flex-1 min-h-0' : 'h-[74vh] min-h-[560px]'
                  }`}
                />
                {howToPlay && !isFullscreen && (
                  <p className="rounded-lg bg-[#141712] px-3 py-2 text-xs text-[#c6cebf]">
                    <strong>Controls &amp; How to Play:</strong> {howToPlay}
                  </p>
                )}
              </>
            )}
          </div>
        ) : phase === 'briefing' ? (
          /* CLEAR PRE-GAME BRIEFING OVERLAY SO PLAYER UNDERSTANDS HOW TO PLAY */
          <div className="vibe-paper-note flex min-h-[290px] flex-col justify-between rounded-xl p-6 text-[#141711]">
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[10px] font-black uppercase">
                <span className="rounded bg-[#141711] px-2 py-0.5 text-[#facc15]">HOW TO PLAY</span>
                <span className="rounded bg-[#8ce619] px-2 py-0.5 text-[#141711]">
                  CONTROLS: {guide.keys}
                </span>
              </div>
              <h3 className="font-display text-2xl font-black">{title}</h3>
              <p className="text-xs font-medium text-neutral-800">{howToPlay || tagline || guide.objective}</p>
              <div className="rounded-lg border-2 border-[#141711] bg-white px-3.5 py-2.5 font-mono text-xs font-bold">
                GOAL: {guide.objective}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-4">
              <span className="font-mono text-[11px] font-bold text-neutral-700">
                Reward: +20 Community Karma &amp; +15 Coins
              </span>
              <button
                type="button"
                onClick={startPlay}
                className="inline-flex items-center gap-2 rounded-xl border-2 border-[#141711] bg-[#8ce619] px-6 py-2.5 text-sm font-black text-[#141711] vibe-stamp-shadow transition hover:-translate-y-0.5"
              >
                <Play className="h-4 w-4 fill-current" />
                START GAME
              </button>
            </div>
          </div>
        ) : phase === 'gameover' ? (
          <div className="flex h-[290px] flex-col items-center justify-center rounded-xl border border-white/10 bg-[#090d08] text-center space-y-3">
            <div className="font-mono text-xs font-bold text-[#facc15]">
              {lives <= 0 ? 'OUT OF HEARTS!' : 'TIME UP!'}
            </div>
            <div className="text-4xl font-black text-[#8ce619]">{score} pts</div>
            <p className="text-xs text-[#9da694]">
              +20 Community Karma added toward your Top-of-Homepage rank!
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={startPlay}
                className="vibe-yellow-grad rounded-xl border-2 border-[#141711] px-6 py-2 text-xs font-black vibe-stamp-shadow"
              >
                Play Again
              </button>
              <button
                type="button"
                onClick={() => setPhase('briefing')}
                className="rounded-xl border border-white/15 bg-[#121610] px-4 py-2 text-xs font-bold text-white"
              >
                Instructions
              </button>
            </div>
          </div>
        ) : engine === 'vibe_trivia' ? (
          <div className="space-y-3 rounded-xl border border-white/10 bg-[#090d08] p-4">
            <div className="mx-auto grid max-w-[270px] grid-cols-4 gap-2">
              {board2048.flatMap((row, ri) =>
                row.map((val, ci) => (
                  <div
                    key={`${ri}-${ci}`}
                    className={`flex h-14 items-center justify-center rounded-lg font-mono text-base font-black ${
                      val === 0
                        ? 'bg-white/5 text-transparent'
                        : val >= 64
                          ? 'bg-[#ff6242] text-white'
                          : val >= 16
                            ? 'bg-[#facc15] text-[#141711]'
                            : 'bg-[#8ce619] text-[#141711]'
                    }`}
                  >
                    {val}
                  </div>
                ))
              )}
            </div>
            <div className="flex justify-center gap-2 font-mono text-xs">
              <button type="button" onClick={() => slide2048('left')} className="rounded bg-white/10 px-3 py-1 text-white">◀</button>
              <button type="button" onClick={() => slide2048('up')} className="rounded bg-white/10 px-3 py-1 text-white">▲</button>
              <button type="button" onClick={() => slide2048('down')} className="rounded bg-white/10 px-3 py-1 text-white">▼</button>
              <button type="button" onClick={() => slide2048('right')} className="rounded bg-white/10 px-3 py-1 text-white">▶</button>
            </div>
          </div>
        ) : (
          <div className="relative overflow-hidden rounded-xl border-2 border-white/10 bg-[#070a06]">
            <canvas
              ref={canvasRef}
              width={W}
              height={H}
              className="block w-full aspect-[16/9] cursor-crosshair touch-none"
            />
          </div>
        )}

        {!embedUrl && (
          <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#9da694]">
            <span>Controls: {guide.keys}</span>
            {phase === 'playing' && (
              <button type="button" onClick={startPlay} className="text-[#8ce619] hover:underline">
                Restart Round
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
