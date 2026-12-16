"use client";

import { useMemo, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  Search, MapPin, Clock, Leaf, Minus, Plus, LoaderCircle, Ticket, CircleCheck, ShoppingBag, Package, Store,
} from "lucide-react";
import { useStore } from "@/lib/store";
import { discount, venueById, type Box, type Order, type PayMethod } from "@/lib/data";
import type { TKey } from "@/lib/i18n";
import { fmt } from "@/lib/i18n";
import { FoodImage, Sheet } from "./ui";

type Filter = "all" | "bakery" | "coffee" | "meals" | "halal";
const FILTERS: { key: Filter; label: TKey }[] = [
  { key: "all", label: "fAll" },
  { key: "bakery", label: "fBakery" },
  { key: "coffee", label: "fCoffee" },
  { key: "meals", label: "fMeals" },
  { key: "halal", label: "fHalal" },
];

export const PAY_METHODS: { key: PayMethod; name: string; color: string }[] = [
  { key: "mbank", name: "MBANK", color: "#00A651" },
  { key: "odengi", name: "О!Деньги", color: "#E4007C" },
  { key: "elcart", name: "Элкарт", color: "#1D4ED8" },
];

export function BuyerView({ tab }: { tab: "feed" | "orders" }) {
  const [booking, setBooking] = useState<Box | null>(null);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const { state } = useStore();
  const ticket = state.orders.find((o) => o.id === ticketId) ?? null;

  return (
    <>
      {tab === "feed" ? <Feed onBook={setBooking} /> : <MyOrders onOpen={setTicketId} />}
      <BookingSheet
        box={booking}
        onClose={() => setBooking(null)}
        onPaid={(o) => {
          setBooking(null);
          setTicketId(o.id);
        }}
      />
      <TicketSheet order={ticket} onClose={() => setTicketId(null)} />
    </>
  );
}

