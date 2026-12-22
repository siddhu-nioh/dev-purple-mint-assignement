"use client";
import { useEffect, useRef, useState } from "react";
import { Icon } from "@/frontend/components/Icon";
import { Overlay } from "@/frontend/components/ui";

/** The crop circle fills 280/376 of the square preview, as in the design. */
const CIRCLE = 280 / 376;

export function CropPhoto({ file, onCancel, onRetry, onSave }: { file: File; onCancel: () => void; onRetry: () => void; onSave: (dataUrl: string) => void }) {
  const area = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number; ox: number; oy: number } | null>(null);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  const [failed, setFailed] = useState(false);
  const [zoom, setZoom] = useState(1);
  /** Picture centre, as a share of the preview size. */
  const [pos, setPos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const url = URL.createObjectURL(file);
    const el = new Image();
    el.onload = () => setImg(el);
    el.onerror = () => setFailed(true);
    el.src = url;
    return () => { el.onload = el.onerror = null; URL.revokeObjectURL(url); };
  }, [file]);

  // At zoom 1 the shorter side covers the whole preview.
  const w = img ? (img.naturalWidth / Math.min(img.naturalWidth, img.naturalHeight)) * zoom : 1;
  const h = img ? (img.naturalHeight / Math.min(img.naturalWidth, img.naturalHeight)) * zoom : 1;
  const clamp = (p: { x: number; y: number }, ww = w, hh = h) => ({
    x: Math.max(-(ww - CIRCLE) / 2, Math.min((ww - CIRCLE) / 2, p.x)), y: Math.max(-(hh - CIRCLE) / 2, Math.min((hh - CIRCLE) / 2, p.y)),
  });

  const save = () => {
    if (!img) return;
    try {
      const c = document.createElement("canvas");
      c.width = c.height = 256;
      const g = c.getContext("2d")!;
      const k = 256 / CIRCLE;
      g.fillStyle = "#fff"; g.fillRect(0, 0, 256, 256);
      g.imageSmoothingQuality = "high";
      g.drawImage(img, 128 + (pos.x - w / 2) * k, 128 + (pos.y - h / 2) * k, w * k, h * k);
      onSave(c.toDataURL("image/jpeg", 0.88));
    } catch { setFailed(true); }
  };
  const move = (dx: number, dy: number) => setPos((p) => clamp({ x: p.x + dx, y: p.y + dy }));

  return (
    <Overlay label={failed ? "Upload failed" : "Crop your photo"} onClose={onCancel} dim="bg-white/20" className={`${failed ? "sm:mb-[50px]" : ""} w-full max-w-[440px] rounded-[20px] bg-white p-8 font-inter shadow-[0_20px_50px_rgb(24_23_29/0.28)]`}>
      <h2 className="text-center text-[22px] font-bold leading-[27px] text-body">{failed ? "Upload failed" : "Crop your photo"}</h2>
      <p className="mx-auto mt-5 max-w-[350px] text-center text-[13px] leading-4 text-muted">{failed ? "Check your connection and try again." : "For best results, use a PNG or JPG image at least 300 × 300px."}</p>
      {failed ? (
        <div className="mt-5 flex aspect-square flex-col items-center justify-center rounded-xl bg-beige">
          <span className="flex size-14 items-center justify-center rounded-full bg-white text-body"><Icon name="warning" size={26} /></span>
          <p className="mt-4 text-[14px] text-body">Upload failed</p>
        </div>
      ) : (
        <>
          <div ref={area} tabIndex={0} role="application" aria-label="Drag, or use the arrow keys, to move your photo" className="relative mt-5 aspect-square cursor-grab touch-none overflow-hidden rounded-xl bg-beige active:cursor-grabbing"
            onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); drag.current = { x: e.clientX, y: e.clientY, ox: pos.x, oy: pos.y }; }}
            onPointerMove={(e) => { const d = drag.current; if (d) { const s = area.current!.clientWidth; setPos(clamp({ x: d.ox + (e.clientX - d.x) / s, y: d.oy + (e.clientY - d.y) / s })); } }}
            onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}
            onKeyDown={(e) => { const m = { ArrowLeft: [-0.02, 0], ArrowRight: [0.02, 0], ArrowUp: [0, -0.02], ArrowDown: [0, 0.02] }[e.key]; if (m) { e.preventDefault(); move(m[0], m[1]); } }}>
            {img ? (
              // eslint-disable-next-line @next/next/no-img-element -- local file preview
              <img src={img.src} alt="" draggable={false} className="pointer-events-none absolute max-w-none select-none" style={{ width: `${w * 100}%`, height: `${h * 100}%`, left: `${(0.5 + pos.x - w / 2) * 100}%`, top: `${(0.5 + pos.y - h / 2) * 100}%` }} />
            ) : <div className="skeleton absolute inset-0 bg-line" />}
            <div className="pointer-events-none absolute left-1/2 top-1/2 aspect-square -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-[0_0_0_400px_rgb(0_0_0/0.35)]" style={{ width: `${CIRCLE * 100}%` }} />
          </div>
          <div className="mt-6 flex items-center gap-4 text-body">
            <Icon name="image" size={14} />
            <input type="range" min={1} max={3} step={0.01} value={zoom} aria-label="Zoom" onChange={(e) => {
              const z = Number(e.target.value); const r = z / zoom;
              setZoom(z); setPos((p) => clamp({ x: p.x * r, y: p.y * r }, w * r, h * r));
            }} className="zoom h-[18px] min-w-0 flex-1" />
            <Icon name="image" size={18} />
          </div>
        </>
      )}
      <div className="mt-5 flex items-center">
        <button type="button" onClick={onCancel} className="h-12 flex-1 text-[14px] text-muted">Cancel</button>
        <button type="button" onClick={failed ? onRetry : save} disabled={!failed && !img} className="h-12 w-[206px] rounded-lg bg-ink text-[16px] font-medium text-white disabled:opacity-50">{failed ? "Try Again" : "Save Photo"}</button>
      </div>
    </Overlay>
  );
}
