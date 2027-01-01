import { useEffect, useRef, useState } from 'react';
import { Compass, MapPin } from 'lucide-react';

export interface RouteStop {
  id: string;
  mile: string;
  shield: string;
  region: string;
  title: string;
  subtitle: string;
  souvenirName: string;
  souvenirTag: string;
  xRatio: number;
  zRatio: number;
}

interface Route66TerrainMapProps {
  stops: RouteStop[];
  activeStopId: string;
  visitedIds: string[];
  onSelectStop: (stopId: string) => void;
}

/**
 * Expedia Route 66-inspired Interactive 3D Topographic Map:
 * Projects a wireframe desert/coastal ridge mesh + glowing golden Route spline in real time.
 * Users can drag to pan/tilt the 3D terrain and click any Route Shield landmark stop.
 */
export function Route66TerrainMap({
  stops,
  activeStopId,
  visitedIds,
  onSelectStop,
}: Route66TerrainMapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rotOffset, setRotOffset] = useState({ yaw: 0, pitch: 0 });
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });
  const [projectedStops, setProjectedStops] = useState<
    { id: string; x: number; y: number; scale: number }[]
  >([]);

  const activeIdx = Math.max(
    0,
    stops.findIndex((s) => s.id === activeStopId)
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let time = 0;

    const project = (nx: number, nz: number, ny: number, w: number, h: number) => {
      const targetYaw = (activeIdx - 2) * 0.06 + rotOffset.yaw;
      const targetPitch = 0.56 + rotOffset.pitch;
      const cosY = Math.cos(targetYaw);
      const sinY = Math.sin(targetYaw);

      const rx = nx * cosY - nz * sinY;
      const rz = nx * sinY + nz * cosY;

      const py = ny * Math.cos(targetPitch) - rz * Math.sin(targetPitch);
      const pz = ny * Math.sin(targetPitch) + rz * Math.cos(targetPitch) + 2.55;

      const fov = Math.min(w, h) * 1.12;
      const sx = w / 2 + (rx / Math.max(0.6, pz)) * fov;
      const sy = h * 0.55 - (py / Math.max(0.6, pz)) * fov;
      return { sx, sy, scale: Math.max(0.45, Math.min(1.3, 2.3 / Math.max(0.6, pz))) };
    };

    const heightAt = (nx: number, nz: number, t: number) => {
      // Mountain ridge on sides, flat desert valley highway along the curved route center
      const routeX = Math.sin(nz * 1.45) * 0.38;
      const distFromRoad = Math.abs(nx - routeX);
      const ridge = Math.pow(Math.max(0, distFromRoad - 0.14), 1.4) * 0.55;
      const wave =
        Math.sin(nx * 4.5 + t * 0.4) * Math.cos(nz * 3.8) * 0.045 +
        Math.sin(nz * 6.2) * 0.025;
      return Math.min(0.65, ridge + wave);
    };

    const drawFrame = () => {
      time += 0.015;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = canvas.clientWidth || 900;
      const h = canvas.clientHeight || 390;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // California Route 66 sun-baked burnt-orange & desert canyon glow
      const sky = ctx.createRadialGradient(w * 0.5, h * 0.25, 20, w * 0.5, h * 0.45, w * 0.72);
      sky.addColorStop(0, 'rgba(252, 215, 42, 0.26)');
      sky.addColorStop(0.45, 'rgba(212, 103, 26, 0.22)');
      sky.addColorStop(1, 'rgba(27, 21, 17, 0)');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // 3D Topographic Ridge Grid
      const cols = 22;
      const rows = 18;
      ctx.lineWidth = 1;
      for (let r = 0; r < rows; r++) {
        const nz = -1.1 + (r / (rows - 1)) * 2.2;
        ctx.beginPath();
        for (let c = 0; c < cols; c++) {
          const nx = -1.35 + (c / (cols - 1)) * 2.7;
          const ny = heightAt(nx, nz, time);
          const pt = project(nx, nz, ny, w, h);
          if (c === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.strokeStyle = `rgba(239, 234, 216, ${0.08 + (r / rows) * 0.16})`;
        ctx.stroke();
      }

      for (let c = 0; c < cols; c += 2) {
        const nx = -1.35 + (c / (cols - 1)) * 2.7;
        ctx.beginPath();
        for (let r = 0; r < rows; r++) {
          const nz = -1.1 + (r / (rows - 1)) * 2.2;
          const ny = heightAt(nx, nz, time);
          const pt = project(nx, nz, ny, w, h);
          if (r === 0) ctx.moveTo(pt.sx, pt.sy);
          else ctx.lineTo(pt.sx, pt.sy);
        }
        ctx.strokeStyle = 'rgba(212, 103, 26, 0.18)';
        ctx.stroke();
      }

      // Glowing Route 66 Golden Highway Ribbon
      ctx.beginPath();
      const splineSteps = 70;
      for (let i = 0; i <= splineSteps; i++) {
        const nz = -1.05 + (i / splineSteps) * 2.1;
        const nx = Math.sin(nz * 1.45) * 0.38;
        const ny = heightAt(nx, nz, time) + 0.025;
        const pt = project(nx, nz, ny, w, h);
        if (i === 0) ctx.moveTo(pt.sx, pt.sy);
        else ctx.lineTo(pt.sx, pt.sy);
      }
      ctx.strokeStyle = 'rgba(212, 103, 26, 0.65)';
      ctx.lineWidth = 9;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.strokeStyle = '#FCD72A';
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // Animated pulse cruiser traveling along the road
      const cruiserT = ((time * 0.18) % 1) * 2.1 - 1.05;
      const cruiserX = Math.sin(cruiserT * 1.45) * 0.38;
      const cruiserY = heightAt(cruiserX, cruiserT, time) + 0.04;
      const cPt = project(cruiserX, cruiserT, cruiserY, w, h);
      ctx.beginPath();
      ctx.arc(cPt.sx, cPt.sy, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = '#F4EBCC';
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = '#D94E34';
      ctx.stroke();

      // Project interactive stop pins onto DOM coordinates
      const nextStops = stops.map((s) => {
        const nz = -0.9 + s.zRatio * 1.8;
        const nx = Math.sin(nz * 1.45) * 0.38 + (s.xRatio - 0.5) * 0.28;
        const ny = heightAt(nx, nz, time) + 0.06;
        const pt = project(nx, nz, ny, w, h);
        return { id: s.id, x: pt.sx, y: pt.sy, scale: pt.scale };
      });
      setProjectedStops(nextStops);

      raf = requestAnimationFrame(drawFrame);
    };

    raf = requestAnimationFrame(drawFrame);
    return () => cancelAnimationFrame(raf);
  }, [activeIdx, rotOffset.pitch, rotOffset.yaw, stops]);

  return (
    <div
      className="relative h-[370px] w-full cursor-grab overflow-hidden rounded-2xl border-2 border-[#F4EBCC]/20 bg-[#110E0B] shadow-2xl active:cursor-grabbing sm:h-[430px]"
      onPointerDown={(e) => {
        dragRef.current = { active: true, x: e.clientX, y: e.clientY };
      }}
      onPointerMove={(e) => {
        if (!dragRef.current.active) return;
        const dx = e.clientX - dragRef.current.x;
        const dy = e.clientY - dragRef.current.y;
        dragRef.current = { active: true, x: e.clientX, y: e.clientY };
        setRotOffset((prev) => ({
          yaw: Math.max(-0.45, Math.min(0.45, prev.yaw + dx * 0.004)),
          pitch: Math.max(-0.22, Math.min(0.28, prev.pitch + dy * 0.003)),
        }));
      }}
      onPointerUp={() => {
        dragRef.current.active = false;
      }}
      onPointerLeave={() => {
        dragRef.current.active = false;
      }}
    >
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* Top HUD Map Legend */}
      <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap items-center gap-2 font-mono text-[10px]">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#FDDB32]/50 bg-[#14110E]/85 px-3 py-1 font-bold text-[#FDDB32] backdrop-blur-sm">
          <Compass className="h-3.5 w-3.5" /> DRAG 3D TOPOGRAPHIC ROUTE
        </span>
        <span className="rounded-full border border-[#F4EBCC]/15 bg-[#14110E]/80 px-2.5 py-1 text-[#F4EBCC]">
          {visitedIds.length} / {stops.length} Stops Unlocked
        </span>
      </div>

      {/* Projected Interactive Route Shield Landmarks */}
      {projectedStops.map((p) => {
        const stop = stops.find((s) => s.id === p.id);
        if (!stop) return null;
        const active = stop.id === activeStopId;
        const unlocked = visitedIds.includes(stop.id);
        return (
          <button
            key={stop.id}
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onSelectStop(stop.id);
            }}
            style={{
              left: `${p.x}px`,
              top: `${p.y}px`,
              transform: `translate(-50%, -85%) scale(${active ? Math.max(1.06, p.scale) : p.scale})`,
            }}
            className={`group absolute z-10 flex flex-col items-center transition-transform duration-150 ${
              active ? 'z-20' : ''
            }`}
          >
            <div
              className={`flex items-center gap-1.5 rounded-lg border-2 px-2.5 py-1 font-mono text-[10px] font-black shadow-lg ${
                active
                  ? 'border-[#14110E] bg-[#FDDB32] text-[#14110E]'
                  : unlocked
                    ? 'border-[#F4EBCC]/40 bg-[#236B43] text-[#F4EBCC]'
                    : 'border-[#F4EBCC]/25 bg-[#18130F]/95 text-[#F4EBCC] group-hover:border-[#FDDB32]'
              }`}
            >
              <MapPin className="h-3 w-3 shrink-0" />
              <span>{stop.shield}</span>
              <span className="hidden sm:inline font-sans font-bold">{stop.title}</span>
            </div>
            <span
              className={`mt-1 h-2.5 w-2.5 rounded-full border-2 border-[#14110E] ${
                active ? 'bg-[#D94E34] ring-4 ring-[#FDDB32]/40' : 'bg-[#F4EBCC]'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