function Feed({ onBook }: { onBook: (b: Box) => void }) {
  const { state, t } = useStore();
  const [filter, setFilter] = useState<Filter>("all");
  const [q, setQ] = useState("");

  const totalKg = useMemo(
    () => 412 + state.orders.reduce((s, o) => s + o.weightKg, 0),
    [state.orders],
  );

  const boxes = state.boxes
    .filter((b) => (filter === "all" ? true : filter === "halal" ? b.halal : b.category === filter))
    .filter((b) => {
      if (!q.trim()) return true;
      const v = venueById(b.venueId);
      const hay = [b.title.ru, b.title.kg, b.area.ru, b.area.kg, v.name.ru, v.name.kg, b.desc.ru, b.desc.kg].join(" ").toLowerCase();
      return hay.includes(q.trim().toLowerCase());
    })
    .sort((a, b) => Number(b.qty > 0) - Number(a.qty > 0) || b.createdAt - a.createdAt);

  return (
    <div className="px-4 pb-6">
      <div className="mt-3 flex items-center gap-3 rounded-2xl bg-gradient-to-br from-emerald-800 to-emerald-950 p-4 text-white shadow-md">
        <div className="rounded-xl bg-white/15 p-2.5">
          <Leaf size={22} />
        </div>
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-emerald-200">{t("impactTitle")}</div>
          <div className="text-sm leading-snug">{t("impactText", { kg: fmt(totalKg) })}</div>
        </div>
      </div>

      <div className="relative mt-4">
        <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={t("searchPh")}
          className="w-full rounded-2xl border border-stone-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15"
        />
      </div>

      <div className="no-scrollbar -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-1">
        {FILTERS.map((f) => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium transition ${
              filter === f.key
                ? "bg-emerald-900 text-white shadow"
                : "border border-stone-200 bg-white text-stone-700 hover:border-emerald-800"
            }`}
          >
            {t(f.label)}
          </button>
        ))}
      </div>

      <div className="mt-4 flex flex-col gap-4">
        {boxes.length === 0 && <p className="py-10 text-center text-sm text-stone-500">{t("emptyFeed")}</p>}
        {boxes.map((b) => (
          <BoxCard key={b.id} box={b} onBook={() => onBook(b)} />
        ))}
      </div>
    </div>
  );
}

function BoxCard({ box, onBook }: { box: Box; onBook: () => void }) {
  const { t, lang } = useStore();
  const v = venueById(box.venueId);
  const sold = box.qty <= 0;
  return (
    <article className={`overflow-hidden rounded-3xl bg-[#FFF8EC] shadow-sm ring-1 ring-amber-900/5 transition ${sold ? "opacity-60" : "hover:shadow-md"}`}>
      <div className="relative">
        <FoodImage preset={box.image} className="h-44 w-full" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
        <div className="absolute left-3 top-3 flex gap-1.5">
          <span className="rounded-full bg-orange-500 px-2.5 py-1 text-xs font-bold text-white shadow">−{discount(box)}%</span>
          {box.halal && (
            <span className="rounded-full bg-emerald-700 px-2.5 py-1 text-xs font-bold text-white shadow">☪ {t("halal")}</span>
          )}
        </div>
        <span
          className={`absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-semibold shadow ${
            sold ? "bg-stone-800 text-white" : box.qty <= 2 ? "bg-white text-orange-600" : "bg-white text-emerald-900"
          }`}
        >
          {sold ? t("soldOut") : t("left", { n: box.qty })}
        </span>
        <div className="absolute bottom-3 left-3 flex items-center gap-1.5 text-sm font-semibold text-white">
          <Store size={15} /> {v.name[lang]}
        </div>
      </div>
      <div className="p-4">
        <h3 className="text-[17px] font-bold leading-tight text-emerald-950">{box.title[lang]}</h3>
        <p className="mt-1 text-[13px] leading-snug text-stone-600">{box.desc[lang]}</p>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[13px] text-stone-600">
          <span className="flex items-center gap-1"><MapPin size={14} className="text-emerald-800" />{box.area[lang]}</span>
          <span className="flex items-center gap-1"><Clock size={14} className="text-emerald-800" />{t("today")} {box.from} – {box.to}</span>
        </div>
        <div className="mt-4 flex items-center justify-between">
          <div>
            <div className="text-xs text-stone-400 line-through">{fmt(box.oldPrice)} {t("som")}</div>
            <div className="text-2xl font-extrabold text-emerald-900">
              {fmt(box.price)} <span className="text-base font-bold">{t("som")}</span>
            </div>
          </div>
          <button
            disabled={sold}
            onClick={onBook}
            className="rounded-2xl bg-emerald-900 px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-emerald-800 active:scale-95 disabled:bg-stone-300 disabled:shadow-none"
          >
            {sold ? t("soldOut") : t("reserve")}
          </button>
        </div>
      </div>
    </article>
  );
}

function BookingSheet({ box, onClose, onPaid }: { box: Box | null; onClose: () => void; onPaid: (o: Order) => void }) {
  const { t, lang, placeOrder, toast, state } = useStore();
  const [qty, setQty] = useState(1);
  const [method, setMethod] = useState<PayMethod>("mbank");
  const [paying, setPaying] = useState(false);
  const [lastBoxId, setLastBoxId] = useState<string | null>(null);

  // reset local state whenever a new box is opened
  if (box && box.id !== lastBoxId) {
    setLastBoxId(box.id);
    setQty(1);
    setPaying(false);
  }

  if (!box) return <Sheet open={false} onClose={onClose}>{null}</Sheet>;
  const live = state.boxes.find((b) => b.id === box.id) ?? box;
  const maxQty = Math.min(2, live.qty);
  const total = live.price * qty;
  const pm = PAY_METHODS.find((m) => m.key === method)!;

  const pay = () => {
    setPaying(true);
    setTimeout(() => {
      const o = placeOrder(live.id, Math.min(qty, live.qty), method);
      setPaying(false);
      setLastBoxId(null);
      if (o) {
        toast("tPaid", { code: o.code });
        onPaid(o);
      } else onClose();
    }, 1300);
  };

  return (
    <Sheet open onClose={onClose}>
      <h2 className="text-lg font-bold text-emerald-950">{t("bookingTitle")}</h2>
      <div className="mt-3 flex gap-3 rounded-2xl bg-[#FFF8EC] p-3">
        <FoodImage preset={live.image} className="h-16 w-16 shrink-0 rounded-xl" />
        <div className="min-w-0">
          <div className="font-semibold leading-tight text-emerald-950">{live.title[lang]}</div>
          <div className="mt-0.5 text-xs text-stone-500">{venueById(live.venueId).name[lang]} · {live.area[lang]}</div>
          <div className="mt-1 flex items-center gap-1 text-xs text-stone-600">
            <Clock size={12} /> {t("pickupTime")}: {t("today")} {live.from} – {live.to}
          </div>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <span className="text-sm font-semibold text-stone-700">{t("quantity")}</span>
        <div className="flex items-center gap-3 rounded-2xl bg-stone-100 p-1">
          <button onClick={() => setQty(1)} disabled={qty <= 1} className="rounded-xl bg-white p-2 shadow-sm disabled:opacity-40"><Minus size={16} /></button>
          <span className="w-6 text-center text-lg font-bold">{qty}</span>
          <button onClick={() => setQty(2)} disabled={qty >= maxQty} className="rounded-xl bg-white p-2 shadow-sm disabled:opacity-40"><Plus size={16} /></button>
        </div>
      </div>

      <div className="mt-4 text-sm font-semibold text-stone-700">{t("payMethod")}</div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {PAY_METHODS.map((m) => (
          <button
            key={m.key}
            onClick={() => setMethod(m.key)}
            className={`rounded-2xl border-2 px-2 py-3 text-sm font-extrabold transition ${
              method === m.key ? "border-emerald-800 bg-emerald-50 shadow-sm" : "border-stone-200 bg-white"
            }`}
            style={{ color: m.color }}
          >
            {m.name}
          </button>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-4 rounded-2xl border border-dashed border-stone-300 p-3">
        <div className="rounded-xl bg-white p-1.5 ring-1 ring-stone-200">
          <QRCodeSVG value={`https://pay.tamaksave.kg/${method}?amount=${total}&box=${live.id}`} size={84} fgColor={pm.color} />
        </div>
        <p className="text-xs leading-snug text-stone-500">{t("scanHint")}</p>
      </div>

      <div className="mt-4 flex items-end justify-between">
        <div>
          <div className="text-sm text-stone-500">{t("total")}</div>
          <div className="text-2xl font-extrabold text-emerald-950">{fmt(total)} {t("som")}</div>
        </div>
        <div className="rounded-full bg-orange-100 px-3 py-1 text-xs font-bold text-orange-600">
          {t("youSave", { n: fmt((live.oldPrice - live.price) * qty) })}
        </div>
      </div>

      <button
        onClick={pay}
        disabled={paying || live.qty <= 0}
        className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl py-4 text-base font-bold text-white shadow-lg transition active:scale-[0.98] disabled:opacity-80"
        style={{ background: pm.color }}
      >
        {paying ? (<><LoaderCircle size={20} className="animate-spin" /> {t("paying")}</>) : t("pay", { n: fmt(total) })}
      </button>
    </Sheet>
  );
}

export function StatusBadge({ status }: { status: Order["status"] }) {
  const { t } = useStore();
  return status === "pending" ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-700">
      <Clock size={12} /> {t("statusPending")}
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-800">
      <CircleCheck size={12} /> {t("statusPicked")}
    </span>
  );
}

function TicketSheet({ order, onClose }: { order: Order | null; onClose: () => void }) {
  const { t, lang } = useStore();
  if (!order) return null;
  const v = venueById(order.venueId);
  const picked = order.status === "picked";
  return (
    <Sheet open onClose={onClose}>
      <div className="flex items-center gap-2 text-emerald-900">
        <Ticket size={20} />
        <h2 className="text-lg font-bold">{t("ticketTitle")}</h2>
      </div>
      <div className="relative mt-4 overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-900 to-emerald-950 p-5 text-center text-white">
        <div className="text-xs uppercase tracking-widest text-emerald-300">{t("orderCode")}</div>
        <div className="mt-1 font-mono text-5xl font-black tracking-widest">#{order.code}</div>
        <div className={`mx-auto mt-4 w-fit rounded-2xl bg-white p-3 transition ${picked ? "opacity-30 grayscale" : ""}`}>
          <QRCodeSVG value={JSON.stringify({ app: "TamakSave", order: order.code, id: order.id })} size={168} fgColor="#064E3B" />
        </div>
        {picked && (
          <div className="absolute inset-x-0 top-1/2 mx-auto w-fit -rotate-12 rounded-xl border-4 border-emerald-300 bg-emerald-950/80 px-5 py-2 text-2xl font-black uppercase text-emerald-200">
            {t("statusPicked")}
          </div>
        )}
        <p className="mt-3 text-xs text-emerald-200">{t("ticketHint")}</p>
      </div>
      <div className="mt-4 flex justify-center"><StatusBadge status={order.status} /></div>
      <dl className="mt-4 space-y-2 rounded-2xl bg-[#FFF8EC] p-4 text-sm">
        <Row k={<ShoppingBag size={15} />} v={`${order.qty} × ${order.title[lang]}`} />
        <Row k={<Store size={15} />} v={`${v.name[lang]} · ${order.area[lang]}`} />
        <Row k={<Clock size={15} />} v={`${t("today")} ${order.from} – ${order.to}`} />
        <Row k={<Package size={15} />} v={`${fmt(order.total)} ${t("som")} · ${t("paidVia", { m: PAY_METHODS.find((m) => m.key === order.method)?.name ?? "" })}`} />
      </dl>
      <button onClick={onClose} className="mt-4 w-full rounded-2xl bg-stone-100 py-3.5 font-semibold text-stone-700 hover:bg-stone-200">
        {t("close")}
      </button>
    </Sheet>
  );
}

function Row({ k, v }: { k: React.ReactNode; v: string }) {
  return (
    <div className="flex items-start gap-2.5 text-stone-700">
      <span className="mt-0.5 text-emerald-800">{k}</span>
      <span>{v}</span>
    </div>
  );
}

function MyOrders({ onOpen }: { onOpen: (id: string) => void }) {
  const { state, t, lang } = useStore();
  const active = state.orders.filter((o) => o.status === "pending");
  const done = state.orders.filter((o) => o.status === "picked");

  if (state.orders.length === 0)
    return (
      <div className="flex flex-col items-center px-8 py-20 text-center text-stone-500">
        <div className="rounded-full bg-emerald-50 p-5 text-emerald-800"><ShoppingBag size={36} /></div>
        <p className="mt-4 text-sm">{t("noOrders")}</p>
      </div>
    );

  const list = (orders: Order[]) =>
    orders.map((o) => (
      <button
        key={o.id}
        onClick={() => onOpen(o.id)}
        className="flex w-full items-center gap-3 rounded-2xl bg-[#FFF8EC] p-3 text-left shadow-sm ring-1 ring-amber-900/5 transition hover:shadow-md"
      >
        <FoodImage preset={o.image} className="h-16 w-16 shrink-0 rounded-xl" />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-base font-black text-emerald-900">#{o.code}</span>
            <StatusBadge status={o.status} />
          </div>
          <div className="truncate text-sm font-semibold text-stone-800">{o.qty} × {o.title[lang]}</div>
          <div className="truncate text-xs text-stone-500">
            {venueById(o.venueId).short} · {t("today")} {o.from}–{o.to} · {fmt(o.total)} {t("som")}
          </div>
        </div>
      </button>
    ));

  return (
    <div className="space-y-5 px-4 py-4">
      {active.length > 0 && (
        <section>
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-stone-500">{t("ordersActive")} · {active.length}</h3>
          <div className="space-y-2.5">{list(active)}</div>
        </section>
      )}
      {done.length > 0 && (
        <section>
          <h3 className="mb-2 text-sm font-bold uppercase tracking-wide text-stone-500">{t("ordersDone")} · {done.length}</h3>
          <div className="space-y-2.5 opacity-80">{list(done)}</div>
        </section>
      )}
    </div>
  );
}
