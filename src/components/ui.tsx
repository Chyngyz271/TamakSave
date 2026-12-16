"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { CircleCheck, Bell, X } from "lucide-react";
import { presetByKey, type PresetKey } from "@/lib/data";
import { useStore } from "@/lib/store";

/** Food photo from Unsplash with a guaranteed local gradient fallback (works offline). */
export function FoodImage({ preset, className = "" }: { preset: PresetKey; className?: string }) {
  const p = presetByKey(preset);
  const [failed, setFailed] = useState(false);
  return (
    <div
      className={`relative overflow-hidden ${className}`}
      style={{ background: `linear-gradient(135deg, ${p.from}, ${p.to})` }}
    >
      <span className="absolute inset-0 flex items-center justify-center text-5xl opacity-90 select-none">{p.emoji}</span>
      {!failed && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={p.url}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
    </div>
  );
}

export function Sheet({ open, onClose, children }: { open: boolean; onClose: () => void; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-40 flex items-end justify-center">
      <div className="absolute inset-0 bg-black/45 backdrop-blur-[2px] animate-fade" onClick={onClose} />
      <div className="relative z-10 w-full max-h-[92%] overflow-y-auto rounded-t-3xl bg-white p-5 pb-7 shadow-2xl animate-sheet">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 rounded-full bg-stone-100 p-1.5 text-stone-500 hover:bg-stone-200"
          aria-label="close"
        >
          <X size={18} />
        </button>
        {children}
      </div>
    </div>
  );
}

export function Toasts() {
  const { toasts, t } = useStore();
  return (
    <div className="pointer-events-none absolute inset-x-0 top-[8.5rem] z-50 flex flex-col items-center gap-2 px-4">
      {toasts.map((x) => (
        <div
          key={x.id}
          className={`pointer-events-auto flex w-full items-start gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium text-white shadow-xl animate-toast ${
            x.tone === "success" ? "bg-emerald-900" : "bg-orange-500"
          }`}
        >
          {x.tone === "success" ? <CircleCheck size={18} className="mt-0.5 shrink-0" /> : <Bell size={18} className="mt-0.5 shrink-0" />}
          <span>{t(x.key, x.params)}</span>
        </div>
      ))}
    </div>
  );
}

/** Smoothly animated number (for the jury dashboard). */
export function CountUp({ value, decimals = 0 }: { value: number; decimals?: number }) {
  const [shown, setShown] = useState(value);
  const fromRef = useRef(value);
  useEffect(() => {
    const from = fromRef.current;
    if (from === value) return;
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / 900);
      const eased = 1 - Math.pow(1 - k, 3);
      const v = from + (value - from) * eased;
      setShown(v);
      fromRef.current = v;
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value]);
  return <>{shown.toLocaleString("ru-RU", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}</>;
}
