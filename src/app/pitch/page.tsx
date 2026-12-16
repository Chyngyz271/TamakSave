"use client";

import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowRight, Check, ChevronLeft, ChevronRight, Clock, Cloud, Coins, GitBranch, Globe, Leaf, Maximize, Minus,
  QrCode, RefreshCw, Rocket, Smartphone, Store, Ticket, Users, Wallet, X, Zap,
} from "lucide-react";

/* ---------- Edit these before the pitch ---------- */
const TEAM = {
  name: "[Team name]",
  contact: "[email / Telegram]",
  members: [
    { name: "[Name]", role: { en: "Development", ru: "Разработка" } },
    { name: "[Name]", role: { en: "Product & Design", ru: "Продукт и дизайн" } },
    { name: "[Name]", role: { en: "Business & Partnerships", ru: "Бизнес и партнёрства" } },
  ],
};
const SITE = "https://tamaksave-bishkek.vercel.app";
const SITE_SHORT = "tamaksave-bishkek.vercel.app";
const REPO = "github.com/Chyngyz271/TamakSave";
/* -------------------------------------------------- */

type Lang = "en" | "ru";
const W = 1600;
const H = 900;
const GREEN = "#064E3B";
const ORANGE = "#F97316";
const CREAM = "#FFF8EC";

function R({ d = 0, pop = false, className = "", style, children }: { d?: number; pop?: boolean; className?: string; style?: CSSProperties; children: ReactNode }) {
  return (
    <div className={`${pop ? "rv-pop" : "rv"} ${className}`} style={{ ...style, ["--d" as string]: `${d}s` }}>
      {children}
    </div>
  );
}

