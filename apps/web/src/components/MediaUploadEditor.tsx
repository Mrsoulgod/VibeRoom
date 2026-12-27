import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  Crop,
  Film,
  Image as ImageIcon,
  Scissors,
  Sliders,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';

export type MediaAspect = 'auto' | '9/16' | '4/5' | '1/1' | '16/9';

export interface MediaAdjustments {
  aspect: MediaAspect;
  zoom: number;
  panX: number;
  panY: number;
  preset: 'natural' | 'warm' | 'mono' | 'crisp';
  brightness: number;
  contrast: number;
  saturation: number;
  trimStartSec: number;
  trimEndSec: number;
  muted: boolean;
  playbackRate: number;
  coverDataUrl?: string;
}

export interface AdjustedMediaAttachment {
  kind: 'image' | 'video';
  url: string;
  fileName: string;
  durationSec?: number;
  adjustments: MediaAdjustments;
}

const PRESETS: Record<
  MediaAdjustments['preset'],
  { label: string; brightness: number; contrast: number; saturation: number }
> = {
  natural: { label: 'Natural', brightness: 100, contrast: 100, saturation: 100 },
  warm: { label: 'Editorial Warm', brightness: 103, contrast: 106, saturation: 112 },
  crisp: { label: 'Crisp Studio', brightness: 102, contrast: 116, saturation: 104 },
  mono: { label: 'Mono Ink', brightness: 102, contrast: 118, saturation: 0 },
};

export function buildMediaFilterCss(adj: MediaAdjustments): string {
  const sepia = adj.preset === 'warm' ? 'sepia(12%)' : '';
  return `brightness(${adj.brightness}%) contrast(${adj.contrast}%) saturate(${adj.saturation}%) ${sepia}`.trim();
}

export function aspectClass(aspect: MediaAspect): string {
  if (aspect === '9/16') return 'aspect-[9/16] max-h-[480px] mx-auto max-w-[300px]';
  if (aspect === '16/9') return 'aspect-video';
  if (aspect === '4/5') return 'aspect-[4/5] max-h-[430px]';
  if (aspect === '1/1') return 'aspect-square max-h-[420px]';
  return 'max-h-[420px]';
}

interface MediaUploadEditorProps {
  onAttach: (media: AdjustedMediaAttachment) => void;
  onCancel: () => void;
}

