import { useEffect, useRef, useState } from 'react';
import { Compass, MapPin, Navigation, Play, Pause } from 'lucide-react';
import { CODER_VEHICLES, type CoderVehicleId } from './CoderVanIllustration.js';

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
  vehicleId: CoderVehicleId;
  onVehicleChange?: (id: CoderVehicleId) => void;
  onSelectStop: (stopId: string) => void;
}

/**
 * Interactive 3D Topographic Map with Live Driving Camper Van / Coder Rig:
 * Renders a sage-green & gold wireframe terrain ridge, projected golden Route spline,
 * animated 3D road-cruising Coder Van oriented along the highway tangent,
 * and clickable Route Shield stops.
 */
export function Route66TerrainMap({
  stops,
  activeStopId,
  visitedIds,
  vehicleId,
  onVehicleChange,
  onSelectStop,
}: Route66TerrainMapProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [rotOffset, setRotOffset] = useState({ yaw: 0, pitch: 0 });
  const [cruising, setCruising] = useState(true);
  const dragRef = useRef<{ active: boolean; x: number; y: number }>({ active: false, x: 0, y: 0 });
  const [projectedStops, setProjectedStops] = useState<
    { id: string; x: number; y: number; scale: number }[]
  >([]);

  const activeIdx = Math.max(
    0,
    stops.findIndex((s) => s.id === activeStopId)
  );
  const selectedVehicle = CODER_VEHICLES.find((v) => v.id === vehicleId) ?? CODER_VEHICLES[0]!;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let raf = 0;
    let time = 0;
    let cruiserProgress = (stops[activeIdx]?.zRatio ?? 0.1) * 2.0 - 1.0;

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
      if (cruising) {
        cruiserProgress += 0.0036;
        if (cruiserProgress > 1.05) cruiserProgress = -1.05;
      } else {
        const targetZ = -0.9 + (stops[activeIdx]?.zRatio ?? 0) * 1.8;
        cruiserProgress += (targetZ - cruiserProgress) * 0.08;
      }

      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = canvas.clientWidth || 900;
      const h = canvas.clientHeight || 390;
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Botanical light-green & warm sun horizon glow
      const sky = ctx.createRadialGradient(w * 0.5, h * 0.25, 20, w * 0.5, h * 0.45, w * 0.72);
      sky.addColorStop(0, 'rgba(247, 212, 50, 0.22)');
      sky.addColorStop(0.45, 'rgba(138, 184, 123, 0.24)');
      sky.addColorStop(1, 'rgba(17, 29, 21, 0)');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      // 3D Topographic Sage-Green Ridge Grid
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
        ctx.strokeStyle = `rgba(184, 218, 176, ${0.1 + (r / rows) * 0.22})`;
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
        ctx.strokeStyle = 'rgba(138, 184, 123, 0.22)';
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
      ctx.strokeStyle = 'rgba(34, 94, 59, 0.78)';
      ctx.lineWidth = 10;
      ctx.lineCap = 'round';
      ctx.stroke();

      ctx.strokeStyle = '#F7D432';
      ctx.lineWidth = 3.2;
      ctx.stroke();

      // Projected 3D-oriented Camper Van / Coder Vehicle along the Highway
      const cz = cruiserProgress;
      const cx = Math.sin(cz * 1.45) * 0.38;
      const cy = heightAt(cx, cz, time) + 0.045;
      const cPt = project(cx, cz, cy, w, h);

      const czAhead = Math.min(1.08, cz + 0.06);
      const cxAhead = Math.sin(czAhead * 1.45) * 0.38;
      const cyAhead = heightAt(cxAhead, czAhead, time) + 0.045;
      const aPt = project(cxAhead, czAhead, cyAhead, w, h);

      const angle = Math.atan2(aPt.sy - cPt.sy, aPt.sx - cPt.sx);
      const vScale = Math.max(0.75, cPt.scale * 0.95);

      ctx.save();
      ctx.translate(cPt.sx, cPt.sy);
      ctx.rotate(angle);
      ctx.scale(vScale, vScale);

      // Headlight beam cone ahead of the van
      const beamGrad = ctx.createLinearGradient(14, 0, 56, 0);
      beamGrad.addColorStop(0, 'rgba(247, 212, 50, 0.52)');
      beamGrad.addColorStop(1, 'rgba(247, 212, 50, 0)');
      ctx.fillStyle = beamGrad;
      ctx.beginPath();
      ctx.moveTo(14, -4);
      ctx.lineTo(54, -14);
      ctx.lineTo(54, 14);
      ctx.lineTo(14, 4);
      ctx.closePath();
      ctx.fill();

      // Shadow underneath van
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      ctx.beginPath();
      ctx.ellipse(0, 8, 17, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      // Coachwork body in user's selected Coder Vehicle palette
      ctx.fillStyle = selectedVehicle.bodyColor;
      ctx.strokeStyle = '#172B1F';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(-16, -9, 32, 16, 4);
      ctx.fill();
      ctx.stroke();

      // Roof cabin + stripe
      ctx.fillStyle = selectedVehicle.roofColor;
      ctx.beginPath();
      ctx.roundRect(-11, -13, 21, 7, 3);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = selectedVehicle.stripeColor;
      ctx.fillRect(-15, -2, 30, 3);

      // Wheels
      ctx.fillStyle = '#172B1F';
      ctx.beginPath();
      ctx.arc(-9, 8, 4, 0, Math.PI * 2);
      ctx.arc(9, 8, 4, 0, Math.PI * 2);
      ctx.fill();

      // Warm headlights
      ctx.fillStyle = '#F7D432';
      ctx.beginPath();
      ctx.arc(15, -4, 2.2, 0, Math.PI * 2);
      ctx.arc(15, 3, 2.2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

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
  }, [activeIdx, cruising, rotOffset.pitch, rotOffset.yaw, selectedVehicle.bodyColor, selectedVehicle.roofColor, selectedVehicle.stripeColor, stops]);

  return (
    <div
      className="relative h-[390px] w-full cursor-grab overflow-hidden rounded-2xl border-2 border-[#B8DAB0]/30 bg-[#0E1912] shadow-2xl active:cursor-grabbing sm:h-[460px]"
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

      {/* Top HUD Map Legend + Auto-Cruise Toggle */}
      <div className="absolute left-4 right-4 top-4 flex flex-wrap items-center justify-between gap-2 font-mono text-[10px]">
        <div className="pointer-events-none flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#F7D432]/50 bg-[#111D15]/90 px-3 py-1 font-bold text-[#F7D432] backdrop-blur-sm">
            <Compass className="h-3.5 w-3.5" /> DRAG 3D CODER ROUTE
          </span>
          <span className="rounded-full border border-[#B8DAB0]/25 bg-[#111D15]/85 px-2.5 py-1 text-[#F4F2E6]">
            {visitedIds.length} / {stops.length} Stops Unlocked
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {onVehicleChange &&
            CODER_VEHICLES.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onVehicleChange(v.id);
                }}
                className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 font-bold transition ${
                  vehicleId === v.id
                    ? 'border-[#172B1F] bg-[#A9D996] text-[#172B1F]'
                    : 'border-[#F4F2E6]/20 bg-[#111D15]/85 text-[#F4F2E6] hover:border-[#F7D432]'
                }`}
              >
                <Navigation className="h-3 w-3" />
                <span className="hidden sm:inline">{v.name}</span>
                <span className="sm:hidden">{v.badge.split(' ')[0]}</span>
              </button>
            ))}

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setCruising((c) => !c);
            }}
            className="inline-flex items-center gap-1 rounded-full border border-[#F7D432]/50 bg-[#F7D432] px-3 py-1 font-black text-[#172B1F] shadow"
          >
            {cruising ? <Pause className="h-3 w-3" /> : <Play className="h-3 w-3" />}
            {cruising ? 'PARK AT STOP' : 'CRUISE HIGHWAY'}
          </button>
        </div>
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
                  ? 'border-[#172B1F] bg-[#F7D432] text-[#172B1F]'
                  : unlocked
                    ? 'border-[#B8DAB0]/50 bg-[#225E3B] text-[#F4F2E6]'
                    : 'border-[#F4F2E6]/25 bg-[#111D15]/95 text-[#F4F2E6] group-hover:border-[#F7D432]'
              }`}
            >
              <MapPin className="h-3 w-3 shrink-0" />
              <span>{stop.shield}</span>
              <span className="hidden sm:inline font-sans font-bold">{stop.title}</span>
            </div>
            <span
              className={`mt-1 h-2.5 w-2.5 rounded-full border-2 border-[#172B1F] ${
                active ? 'bg-[#F7D432] ring-4 ring-[#A9D996]/45' : 'bg-[#F4F2E6]'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