function Count({ to, delay = 0, decimals = 0 }: { to: number; delay?: number; decimals?: number }) {
  const [v, setV] = useState(0);
  useEffect(() => {
    let raf = 0;
    const start = performance.now() + delay * 1000;
    const tick = (now: number) => {
      const k = Math.max(0, Math.min(1, (now - start) / 1400));
      setV(to * (1 - Math.pow(1 - k, 3)));
      if (k < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [to, delay]);
  return <>{v.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}</>;
}

function Label({ children, dark }: { children: ReactNode; dark?: boolean }) {
  return (
    <R className={`text-[22px] font-extrabold uppercase tracking-[0.18em] ${dark ? "text-orange-400" : "text-orange-500"}`}>{children}</R>
  );
}

function Qr({ size = 220, d = 0.4 }: { size?: number; d?: number }) {
  return (
    <R pop d={d} className="rounded-[28px] bg-[#FFF8EC] p-4 shadow-2xl">
      <QRCodeSVG value={SITE} size={size} fgColor={GREEN} bgColor={CREAM} />
    </R>
  );
}

function Blobs({ dark }: { dark?: boolean }) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className={`blob absolute -right-40 -top-40 h-[560px] w-[560px] rounded-full blur-3xl ${dark ? "bg-emerald-400/15" : "bg-orange-200/50"}`} />
      <div className={`blob absolute -bottom-52 -left-40 h-[520px] w-[520px] rounded-full blur-3xl ${dark ? "bg-orange-500/15" : "bg-emerald-200/50"}`} style={{ animationDelay: "-7s" }} />
    </div>
  );
}

/* ======================= SLIDES ======================= */

function Cover({ t }: { t: (en: string, ru: string) => string }) {
  return (
    <div className="relative flex h-full items-center px-[110px] text-white">
      {["🥐", "☕", "🍛", "🍰", "🥗"].map((e, i) => (
        <span key={e} className="floaty absolute select-none text-[64px] opacity-25" style={{ ["--d" as string]: `${-i * 1.3}s`, left: `${48 + i * 9}%`, top: `${i % 2 ? 72 : 10}%` }}>
          {e}
        </span>
      ))}
      <div className="relative z-10 w-[920px]">
        <Label dark>{t("Hackathon pitch · Bishkek", "Питч на хакатоне · Бишкек")}</Label>
        <R d={0.15} className="mt-8 flex items-center gap-6">
          <div className="rounded-[28px] bg-orange-500 p-5 shadow-xl"><Leaf size={72} strokeWidth={2.2} /></div>
          <div className="whitespace-nowrap text-[120px] font-black leading-none tracking-tight">
            Тамак<span className="text-orange-400">Save</span> <span className="align-top text-[48px] font-extrabold text-emerald-300">KG</span>
          </div>
        </R>
        <R d={0.35} className="mt-10 text-[44px] leading-tight text-emerald-50">
          {t("We help Bishkek cafés sell surplus food instead of throwing it away", "Помогаем кафе Бишкека продавать излишки еды, а не выбрасывать их")}
        </R>
        <R d={0.55} className="mt-8 inline-flex items-center gap-3 rounded-full bg-orange-500 px-7 py-3 text-[30px] font-extrabold">
          {t("Surprise food boxes", "Сюрприз-боксы с едой")} · −50–70%
        </R>
        <R d={0.75} className="mt-14 text-[26px] text-emerald-200">{TEAM.name} · {TEAM.contact}</R>
      </div>
      <div className="relative z-10 ml-auto flex flex-col items-center gap-4">
        <Qr size={260} d={0.6} />
        <R d={0.9} className="text-[24px] font-semibold text-emerald-100">{t("Scan to try the live site", "Сканируйте — сайт работает")}</R>
        <R d={1} className="text-[22px] font-bold text-orange-400">{SITE_SHORT}</R>
      </div>
    </div>
  );
}

function Problem({ t }: { t: (en: string, ru: string) => string }) {
  const pains = [
    { icon: Store, en: "The bakery loses money on food that was still fresh", ru: "Пекарня теряет деньги на ещё свежей еде" },
    { icon: Wallet, en: "A student nearby is looking for a cheap dinner", ru: "Студент рядом ищет, где дёшево поужинать" },
    { icon: Clock, en: "There is no simple way to connect them before closing", ru: "Нет простого способа связать их до закрытия" },
  ];
  return (
    <div className="flex h-full flex-col justify-center px-[110px] text-emerald-950">
      <Label>{t("The problem", "Проблема")}</Label>
      <R d={0.1} className="mt-5 max-w-[1250px] text-[84px] font-black leading-[1.02] tracking-tight">
        {t("9 PM. Fresh bread.", "21:00. Свежий хлеб.")} <span className="text-orange-500">{t("The bin by morning.", "Утром — в мусорке.")}</span>
      </R>
      <div className="mt-14 flex items-end gap-20">
        <R pop d={0.4}>
          <div className="text-[150px] font-black leading-none text-orange-500">~1 {t("bn", "млрд")}</div>
          <div className="mt-3 text-[28px] font-semibold">{t("tonnes of food wasted globally every year", "тонн еды выбрасывается в мире за год")}</div>
        </R>
        <R pop d={0.6}>
          <div className="text-[150px] font-black leading-none text-emerald-800"><Count to={19} delay={0.6} />%</div>
          <div className="mt-3 text-[28px] font-semibold">{t("of all food available to consumers", "всей еды, доступной людям")}</div>
        </R>
      </div>
      <R d={0.8} className="mt-3 text-[20px] text-stone-500">Source: UNEP Food Waste Index Report 2024</R>
      <div className="mt-12 grid grid-cols-3 gap-6">
        {pains.map((p, i) => (
          <R key={p.en} d={1 + i * 0.15} className="flex items-start gap-4 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-amber-900/10">
            <div className="rounded-2xl bg-orange-100 p-3 text-orange-600"><p.icon size={34} /></div>
            <div className="text-[26px] font-semibold leading-snug">{t(p.en, p.ru)}</div>
          </R>
        ))}
      </div>
    </div>
  );
}

function Solution({ t }: { t: (en: string, ru: string) => string }) {
  const steps = [
    { icon: Store, big: "30s", en: "Venue posts a surplus box", ru: "Заведение публикует бокс" },
    { icon: QrCode, big: "QR", en: "Buyer reserves & pays: Mbank · O!Dengi · Elcart", ru: "Покупатель бронирует и платит: Mbank · О!Деньги · Элкарт" },
    { icon: Ticket, big: "#4829", en: "Pickup with a 4-digit code + QR ticket", ru: "Забирает по 4-значному коду и QR-билету" },
  ];
  const wins = [
    { who: { en: "Venue", ru: "Заведению" }, what: { en: "Extra revenue instead of waste", ru: "Выручка вместо мусора" }, icon: Coins },
    { who: { en: "Buyer", ru: "Покупателю" }, what: { en: "Good food 2–3× cheaper", ru: "Вкусная еда в 2–3 раза дешевле" }, icon: Wallet },
    { who: { en: "City", ru: "Городу" }, what: { en: "Less waste and CO₂", ru: "Меньше отходов и CO₂" }, icon: Cloud },
  ];
  return (
    <div className="flex h-full flex-col justify-center px-[110px] text-emerald-950">
      <Label>{t("The solution", "Решение")}</Label>
      <R d={0.1} className="mt-5 text-[80px] font-black leading-none tracking-tight">
        {t("Post in 30 seconds.", "Опубликовал за 30 секунд.")} <span className="text-orange-500">{t("Pick up tonight.", "Забрал вечером.")}</span>
      </R>
      <div className="relative mt-16 grid grid-cols-3 gap-10">
        <div className="absolute left-[16%] right-[16%] top-[58px] h-1.5 rounded-full bg-orange-200">
          <div className="grow-x h-full rounded-full bg-orange-500" style={{ ["--d" as string]: "0.4s" }} />
        </div>
        {steps.map((s, i) => (
          <R key={s.en} d={0.35 + i * 0.3} className="relative flex flex-col items-center text-center">
            <div className="flex h-[118px] w-[118px] items-center justify-center rounded-full bg-emerald-900 text-white shadow-xl ring-8 ring-[#FAF7F2]">
              <s.icon size={54} />
            </div>
            <div className="mt-6 text-[54px] font-black tracking-tight text-orange-500">{s.big}</div>
            <div className="mt-2 max-w-[400px] text-[28px] font-semibold leading-snug">{t(s.en, s.ru)}</div>
          </R>
        ))}
      </div>
      <div className="mt-16 grid grid-cols-3 gap-6">
        {wins.map((w, i) => (
          <R key={w.who.en} d={1.3 + i * 0.12} className="flex items-center gap-4 rounded-3xl bg-emerald-900 px-7 py-6 text-white">
            <w.icon size={40} className="shrink-0 text-orange-400" />
            <div>
              <div className="text-[20px] font-bold uppercase tracking-widest text-orange-300">{t(w.who.en, w.who.ru)}</div>
              <div className="text-[28px] font-bold">{t(w.what.en, w.what.ru)}</div>
            </div>
          </R>
        ))}
      </div>
    </div>
  );
}

function Demo({ t, active }: { t: (en: string, ru: string) => string; active: boolean }) {
  const points = [
    { en: "Buyer: feed, filters, Halal, booking, payment, QR ticket", ru: "Покупатель: лента, фильтры, Халал, бронь, оплата, QR-билет" },
    { en: "Venue: live dashboard, publish a box, confirm pickup", ru: "Заведение: дашборд, публикация бокса, подтверждение выдачи" },
    { en: "Real-time sync between buyer and venue screens", ru: "Мгновенная синхронизация экранов покупателя и заведения" },
    { en: "Fully bilingual: Kyrgyz + Russian", ru: "Полностью на кыргызском и русском" },
  ];
  return (
    <div className="flex h-full items-center gap-16 px-[110px] text-white">
      <div className="flex-1">
        <Label dark>{t("Live demo · MVP", "Живое демо · MVP")}</Label>
        <R d={0.1} className="mt-5 text-[78px] font-black leading-[1.02] tracking-tight">
          {t("It works", "Это работает")} <span className="text-orange-400">{t("right now.", "прямо сейчас.")}</span>
        </R>
        <ul className="mt-10 space-y-5">
          {points.map((p, i) => (
            <R key={p.en} d={0.35 + i * 0.12} className="flex items-start gap-4 text-[28px] leading-snug text-emerald-50">
              <span className="mt-1 rounded-full bg-orange-500 p-1.5"><Check size={22} strokeWidth={3} /></span>
              {t(p.en, p.ru)}
            </R>
          ))}
        </ul>
        <div className="mt-12 flex items-center gap-8">
          <Qr size={150} d={0.9} />
          <R d={1}>
            <div className="text-[24px] text-emerald-200">{t("Try it on your phone:", "Попробуйте на телефоне:")}</div>
            <div className="text-[34px] font-extrabold text-orange-400">{SITE_SHORT}</div>
          </R>
        </div>
      </div>
      <R pop d={0.3} className="relative">
        <div className="h-[720px] w-[356px] overflow-hidden rounded-[52px] border-[12px] border-stone-950 bg-stone-950 shadow-[0_40px_80px_rgba(0,0,0,.45)]">
          {active ? (
            <iframe src="/" title="TamakSave live app" className="h-full w-full rounded-[40px] bg-[#FAF7F2]" />
          ) : (
            <div className="h-full w-full rounded-[40px] bg-[#FAF7F2]" />
          )}
        </div>
        <div className="mt-4 flex items-center justify-center gap-2 text-[20px] text-emerald-200">
          <Smartphone size={20} /> {t("Real app — tap inside", "Настоящее приложение — можно нажимать")}
        </div>
      </R>
    </div>
  );
}

function Tech({ t }: { t: (en: string, ru: string) => string }) {
  const nodes = [
    { icon: GitBranch, title: "GitHub", sub: t("Source code", "Исходный код") },
    { icon: Rocket, title: "Vercel", sub: t("Auto-deploy on push", "Автодеплой при push") },
    { icon: Smartphone, title: t("Any phone", "Любой телефон"), sub: t("Just a browser link", "Просто ссылка в браузере") },
  ];
  const stack = [
    { icon: Zap, title: "Next.js + TypeScript", sub: t("App Router, Tailwind CSS, mobile-first UI", "App Router, Tailwind CSS, mobile-first интерфейс") },
    { icon: RefreshCw, title: t("Instant sync", "Мгновенная синхронизация"), sub: "localStorage + BroadcastChannel API" },
    { icon: QrCode, title: t("Real QR tickets", "Настоящие QR-билеты"), sub: t("Generated for every order (qrcode.react)", "Для каждого заказа (qrcode.react)") },
    { icon: Globe, title: "KG + RU", sub: t("Language switch without reload", "Переключение языка без перезагрузки") },
  ];
  return (
    <div className="flex h-full flex-col justify-center px-[110px] text-emerald-950">
      <Label>{t("Architecture & tech", "Архитектура и технологии")}</Label>
      <R d={0.1} className="mt-5 text-[76px] font-black leading-none tracking-tight">
        {t("From commit to phone", "От коммита до телефона")} <span className="text-orange-500">{t("in 30 seconds", "за 30 секунд")}</span>
      </R>
      <div className="mt-14 flex items-center justify-between">
        {nodes.map((n, i) => (
          <div key={n.title} className="flex items-center">
            <R pop d={0.3 + i * 0.35} className={`flex w-[340px] items-center gap-5 rounded-3xl px-7 py-6 shadow-lg ${i === 1 ? "bg-orange-500 text-white" : "bg-emerald-900 text-white"}`}>
              <n.icon size={48} />
              <div>
                <div className="text-[34px] font-extrabold leading-tight">{n.title}</div>
                <div className="text-[20px] opacity-85">{n.sub}</div>
              </div>
            </R>
            {i < nodes.length - 1 && (
              <R d={0.5 + i * 0.35} className="mx-6">
                <svg width="120" height="24" viewBox="0 0 120 24">
                  <line x1="0" y1="12" x2="104" y2="12" stroke={ORANGE} strokeWidth="5" className="dash-flow" />
                  <path d="M104 2 L120 12 L104 22 Z" fill={ORANGE} />
                </svg>
              </R>
            )}
          </div>
        ))}
      </div>
      <div className="mt-14 grid grid-cols-4 gap-6">
        {stack.map((s, i) => (
          <R key={s.title} d={1.2 + i * 0.12} className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-amber-900/10">
            <s.icon size={36} className="text-orange-500" />
            <div className="mt-4 text-[27px] font-extrabold leading-tight">{s.title}</div>
            <div className="mt-2 text-[20px] leading-snug text-stone-600">{s.sub}</div>
          </R>
        ))}
      </div>
      <R d={1.8} className="mt-10 flex items-center gap-3 text-[26px] font-bold text-emerald-800">
        <ArrowRight size={28} className="text-orange-500" /> {t("Next: shared database + phone login for the pilot", "Дальше: общая база данных и вход по телефону для пилота")}
      </R>
    </div>
  );
}

function Market({ t }: { t: (en: string, ru: string) => string }) {
  type V = "yes" | "no" | "part";
  const rows: { en: string; ru: string; v: [V, V, V] }[] = [
    { en: "Made for surplus food", ru: "Создано для излишков еды", v: ["no", "no", "yes"] },
    { en: "50–70% off fresh food", ru: "Скидка 50–70% на свежую еду", v: ["no", "part", "yes"] },
    { en: "Reserve and pay ahead", ru: "Бронь и оплата заранее", v: ["yes", "no", "yes"] },
    { en: "Pickup with a QR ticket", ru: "Самовывоз по QR-билету", v: ["no", "no", "yes"] },
  ];
  const cell = (v: V) =>
    v === "yes" ? <span className="inline-flex rounded-full bg-emerald-600 p-1.5 text-white"><Check size={24} strokeWidth={3} /></span>
    : v === "part" ? <span className="inline-flex rounded-full bg-amber-400 p-1.5 text-white"><Minus size={24} strokeWidth={3} /></span>
    : <span className="inline-flex rounded-full bg-stone-300 p-1.5 text-white"><X size={24} strokeWidth={3} /></span>;
  return (
    <div className="flex h-full gap-16 px-[110px] py-[90px] text-emerald-950">
      <div className="w-[520px] shrink-0">
        <Label>{t("Market & competitors", "Рынок и конкуренты")}</Label>
        <R d={0.1} className="mt-5 text-[64px] font-black leading-[1.02] tracking-tight">
          {t("Others deliver menus.", "Другие возят меню.")} <span className="text-orange-500">{t("We rescue surplus.", "Мы спасаем излишки.")}</span>
        </R>
        <R d={0.35} className="mt-10 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-amber-900/10">
          <div className="flex items-center gap-3 text-[20px] font-bold uppercase tracking-widest text-orange-500"><Users size={22} /> {t("Buyers", "Покупатели")}</div>
          <div className="mt-2 text-[26px] font-semibold leading-snug">{t("Students, young families, office workers in Bishkek", "Студенты, молодые семьи, офисные работники Бишкека")}</div>
        </R>
        <R d={0.5} className="mt-5 rounded-3xl bg-white p-6 shadow-sm ring-1 ring-amber-900/10">
          <div className="flex items-center gap-3 text-[20px] font-bold uppercase tracking-widest text-orange-500"><Store size={22} /> {t("Venues", "Заведения")}</div>
          <div className="mt-2 text-[26px] font-semibold leading-snug">{t("Coffee shops, bakeries, cafés, supermarkets", "Кофейни, пекарни, кафе, супермаркеты")}</div>
        </R>
      </div>
      <div className="flex flex-1 flex-col justify-center">
        <R d={0.4} className="overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-amber-900/10">
          <div className="grid grid-cols-[1.6fr_1fr_1fr_1fr] items-center bg-emerald-900 px-6 py-5 text-center text-[22px] font-bold text-white">
            <div />
            <div>Glovo / Yandex Eda</div>
            <div>{t("Instagram discounts", "Скидки в Instagram")}</div>
            <div className="text-orange-300">TamakSave KG</div>
          </div>
          {rows.map((r, i) => (
            <R key={r.en} d={0.7 + i * 0.15} className="grid grid-cols-[1.6fr_1fr_1fr_1fr] items-center border-t border-stone-100 px-6 py-5 text-center">
              <div className="text-left text-[24px] font-semibold">{t(r.en, r.ru)}</div>
              {r.v.map((v, j) => (
                <div key={j} className={j === 2 ? "rounded-2xl bg-orange-50 py-2" : ""}>{cell(v)}</div>
              ))}
            </R>
          ))}
        </R>
        <R d={1.5} className="mt-6 text-[22px] text-stone-500">
          {t("Global proof: the Too Good To Go model works in Europe and the US.", "Мировое подтверждение: модель Too Good To Go работает в Европе и США.")}
        </R>
      </div>
    </div>
  );
}

function Business({ t }: { t: (en: string, ru: string) => string }) {
  const built = [
    t("Working MVP", "Рабочий MVP"),
    t("Live public site", "Сайт в интернете"),
    t("Open-source code on GitHub", "Открытый код на GitHub"),
    t("Kyrgyz + Russian UI", "Интерфейс KG + RU"),
  ];
  return (
    <div className="flex h-full flex-col justify-center px-[110px] text-white">
      <Label dark>{t("Business model & traction", "Бизнес-модель и трекшн")}</Label>
      <R d={0.1} className="mt-5 text-[76px] font-black leading-none tracking-tight">
        {t("We earn on every box", "Зарабатываем на каждом")} <span className="text-orange-400">{t("that sells", "проданном боксе")}</span>
      </R>
      <div className="mt-14 grid grid-cols-3 gap-8">
        <R pop d={0.35} className="rounded-3xl bg-white/10 p-8">
          <div className="text-[120px] font-black leading-none text-orange-400"><Count to={15} delay={0.35} />%</div>
          <div className="mt-4 text-[26px] text-emerald-100">{t("commission per box", "комиссия с бокса")}</div>
        </R>
        <R pop d={0.55} className="rounded-3xl bg-white/10 p-8">
          <div className="text-[120px] font-black leading-none"><Count to={45} delay={0.55} /></div>
          <div className="mt-4 text-[26px] text-emerald-100">{t("KGS to the platform from a 300 KGS box", "сом платформе с бокса за 300 сом")}</div>
        </R>
        <R pop d={0.75} className="rounded-3xl bg-orange-500 p-8">
          <div className="text-[110px] font-black leading-none"><Count to={67500} delay={0.75} /></div>
          <div className="mt-4 text-[24px] text-orange-50">{t("KGS / month: 10 venues × 5 boxes × 30 days (assumption)", "сом в месяц: 10 заведений × 5 боксов × 30 дней (допущение)")}</div>
        </R>
      </div>
      <R d={1.1} className="mt-12 text-[22px] font-extrabold uppercase tracking-[0.18em] text-orange-300">{t("Built at the hackathon", "Сделано на хакатоне")}</R>
      <div className="mt-4 flex flex-wrap gap-4">
        {built.map((b, i) => (
          <R key={b} d={1.2 + i * 0.1} className="flex items-center gap-3 rounded-full bg-white px-6 py-3 text-[26px] font-bold text-emerald-900">
            <Check size={26} strokeWidth={3} className="text-emerald-600" /> {b}
          </R>
        ))}
        <R d={1.65} className="rounded-full border-2 border-dashed border-emerald-300/60 px-6 py-3 text-[24px] text-emerald-200">
          {t("[Add: café interviews / student survey]", "[Добавьте: интервью с кафе / опрос студентов]")}
        </R>
      </div>
    </div>
  );
}

function Team({ t }: { t: (en: string, ru: string) => string }) {
  return (
    <div className="flex h-full flex-col justify-center px-[110px] text-emerald-950">
      <Label>{t("Team", "Команда")}</Label>
      <R d={0.1} className="mt-5 text-[80px] font-black leading-none tracking-tight">
        {TEAM.name}
      </R>
      <div className="mt-16 grid grid-cols-3 gap-10">
        {TEAM.members.map((m, i) => (
          <R key={i} d={0.3 + i * 0.18} className="rounded-[32px] bg-white p-8 text-center shadow-sm ring-1 ring-amber-900/10">
            <div className="mx-auto flex h-[180px] w-[180px] items-center justify-center rounded-full bg-gradient-to-br from-emerald-700 to-emerald-950 text-[72px] font-black text-white">
              {m.name.replace(/[^\p{L}]/gu, "").slice(0, 1) || "?"}
            </div>
            <div className="mt-6 text-[36px] font-extrabold">{m.name}</div>
            <div className="mt-2 inline-block rounded-full bg-orange-100 px-5 py-2 text-[22px] font-bold text-orange-600">{t(m.role.en, m.role.ru)}</div>
          </R>
        ))}
      </div>
    </div>
  );
}

function Roadmap({ t }: { t: (en: string, ru: string) => string }) {
  const steps = [
    { when: t("Month 1–3", "Месяц 1–3"), items: [t("Pilot with 5 venues near universities", "Пилот с 5 заведениями у вузов"), t("Database + phone login", "База данных и вход по телефону")] },
    { when: t("Month 3–6", "Месяц 3–6"), items: [t("Mbank / O!Dengi integration", "Интеграция Mbank / О!Деньги"), t("Mobile app", "Мобильное приложение")] },
    { when: t("Month 6–12", "Месяц 6–12"), items: [t("100 venues", "100 заведений"), t("Launch in Osh", "Запуск в Оше")] },
  ];
  return (
    <div className="flex h-full flex-col justify-center px-[110px] text-white">
      <Label dark>{t("Roadmap & ask", "План и запрос")}</Label>
      <R d={0.1} className="mt-5 text-[76px] font-black leading-none tracking-tight">
        {t("From hackathon MVP", "От MVP с хакатона")} <span className="text-orange-400">{t("to 100 venues", "до 100 заведений")}</span>
      </R>
      <div className="relative mt-16">
        <div className="absolute left-0 right-0 top-[15px] h-1.5 rounded-full bg-white/15">
          <div className="grow-x h-full rounded-full bg-orange-500" style={{ ["--d" as string]: "0.3s" }} />
        </div>
        <div className="grid grid-cols-3 gap-10">
          {steps.map((s, i) => (
            <R key={s.when} d={0.4 + i * 0.35}>
              <div className="h-9 w-9 rounded-full border-[6px] border-[#064E3B] bg-orange-500 ring-4 ring-orange-500/40" />
              <div className="mt-5 text-[36px] font-extrabold text-orange-400">{s.when}</div>
              <ul className="mt-3 space-y-2">
                {s.items.map((it) => (
                  <li key={it} className="text-[26px] text-emerald-50">• {it}</li>
                ))}
              </ul>
            </R>
          ))}
        </div>
      </div>
      <div className="mt-16 flex items-center gap-10">
        <R pop d={1.5} className="flex-1 rounded-[32px] bg-[#FFF8EC] p-9 text-emerald-950">
          <div className="text-[22px] font-extrabold uppercase tracking-[0.18em] text-orange-500">{t("Our ask", "Наш запрос")}</div>
          <div className="mt-3 text-[40px] font-black leading-tight">
            {t("5 pilot venues · mentors · support for the pilot launch", "5 заведений для пилота · менторы · поддержка запуска")}
          </div>
          <div className="mt-4 text-[24px] font-bold text-emerald-800">{SITE_SHORT} · {REPO}</div>
        </R>
        <Qr size={200} d={1.7} />
      </div>
    </div>
  );
}

/* ======================= DECK ======================= */

const SLIDES: { dark: boolean; render: (t: (en: string, ru: string) => string, active: boolean) => ReactNode }[] = [
  { dark: true, render: (t) => <Cover t={t} /> },
  { dark: false, render: (t) => <Problem t={t} /> },
  { dark: false, render: (t) => <Solution t={t} /> },
  { dark: true, render: (t, a) => <Demo t={t} active={a} /> },
  { dark: false, render: (t) => <Tech t={t} /> },
  { dark: false, render: (t) => <Market t={t} /> },
  { dark: true, render: (t) => <Business t={t} /> },
  { dark: false, render: (t) => <Team t={t} /> },
  { dark: true, render: (t) => <Roadmap t={t} /> },
];

export default function PitchPage() {
  const [i, setI] = useState(0);
  const [lang, setLang] = useState<Lang>("en");
  const [scale, setScale] = useState(0);
  const touchX = useRef<number | null>(null);
  const t = useCallback((en: string, ru: string) => (lang === "en" ? en : ru), [lang]);

  const go = useCallback((n: number) => {
    setI((cur) => {
      const next = Math.max(0, Math.min(SLIDES.length - 1, n < 0 ? cur - 1 : n === Infinity ? cur + 1 : n));
      if (typeof window !== "undefined") history.replaceState(null, "", `#${next + 1}`);
      return next;
    });
  }, []);
  const next = useCallback(() => go(Infinity), [go]);
  const prev = useCallback(() => go(-1), [go]);

  useEffect(() => {
    const fit = () => setScale(Math.min(window.innerWidth / W, window.innerHeight / H));
    fit();
    window.addEventListener("resize", fit);
    const fromHash = parseInt(location.hash.slice(1), 10);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (fromHash >= 1 && fromHash <= SLIDES.length) setI(fromHash - 1);
    const saved = localStorage.getItem("tamaksave-pitch-lang");
    if (saved === "en" || saved === "ru") setLang(saved);
    return () => window.removeEventListener("resize", fit);
  }, []);

  const switchLang = () => {
    const l = lang === "en" ? "ru" : "en";
    setLang(l);
    localStorage.setItem("tamaksave-pitch-lang", l);
  };
  const toggleFs = () => {
    if (document.fullscreenElement) document.exitFullscreen();
    else document.documentElement.requestFullscreen?.();
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (["ArrowRight", "PageDown", " ", "Enter"].includes(e.key)) { e.preventDefault(); next(); }
      else if (["ArrowLeft", "PageUp", "Backspace"].includes(e.key)) { e.preventDefault(); prev(); }
      else if (e.key === "Home") go(0);
      else if (e.key === "End") go(SLIDES.length - 1);
      else if (e.key.toLowerCase() === "f") toggleFs();
      else if (e.key.toLowerCase() === "l") switchLang();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });


  const slide = SLIDES[i];
  const dark = slide.dark;

  return (
    <main
      className="fixed inset-0 flex items-center justify-center overflow-hidden bg-stone-950 select-none"
      onTouchStart={(e) => (touchX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        if (Math.abs(dx) > 50) (dx < 0 ? next : prev)();
        touchX.current = null;
      }}
    >
      {scale > 0 && (
        <div
          className="relative shrink-0 overflow-hidden"
          style={{ width: W, height: H, transform: `scale(${scale})`, background: dark ? GREEN : "#FAF7F2" }}
        >
          <Blobs dark={dark} />
          <div key={`${i}-${lang}`} className="slide-in relative h-full">
            {slide.render(t, true)}
          </div>
          {/* progress */}
          <div className="absolute bottom-0 left-0 h-[6px] bg-orange-500 transition-all duration-500" style={{ width: `${((i + 1) / SLIDES.length) * 100}%` }} />
          <div className={`absolute bottom-6 left-[110px] text-[18px] font-bold ${dark ? "text-emerald-300/70" : "text-emerald-900/40"}`}>
            ТамакSave KG · {i + 1} / {SLIDES.length}
          </div>
        </div>
      )}

      {/* controls (outside the scaled canvas, always readable) */}
      <div className="group fixed bottom-4 right-4 z-50 flex items-center gap-1 rounded-full bg-black/40 p-1 text-white opacity-30 backdrop-blur transition hover:opacity-100">
        <button onClick={prev} className="rounded-full p-2 hover:bg-white/20" aria-label="Previous"><ChevronLeft size={18} /></button>
        <div className="flex gap-1 px-1">
          {SLIDES.map((_, n) => (
            <button key={n} onClick={() => go(n)} aria-label={`Slide ${n + 1}`} className={`h-2 rounded-full transition-all ${n === i ? "w-5 bg-orange-500" : "w-2 bg-white/50 hover:bg-white"}`} />
          ))}
        </div>
        <button onClick={next} className="rounded-full p-2 hover:bg-white/20" aria-label="Next"><ChevronRight size={18} /></button>
        <button onClick={switchLang} className="rounded-full px-2.5 py-1 text-xs font-bold uppercase hover:bg-white/20">{lang === "en" ? "RU" : "EN"}</button>
        <button onClick={toggleFs} className="rounded-full p-2 hover:bg-white/20" aria-label="Fullscreen"><Maximize size={16} /></button>
      </div>
    </main>
  );
}
