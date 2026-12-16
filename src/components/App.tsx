"use client";

import { useState } from "react";
import { Leaf, MapPin, ShoppingBag, Store, LayoutGrid, Receipt, RotateCcw, LoaderCircle, RefreshCw } from "lucide-react";
import { StoreProvider, useStore } from "@/lib/store";
import { BuyerView } from "./BuyerView";
import { VenueView } from "./VenueView";
import { Toasts } from "./ui";

export default function App() {
  return (
    <StoreProvider>
      <Shell />
    </StoreProvider>
  );
}

function Shell() {
  const { ready, role, setRole, lang, setLang, t, state, reset } = useStore();
  const [tab, setTab] = useState<"feed" | "orders">("feed");
  const activeOrders = state.orders.filter((o) => o.status === "pending").length;

  return (
    <div className="min-h-dvh w-full bg-stone-300 md:flex md:items-center md:justify-center md:bg-[radial-gradient(circle_at_30%_20%,#e7e5e4,#a8a29e)] md:py-6">
      <div className="relative mx-auto flex h-dvh w-full max-w-md flex-col overflow-hidden bg-[#FAF7F2] md:h-[min(920px,calc(100dvh-3rem))] md:rounded-[2.5rem] md:shadow-2xl md:ring-8 md:ring-stone-900">
        {/* Role switch for the jury */}
        <div className="shrink-0 bg-[#064E3B] px-3 pb-2 pt-3">
          <div className="grid grid-cols-2 gap-1 rounded-2xl bg-black/25 p-1">
            {([
              ["buyer", "roleBuyer", ShoppingBag],
              ["venue", "roleVenue", Store],
            ] as const).map(([r, label, Icon]) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-sm font-bold transition ${
                  role === r ? "bg-white text-emerald-950 shadow" : "text-emerald-100 hover:bg-white/10"
                }`}
              >
                <Icon size={16} /> {t(label)}
              </button>
            ))}
          </div>
        </div>

        {/* Header */}
        <header className="shrink-0 bg-[#064E3B] px-4 pb-4 pt-2 text-white">
          <div className="flex items-center justify-between">
            <div className="flex min-w-0 items-center gap-2">
              <div className="shrink-0 rounded-xl bg-orange-500 p-1.5"><Leaf size={20} /></div>
              <div className="min-w-0">
                <div className="text-lg font-black leading-none tracking-tight">
                  Тамак<span className="text-orange-400">Save</span> <span className="text-xs font-bold text-emerald-300">KG</span>
                </div>
                <div className="mt-0.5 flex items-center gap-1 text-[11px] text-emerald-200">
                  <MapPin size={11} className="shrink-0" /> <span className="truncate">{t("city")} · {t("appTagline")}</span>
                </div>
              </div>
            </div>
            <div className="ml-2 flex shrink-0 rounded-full bg-black/25 p-0.5 text-xs font-bold">
              {(["ru", "kg"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLang(l)}
                  className={`rounded-full px-2.5 py-1 uppercase transition ${lang === l ? "bg-white text-emerald-950" : "text-emerald-100"}`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>
        </header>

        <main className="relative flex-1 overflow-y-auto">
          {!ready ? (
            <div className="flex h-full items-center justify-center text-emerald-900"><LoaderCircle className="animate-spin" /></div>
          ) : role === "buyer" ? (
            <BuyerView tab={tab} />
          ) : (
            <VenueView />
          )}

          <footer className="px-4 pb-6 pt-2 text-center">
            <p className="flex items-center justify-center gap-1 text-[11px] text-stone-400">
              <RefreshCw size={11} /> {t("syncHint")}
            </p>
            <button
              onClick={() => { if (confirm(t("resetConfirm"))) reset(); }}
              className="mt-2 inline-flex items-center gap-1 rounded-full border border-stone-300 px-3 py-1 text-[11px] text-stone-500 hover:bg-stone-100"
            >
              <RotateCcw size={11} /> {t("reset")}
            </button>
            <p className="mt-2 text-[10px] text-stone-400">© 2026 ТамакSave KG · Demo</p>
          </footer>
        </main>

        {role === "buyer" && (
          <nav className="grid shrink-0 grid-cols-2 border-t border-stone-200 bg-white pb-[env(safe-area-inset-bottom)]">
            {([
              ["feed", "tabFeed", LayoutGrid],
              ["orders", "tabOrders", Receipt],
            ] as const).map(([k, label, Icon]) => (
              <button
                key={k}
                onClick={() => setTab(k)}
                className={`relative flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold ${tab === k ? "text-emerald-900" : "text-stone-400"}`}
              >
                <Icon size={22} />
                {t(label)}
                {k === "orders" && activeOrders > 0 && (
                  <span className="absolute right-[calc(50%-22px)] top-1.5 rounded-full bg-orange-500 px-1.5 text-[10px] font-bold text-white">{activeOrders}</span>
                )}
              </button>
            ))}
          </nav>
        )}

        <Toasts />
      </div>
    </div>
  );
}