export function MediaUploadEditor({ onAttach, onCancel }: MediaUploadEditorProps) {
  const [kind, setKind] = useState<'image' | 'video' | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  const [durationSec, setDurationSec] = useState(0);
  const [tab, setTab] = useState<'frame' | 'trim' | 'adjust'>('frame');
  const [coverTimestamp, setCoverTimestamp] = useState(0);

  const [adj, setAdj] = useState<MediaAdjustments>({
    aspect: '16/9',
    zoom: 1,
    panX: 50,
    panY: 50,
    preset: 'natural',
    brightness: 100,
    contrast: 100,
    saturation: 100,
    trimStartSec: 0,
    trimEndSec: 30,
    muted: true,
    playbackRate: 1,
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const v = videoRef.current;
    if (!v || kind !== 'video') return;
    v.playbackRate = adj.playbackRate;
  }, [adj.playbackRate, kind]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (objectUrl) URL.revokeObjectURL(objectUrl);

    const url = URL.createObjectURL(file);
    setObjectUrl(url);
    setFileName(file.name);
    const isVid = file.type.startsWith('video/');
    setKind(isVid ? 'video' : 'image');
    setTab(isVid ? 'trim' : 'frame');
  };

  const captureCoverFrame = () => {
    const v = videoRef.current;
    if (!v || !v.videoWidth || !v.videoHeight) return;
    const canvas = document.createElement('canvas');
    canvas.width = Math.min(960, v.videoWidth);
    canvas.height = Math.round((canvas.width / v.videoWidth) * v.videoHeight);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.filter = buildMediaFilterCss(adj);
    ctx.drawImage(v, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
    setAdj((prev) => ({ ...prev, coverDataUrl: dataUrl }));
  };

  const applyPreset = (presetKey: MediaAdjustments['preset']) => {
    const p = PRESETS[presetKey];
    setAdj((prev) => ({
      ...prev,
      preset: presetKey,
      brightness: p.brightness,
      contrast: p.contrast,
      saturation: p.saturation,
    }));
  };

  if (!objectUrl || !kind) {
    return (
      <div className="animate-fade-up rounded-2xl border border-dashed border-white/[0.14] bg-[#171614] p-6 text-center">
        <div className="mx-auto flex max-w-sm flex-col items-center gap-2.5">
          <div className="flex items-center gap-2 text-[#d97757]">
            <ImageIcon className="h-5 w-5" />
            <Film className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium text-[#f3f1ec]">
            Attach a build screenshot or demo video
          </p>
          <p className="text-xs text-[#9d9a90]">
            Adjust aspect ratio, frame pan &amp; zoom, trim video clips, pick a cover frame, and tune tone before publishing.
          </p>
          <div className="mt-2 flex gap-2">
            <label className="vibe-accent-grad cursor-pointer rounded-xl px-4 py-2 text-xs font-semibold text-[#141413] transition hover:opacity-95">
              Choose Image or Video
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,video/mp4,video/webm,video/quicktime"
                onChange={handleFileChange}
                className="hidden"
              />
            </label>
            <button
              type="button"
              onClick={onCancel}
              className="rounded-xl border border-white/[0.1] px-3 py-2 text-xs text-[#9d9a90] hover:text-[#f3f1ec]"
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-up rounded-2xl border border-white/[0.1] bg-[#171614] p-4 space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs font-semibold text-[#f3f1ec]">
          {kind === 'video' ? (
            <Film className="h-4 w-4 text-[#d97757]" />
          ) : (
            <ImageIcon className="h-4 w-4 text-[#d97757]" />
          )}
          <span>Media Adjustment Studio</span>
          <span className="max-w-[160px] truncate text-[11px] font-normal text-[#8c897f]">
            ({fileName})
          </span>
        </div>
        <button
          type="button"
          onClick={onCancel}
          aria-label="Discard media"
          className="rounded-lg p-1 text-[#9d9a90] hover:bg-[#23221f] hover:text-[#f3f1ec]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Live Preview Stage */}
      <div className="flex justify-center overflow-hidden rounded-xl border border-white/[0.08] bg-[#0e0e0d] p-2">
        <div className={`relative w-full overflow-hidden rounded-lg bg-black ${aspectClass(adj.aspect)}`}>
          {kind === 'image' ? (
            <img
              src={objectUrl}
              alt="Adjusted preview"
              style={{
                filter: buildMediaFilterCss(adj),
                objectPosition: `${adj.panX}% ${adj.panY}%`,
                transform: `scale(${adj.zoom})`,
              }}
              className="h-full w-full object-cover transition-transform duration-150"
            />
          ) : (
            <video
              ref={videoRef}
              src={objectUrl}
              controls
              loop
              muted={adj.muted}
              playsInline
              onLoadedMetadata={(e) => {
                const dur = e.currentTarget.duration || 15;
                setDurationSec(dur);
                setAdj((prev) => ({
                  ...prev,
                  trimStartSec: 0,
                  trimEndSec: Number(dur.toFixed(1)),
                }));
              }}
              onTimeUpdate={(e) => {
                const v = e.currentTarget;
                if (v.currentTime >= adj.trimEndSec) {
                  v.currentTime = adj.trimStartSec;
                }
              }}
              style={{
                filter: buildMediaFilterCss(adj),
                objectPosition: `${adj.panX}% ${adj.panY}%`,
                transform: `scale(${adj.zoom})`,
              }}
              className="h-full w-full object-cover"
            />
          )}
        </div>
      </div>

      {/* Editor Tabs */}
      <div className="flex gap-1.5 rounded-xl border border-white/[0.07] bg-[#201f1c] p-1 text-xs">
        <button
          type="button"
          onClick={() => setTab('frame')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 font-medium transition ${
            tab === 'frame' ? 'bg-[#2c2a26] text-[#f3f1ec]' : 'text-[#9d9a90] hover:text-[#f3f1ec]'
          }`}
        >
          <Crop className="h-3.5 w-3.5 text-[#d97757]" />
          Frame &amp; Crop
        </button>

        {kind === 'video' && (
          <button
            type="button"
            onClick={() => setTab('trim')}
            className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 font-medium transition ${
              tab === 'trim' ? 'bg-[#2c2a26] text-[#f3f1ec]' : 'text-[#9d9a90] hover:text-[#f3f1ec]'
            }`}
          >
            <Scissors className="h-3.5 w-3.5 text-[#d97757]" />
            Trim &amp; Cover Frame
          </button>
        )}

        <button
          type="button"
          onClick={() => setTab('adjust')}
          className={`flex flex-1 items-center justify-center gap-1.5 rounded-lg py-1.5 font-medium transition ${
            tab === 'adjust' ? 'bg-[#2c2a26] text-[#f3f1ec]' : 'text-[#9d9a90] hover:text-[#f3f1ec]'
          }`}
        >
          <Sliders className="h-3.5 w-3.5 text-[#d97757]" />
          Tone &amp; Filters
        </button>
      </div>

      {/* Controls Panel */}
      {tab === 'frame' && (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="mr-1 text-[#9d9a90]">Aspect:</span>
            {(['auto', '9/16', '4/5', '1/1', '16/9'] as const).map((ratio) => (
              <button
                key={ratio}
                type="button"
                onClick={() => setAdj((prev) => ({ ...prev, aspect: ratio }))}
                className={`rounded-lg border px-2.5 py-1 font-medium transition ${
                  adj.aspect === ratio
                    ? 'border-yellow-400 bg-yellow-400/15 text-yellow-200'
                    : 'border-white/[0.08] bg-[#201f1c] text-[#9d9a90]'
                }`}
              >
                {ratio === 'auto' ? 'Original' : ratio === '9/16' ? '9:16 Reel' : ratio}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-[#9d9a90]">
              <span>Zoom ({adj.zoom.toFixed(2)}x)</span>
              <input
                type="range"
                min={1}
                max={1.8}
                step={0.05}
                value={adj.zoom}
                onChange={(e) => setAdj((prev) => ({ ...prev, zoom: Number(e.target.value) }))}
                className="w-full accent-[#d97757]"
              />
            </label>
            <label className="space-y-1 text-[#9d9a90]">
              <span>Pan X ({adj.panX}%)</span>
              <input
                type="range"
                min={0}
                max={100}
                value={adj.panX}
                onChange={(e) => setAdj((prev) => ({ ...prev, panX: Number(e.target.value) }))}
                className="w-full accent-[#d97757]"
              />
            </label>
            <label className="space-y-1 text-[#9d9a90]">
              <span>Pan Y ({adj.panY}%)</span>
              <input
                type="range"
                min={0}
                max={100}
                value={adj.panY}
                onChange={(e) => setAdj((prev) => ({ ...prev, panY: Number(e.target.value) }))}
                className="w-full accent-[#d97757]"
              />
            </label>
          </div>
        </div>
      )}

      {tab === 'trim' && kind === 'video' && (
        <div className="space-y-3 text-xs">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 text-[#9d9a90]">
              <span>Trim Start ({adj.trimStartSec.toFixed(1)}s)</span>
              <input
                type="range"
                min={0}
                max={Math.max(0.5, adj.trimEndSec - 0.5)}
                step={0.1}
                value={adj.trimStartSec}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setAdj((prev) => ({ ...prev, trimStartSec: val }));
                  if (videoRef.current) videoRef.current.currentTime = val;
                }}
                className="w-full accent-[#d97757]"
              />
            </label>
            <label className="space-y-1 text-[#9d9a90]">
              <span>Trim End ({adj.trimEndSec.toFixed(1)}s)</span>
              <input
                type="range"
                min={Math.min(durationSec || 10, adj.trimStartSec + 0.5)}
                max={Math.max(1, durationSec)}
                step={0.1}
                value={adj.trimEndSec}
                onChange={(e) => setAdj((prev) => ({ ...prev, trimEndSec: Number(e.target.value) }))}
                className="w-full accent-[#d97757]"
              />
            </label>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/[0.07] bg-[#201f1c] p-2.5">
            <div className="flex flex-1 items-center gap-2 min-w-[180px]">
              <span className="text-[#9d9a90]">Cover Frame:</span>
              <input
                type="range"
                min={adj.trimStartSec}
                max={Math.max(adj.trimStartSec + 0.2, adj.trimEndSec)}
                step={0.1}
                value={coverTimestamp}
                onChange={(e) => {
                  const ts = Number(e.target.value);
                  setCoverTimestamp(ts);
                  if (videoRef.current) videoRef.current.currentTime = ts;
                }}
                className="flex-1 accent-[#d97757]"
              />
            </div>

            <button
              type="button"
              onClick={captureCoverFrame}
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#171614] px-2.5 py-1 text-[11px] font-medium text-[#f3f1ec] hover:border-[#d97757]/50"
            >
              <Camera className="h-3 w-3 text-[#d97757]" />
              Set Frame as Cover
            </button>

            <button
              type="button"
              onClick={() => setAdj((prev) => ({ ...prev, muted: !prev.muted }))}
              className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#171614] px-2.5 py-1 text-[11px] text-[#d6d3ca]"
            >
              {adj.muted ? <VolumeX className="h-3 w-3" /> : <Volume2 className="h-3 w-3 text-lime-400" />}
              {adj.muted ? 'Muted' : 'Sound On'}
            </button>

            <select
              value={adj.playbackRate}
              onChange={(e) => setAdj((prev) => ({ ...prev, playbackRate: Number(e.target.value) }))}
              aria-label="Video playback speed"
              className="rounded-lg border border-white/[0.1] bg-[#171614] px-2 py-1 text-[11px] text-[#f3f1ec]"
            >
              <option value={1}>1.0x</option>
              <option value={1.25}>1.25x</option>
              <option value={1.5}>1.5x</option>
            </select>
          </div>

          {adj.coverDataUrl && (
            <div className="flex items-center gap-2 text-[11px] text-lime-300">
              <img
                src={adj.coverDataUrl}
                alt="Selected cover thumbnail"
                className="h-10 w-16 rounded border border-white/[0.15] object-cover"
              />
              <span>Custom cover frame captured at {coverTimestamp.toFixed(1)}s</span>
            </div>
          )}
        </div>
      )}

      {tab === 'adjust' && (
        <div className="space-y-3 text-xs">
          <div className="flex flex-wrap gap-1.5">
            {(Object.keys(PRESETS) as Array<MediaAdjustments['preset']>).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => applyPreset(key)}
                className={`rounded-lg border px-2.5 py-1 font-medium transition ${
                  adj.preset === key
                    ? 'border-[#d97757] bg-[#d97757]/15 text-[#f3f1ec]'
                    : 'border-white/[0.08] bg-[#201f1c] text-[#9d9a90]'
                }`}
              >
                {PRESETS[key].label}
              </button>
            ))}
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <label className="space-y-1 text-[#9d9a90]">
              <span>Brightness ({adj.brightness}%)</span>
              <input
                type="range"
                min={65}
                max={140}
                value={adj.brightness}
                onChange={(e) => setAdj((prev) => ({ ...prev, brightness: Number(e.target.value) }))}
                className="w-full accent-[#d97757]"
              />
            </label>
            <label className="space-y-1 text-[#9d9a90]">
              <span>Contrast ({adj.contrast}%)</span>
              <input
                type="range"
                min={70}
                max={150}
                value={adj.contrast}
                onChange={(e) => setAdj((prev) => ({ ...prev, contrast: Number(e.target.value) }))}
                className="w-full accent-[#d97757]"
              />
            </label>
            <label className="space-y-1 text-[#9d9a90]">
              <span>Saturation ({adj.saturation}%)</span>
              <input
                type="range"
                min={0}
                max={160}
                value={adj.saturation}
                onChange={(e) => setAdj((prev) => ({ ...prev, saturation: Number(e.target.value) }))}
                className="w-full accent-[#d97757]"
              />
            </label>
          </div>
        </div>
      )}

      <div className="flex justify-end gap-2 border-t border-white/[0.07] pt-3">
        <button
          type="button"
          onClick={() =>
            onAttach({
              kind,
              url: objectUrl,
              fileName,
              durationSec: kind === 'video' ? durationSec : undefined,
              adjustments: adj,
            })
          }
          className="vibe-accent-grad inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold text-[#141413]"
        >
          <Check className="h-3.5 w-3.5" />
          Apply Adjustments &amp; Attach
        </button>
      </div>
    </div>
  );
}
