"use client";

import { useState } from "react";
import { Scale, Coins, Cloud, Plus, Sparkles, Check, ChevronDown, Inbox, PackageCheck, Clock } from "lucide-react";
import { useStore } from "@/lib/store";
import { CO2_PER_KG, PRESETS, VENUES, discount, venueById, type Category, type PresetKey } from "@/lib/data";
import { fmt, translate, type TKey } from "@/lib/i18n";
import { CountUp, FoodImage } from "./ui";

const CATS: { key: Category; label: TKey; preset: PresetKey }[] = [
  { key: "bakery", label: "fBakery", preset: "bakery" },
  { key: "coffee", label: "fCoffee", preset: "coffee" },
  { key: "meals", label: "fMeals", preset: "plov" },
];

export function VenueView() {
  const { state, t, lang, venueId, setVenueId, confirmPickup } = useStore();
  const venue = venueById(venueId);
  const vOrders = state.orders.filter((o) => o.venueId === venueId);
  const kg = venue.base.kg + vOrders.reduce((s, o) => s + o.weightKg, 0);
  const revenue = venue.base.revenue + vOrders.reduce((s, o) => s + o.total, 0);
  const pending = vOrders.filter((o) => o.status === "pending");
  const issued = vOrders.filter((o) => o.status === "picked");
  const myBoxes = state.boxes.filter((b) => b.venueId === venueId);

  return (
    <div className="space-y-5 px-4 py-4">
      {/* venue picker */}
      <label className="block">
        <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">{t("currentVenue")}</span>
        <div className="relative mt-1">
          <select
            value={venueId}
            onChange={(e) => setVenueId(e.target.value)}
            className="w-full appearance-none rounded-2xl border border-stone-200 bg-white px-4 py-3 pr-10 text-base font-semibold text-emerald-950 outline-none focus:border-emerald-700"
          >
            {VENUES.map((v) => (
              <option key={v.id} value={v.id}>{v.name[lang]}</option>
            ))}
          </select>
          <ChevronDown size={18} className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-stone-400" />
        </div>
      </label>

      {/* dashboard */}
      <section className="rounded-3xl bg-gradient-to-br from-emerald-900 to-emerald-950 p-4 text-white shadow-lg">
        <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">{t("dashTitle")}</div>
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Metric icon={<Scale size={16} />} label={t("mSaved")} value={<CountUp value={kg} decimals={1} />} unit={t("kg")} />
          <Metric icon={<Coins size={16} />} label={t("mRevenue")} value={<CountUp value={revenue} />} unit={t("som")} />
          <Metric icon={<Cloud size={16} />} label={t("mCo2")} value={<CountUp value={kg * CO2_PER_KG} decimals={1} />} unit={t("kg")} />
        </div>
      </section>

      {/* incoming orders */}
      <section>
        <h3 className="mb-2 flex items-center gap-2 text-base font-bold text-emerald-950">
          <Inbox size={18} /> {t("incoming")}
          {pending.length > 0 && (
            <span className="rounded-full bg-orange-500 px-2 py-0.5 text-xs font-bold text-white">{pending.length}</span>
          )}
        </h3>
        {pending.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-stone-300 p-4 text-center text-sm text-stone-500">{t("noIncoming")}</p>
        ) : (
          <div className="space-y-2.5">
            {pending.map((o) => (
              <div key={o.id} className="animate-toast rounded-2xl bg-white p-3.5 shadow-sm ring-1 ring-stone-200">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-2xl font-black text-emerald-900">#{o.code}</span>
                  <span className="text-sm font-bold text-emerald-900">{fmt(o.total)} {t("som")}</span>
                </div>
                <div className="mt-0.5 text-sm text-stone-700">{o.qty} × {o.title[lang]}</div>
                <div className="mt-0.5 flex items-center gap-1 text-xs text-stone-500"><Clock size={12} /> {o.area[lang]} · {o.from}–{o.to}</div>
                <button
                  onClick={() => confirmPickup(o.id)}
                  className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-900 py-2.5 text-sm font-bold text-white transition hover:bg-emerald-800 active:scale-[0.98]"
                >
                  <Check size={16} /> {t("confirmPickup")}
                </button>
              </div>
            ))}
          </div>
        )}
        {issued.length > 0 && (
          <div className="mt-3">
            <div className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-stone-500">{t("issuedOrders")} · {issued.length}</div>
            <div className="flex flex-wrap gap-1.5">
              {issued.map((o) => (
                <span key={o.id} className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800">
                  <PackageCheck size={12} /> #{o.code} · {t("issued")}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      <AddBoxForm key={venueId} />

      {/* published boxes */}
      <section>
        <h3 className="mb-2 text-base font-bold text-emerald-950">{t("myBoxes")}</h3>
        {myBoxes.length === 0 ? (
          <p className="text-sm text-stone-500">{t("noBoxes")}</p>
        ) : (
          <div className="space-y-2">
            {myBoxes.map((b) => (
              <div key={b.id} className="flex items-center gap-3 rounded-2xl bg-[#FFF8EC] p-2.5 ring-1 ring-amber-900/5">
                <FoodImage preset={b.image} className="h-12 w-12 shrink-0 rounded-xl" />
                <div className="min-w-0 flex-1">
                  <div className="truncate text-sm font-semibold text-emerald-950">{b.title[lang]}</div>
                  <div className="text-xs text-stone-500">{b.from}–{b.to} · {fmt(b.price)} {t("som")} <span className="font-bold text-orange-500">−{discount(b)}%</span></div>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${b.qty > 0 ? "bg-emerald-100 text-emerald-800" : "bg-stone-200 text-stone-600"}`}>
                  {b.qty > 0 ? t("left", { n: b.qty }) : t("soldOut")}
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function Metric({ icon, label, value, unit }: { icon: React.ReactNode; label: string; value: React.ReactNode; unit: string }) {
  return (
    <div className="rounded-2xl bg-white/10 p-2.5">
      <div className="flex items-center gap-1 text-emerald-300">{icon}</div>
      <div className="mt-1 text-lg font-extrabold leading-tight tabular-nums">{value}</div>
      <div className="text-[10px] font-medium leading-tight text-emerald-200">{unit} · {label}</div>
    </div>
  );
}

const input =
  "w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-emerald-700 focus:ring-2 focus:ring-emerald-700/15";

function AddBoxForm() {
  const { t, venueId, publishBox, state } = useStore();
  const [titleRu, setTitleRu] = useState("");
  const [titleKg, setTitleKg] = useState("");
  const [category, setCategory] = useState<Category>("bakery");
  const [halal, setHalal] = useState(true);
  const [oldPrice, setOldPrice] = useState(700);
  const [price, setPrice] = useState(300);
  const [qty, setQty] = useState(5);
  const [from, setFrom] = useState("20:00");
  const [to, setTo] = useState("22:00");
  const [image, setImage] = useState<PresetKey>("bakery");
  const [error, setError] = useState("");

  // reuse venue's area of its latest box
  const area =
    state.boxes.find((b) => b.venueId === venueId)?.area ??
    ({ ru: "Бишкек, центр", kg: "Бишкек, борбор" } as const);

  const autoTitle = (c: Category) => ({
    ru: dictTitle("ru", c),
    kg: dictTitle("kg", c),
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!(price > 0 && oldPrice > price)) return setError(t("errPrice"));
    setError("");
    const auto = autoTitle(category);
    const ru = titleRu.trim() || titleKg.trim() || auto.ru;
    const kg = titleKg.trim() || titleRu.trim() || auto.kg;
    publishBox({
      venueId,
      title: { ru, kg },
      desc: { ru: dictDesc("ru", category), kg: dictDesc("kg", category) },
      area,
      category,
      halal,
      oldPrice,
      price,
      qty: Math.max(1, qty),
      from,
      to,
      image,
    });
    setTitleRu("");
    setTitleKg("");
  };

  return (
    <form onSubmit={submit} className="rounded-3xl bg-[#FFF8EC] p-4 ring-1 ring-amber-900/5">
      <h3 className="flex items-center gap-2 text-base font-bold text-emerald-950"><Plus size={18} /> {t("addBox")}</h3>

      <div className="mt-3 grid grid-cols-1 gap-2">
        <input className={input} placeholder={`${t("titleRu")} — ${dictTitle("ru", category)}`} value={titleRu} onChange={(e) => setTitleRu(e.target.value)} />
        <div className="flex gap-2">
          <input className={input} placeholder={`${t("titleKg")} — ${dictTitle("kg", category)}`} value={titleKg} onChange={(e) => setTitleKg(e.target.value)} />
          <button
            type="button"
            onClick={() => { const a = autoTitle(category); setTitleRu(a.ru); setTitleKg(a.kg); }}
            className="flex shrink-0 items-center gap-1 rounded-xl bg-emerald-100 px-3 text-xs font-bold text-emerald-900 hover:bg-emerald-200"
          >
            <Sparkles size={14} /> {t("autoBtn")}
          </button>
        </div>
        <p className="text-[11px] text-stone-500">{t("autoHint")}</p>
      </div>

      <div className="mt-3 text-xs font-semibold text-stone-600">{t("category")}</div>
      <div className="mt-1 flex flex-wrap gap-1.5">
        {CATS.map((c) => (
          <button
            type="button"
            key={c.key}
            onClick={() => { setCategory(c.key); setImage(c.preset); }}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold ${category === c.key ? "bg-emerald-900 text-white" : "bg-white text-stone-700 ring-1 ring-stone-200"}`}
          >
            {t(c.label)}
          </button>
        ))}
        <label className={`flex cursor-pointer items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ${halal ? "bg-emerald-700 text-white" : "bg-white text-stone-700 ring-1 ring-stone-200"}`}>
          <input type="checkbox" checked={halal} onChange={(e) => setHalal(e.target.checked)} className="accent-emerald-700" />
          ☪ {t("halal")}
        </label>
      </div>

      <div className="mt-3 grid grid-cols-3 gap-2">
        <Field label={t("oldPrice")}><input type="number" min={1} className={input} value={oldPrice} onChange={(e) => setOldPrice(+e.target.value)} /></Field>
        <Field label={t("newPrice")}><input type="number" min={1} className={input} value={price} onChange={(e) => setPrice(+e.target.value)} /></Field>
        <Field label={t("qtyPcs")}><input type="number" min={1} max={50} className={input} value={qty} onChange={(e) => setQty(+e.target.value)} /></Field>
      </div>
      {oldPrice > price && price > 0 && (
        <div className="mt-1.5 text-xs font-bold text-orange-500">−{discount({ oldPrice, price })}%</div>
      )}

      <div className="mt-3 grid grid-cols-2 gap-2">
        <Field label={t("pickupFrom")}><input type="time" className={input} value={from} onChange={(e) => setFrom(e.target.value)} /></Field>
        <Field label={t("pickupTo")}><input type="time" className={input} value={to} onChange={(e) => setTo(e.target.value)} /></Field>
      </div>

      <div className="mt-3 text-xs font-semibold text-stone-600">{t("photo")}</div>
      <div className="mt-1 grid grid-cols-3 gap-2">
        {PRESETS.map((p) => (
          <button
            type="button"
            key={p.key}
            onClick={() => setImage(p.key)}
            className={`relative overflow-hidden rounded-xl ring-offset-2 transition ${image === p.key ? "ring-3 ring-orange-500" : "opacity-80 hover:opacity-100"}`}
          >
            <FoodImage preset={p.key} className="h-16 w-full" />
            <span className="absolute inset-x-0 bottom-0 bg-black/50 px-1 py-0.5 text-[10px] font-semibold text-white">{t(p.label)}</span>
            {image === p.key && <span className="absolute right-1 top-1 rounded-full bg-orange-500 p-0.5 text-white"><Check size={12} /></span>}
          </button>
        ))}
      </div>

      {error && <p className="mt-3 text-sm font-semibold text-red-600">{error}</p>}
      <button type="submit" className="mt-4 w-full rounded-2xl bg-orange-500 py-3.5 text-base font-bold text-white shadow-md transition hover:bg-orange-600 active:scale-[0.98]">
        {t("publish")}
      </button>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-[11px] font-semibold leading-tight text-stone-600">{label}</span>
      {children}
    </label>
  );
}

const dictTitle = (l: "ru" | "kg", c: Category) => translate(l, `autoTitle_${c}` as TKey);
const dictDesc = (l: "ru" | "kg", c: Category) => translate(l, `autoDesc_${c}` as TKey);
