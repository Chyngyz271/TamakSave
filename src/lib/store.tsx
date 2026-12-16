"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { SEED, WEIGHT, makeCode, uid, type Box, type DemoState, type Order, type PayMethod } from "./data";
import { translate, type Lang, type Params, type TKey } from "./i18n";

const KEY = "tamaksave-demo-v1";
const LANG_KEY = "tamaksave-lang";
const CHANNEL = "tamaksave-sync";

export type Role = "buyer" | "venue";
export interface Toast {
  id: string;
  key: TKey;
  params?: Params;
  tone: "success" | "info";
}

interface Ctx {
  ready: boolean;
  state: DemoState;
  lang: Lang;
  setLang: (l: Lang) => void;
  role: Role;
  setRole: (r: Role) => void;
  venueId: string;
  setVenueId: (v: string) => void;
  t: (key: TKey, params?: Params) => string;
  toasts: Toast[];
  toast: (key: TKey, params?: Toast["params"], tone?: Toast["tone"]) => void;
  placeOrder: (boxId: string, qty: number, method: PayMethod) => Order | null;
  confirmPickup: (orderId: string) => void;
  publishBox: (box: Omit<Box, "id" | "createdAt">) => void;
  reset: () => void;
}

const StoreCtx = createContext<Ctx | null>(null);

function load(): DemoState {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as DemoState;
  } catch {}
  return SEED;
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [state, setState] = useState<DemoState>(SEED);
  const [lang, setLangState] = useState<Lang>("ru");
  const [role, setRoleState] = useState<Role>("buyer");
  const [venueId, setVenueIdState] = useState("boorsok");
  const [toasts, setToasts] = useState<Toast[]>([]);

  const stateRef = useRef(state);
  const roleRef = useRef(role);
  const venueRef = useRef(venueId);
  const bcRef = useRef<BroadcastChannel | null>(null);

  const toast = useCallback((key: TKey, params?: Toast["params"], tone: Toast["tone"] = "success") => {
    const id = uid();
    setToasts((ts) => [...ts.slice(-2), { id, key, params, tone }]);
    setTimeout(() => setToasts((ts) => ts.filter((x) => x.id !== id)), 3800);
  }, []);

  // Notify about remote changes made in another tab
  const applyRemote = useCallback(
    (next: DemoState) => {
      const prev = stateRef.current;
      stateRef.current = next;
      setState(next);
      const prevMap = new Map(prev.orders.map((o) => [o.id, o]));
      for (const o of next.orders) {
        const old = prevMap.get(o.id);
        if (!old && roleRef.current === "venue" && o.venueId === venueRef.current) {
          toast("tNewOrder", { code: o.code, qty: o.qty, title: o.title }, "info");
        }
        if (old && old.status === "pending" && o.status === "picked" && roleRef.current === "buyer") {
          toast("tPicked", { code: o.code });
        }
      }
    },
    [toast],
  );

  // One-time hydration from browser storage (not available during SSR)
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    const s = load();
    stateRef.current = s;
    setState(s);
    const l = localStorage.getItem(LANG_KEY);
    if (l === "ru" || l === "kg") setLangState(l);
    const r = sessionStorage.getItem("tamaksave-role");
    if (r === "buyer" || r === "venue") { setRoleState(r); roleRef.current = r; }
    const v = sessionStorage.getItem("tamaksave-venue");
    if (v) { setVenueIdState(v); venueRef.current = v; }
    setReady(true);
    /* eslint-enable react-hooks/set-state-in-effect */

    let bc: BroadcastChannel | null = null;
    if ("BroadcastChannel" in window) {
      bc = new BroadcastChannel(CHANNEL);
      bc.onmessage = (e: MessageEvent) => {
        if (e.data?.type === "state") applyRemote(e.data.state as DemoState);
        if (e.data?.type === "lang") setLangState(e.data.lang as Lang);
      };
      bcRef.current = bc;
    }
    // Fallback for browsers without BroadcastChannel
    const onStorage = (e: StorageEvent) => {
      if (e.key === KEY && e.newValue && !bc) applyRemote(JSON.parse(e.newValue));
      if (e.key === LANG_KEY && (e.newValue === "ru" || e.newValue === "kg") && !bc) setLangState(e.newValue);
    };
    window.addEventListener("storage", onStorage);
    return () => {
      bc?.close();
      window.removeEventListener("storage", onStorage);
    };
  }, [applyRemote]);

  const commit = useCallback((updater: (s: DemoState) => DemoState) => {
    const next = updater(stateRef.current);
    stateRef.current = next;
    setState(next);
    localStorage.setItem(KEY, JSON.stringify(next));
    bcRef.current?.postMessage({ type: "state", state: next });
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem(LANG_KEY, l);
    bcRef.current?.postMessage({ type: "lang", lang: l });
  };
  const setRole = (r: Role) => {
    setRoleState(r);
    roleRef.current = r;
    sessionStorage.setItem("tamaksave-role", r);
  };
  const setVenueId = (v: string) => {
    setVenueIdState(v);
    venueRef.current = v;
    sessionStorage.setItem("tamaksave-venue", v);
  };

  const placeOrder = (boxId: string, qty: number, method: PayMethod) => {
    const box = stateRef.current.boxes.find((b) => b.id === boxId);
    if (!box || box.qty < qty) return null;
    const order: Order = {
      id: uid(),
      code: makeCode(stateRef.current.orders.map((o) => o.code)),
      boxId,
      venueId: box.venueId,
      title: box.title,
      area: box.area,
      from: box.from,
      to: box.to,
      image: box.image,
      qty,
      total: box.price * qty,
      oldTotal: box.oldPrice * qty,
      weightKg: WEIGHT[box.category] * qty,
      method,
      status: "pending",
      createdAt: Date.now(),
    };
    commit((s) => ({
      boxes: s.boxes.map((b) => (b.id === boxId ? { ...b, qty: b.qty - qty } : b)),
      orders: [order, ...s.orders],
    }));
    return order;
  };

  const confirmPickup = (orderId: string) => {
    const o = stateRef.current.orders.find((x) => x.id === orderId);
    commit((s) => ({
      ...s,
      orders: s.orders.map((x) => (x.id === orderId ? { ...x, status: "picked", pickedAt: Date.now() } : x)),
    }));
    if (o) toast("tConfirmed", { code: o.code });
  };

  const publishBox = (box: Omit<Box, "id" | "createdAt">) => {
    commit((s) => ({ ...s, boxes: [{ ...box, id: uid(), createdAt: Date.now() }, ...s.boxes] }));
    toast("tPublished");
  };

  const reset = () => {
    commit(() => SEED);
    toast("tReset", undefined, "info");
  };

  const t = (key: TKey, params?: Params) => translate(lang, key, params);

  return (
    <StoreCtx.Provider
      value={{ ready, state, lang, setLang, role, setRole, venueId, setVenueId, t, toasts, toast, placeOrder, confirmPickup, publishBox, reset }}
    >
      {children}
    </StoreCtx.Provider>
  );
}

export function useStore() {
  const c = useContext(StoreCtx);
  if (!c) throw new Error("useStore outside provider");
  return c;
}
