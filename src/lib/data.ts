import type { L10n, TKey } from "./i18n";

export type Category = "bakery" | "coffee" | "meals";
export type PresetKey = "bakery" | "coffee" | "plov" | "fastfood" | "cake" | "salad";
export type PayMethod = "mbank" | "odengi" | "elcart";
export type OrderStatus = "pending" | "picked";

export interface Venue {
  id: string;
  name: L10n;
  short: string;
  base: { kg: number; revenue: number };
}

export interface Box {
  id: string;
  venueId: string;
  title: L10n;
  desc: L10n;
  area: L10n;
  category: Category;
  halal: boolean;
  oldPrice: number;
  price: number;
  qty: number;
  from: string;
  to: string;
  image: PresetKey;
  createdAt: number;
}

export interface Order {
  id: string;
  code: string;
  boxId: string;
  venueId: string;
  title: L10n;
  area: L10n;
  from: string;
  to: string;
  image: PresetKey;
  qty: number;
  total: number;
  oldTotal: number;
  weightKg: number;
  method: PayMethod;
  status: OrderStatus;
  createdAt: number;
  pickedAt?: number;
}

export interface DemoState {
  boxes: Box[];
  orders: Order[];
}

export const CO2_PER_KG = 2.5;
export const WEIGHT: Record<Category, number> = { bakery: 0.8, coffee: 0.5, meals: 1.1 };

export const VENUES: Venue[] = [
  { id: "sierra", name: { ru: "Sierra Coffee (Манас)", kg: "Sierra Coffee (Манас)" }, short: "Sierra Coffee", base: { kg: 86, revenue: 41200 } },
  { id: "kulikov", name: { ru: "Куликовский (Чуй)", kg: "Куликовский (Чүй)" }, short: "Куликовский", base: { kg: 142, revenue: 58600 } },
  { id: "boorsok", name: { ru: "Пекарня Боорсок", kg: "Боорсок наабайканасы" }, short: "Боорсок", base: { kg: 118, revenue: 33900 } },
  { id: "faiza", name: { ru: "Faiza (Жибек-Жолу)", kg: "Faiza (Жибек-Жолу)" }, short: "Faiza", base: { kg: 97, revenue: 47300 } },
];

export const venueById = (id: string) => VENUES.find((v) => v.id === id) ?? VENUES[0];

export const PRESETS: { key: PresetKey; label: TKey; url: string; emoji: string; from: string; to: string }[] = [
  { key: "bakery", label: "pBakery", emoji: "🥐", from: "#F59E0B", to: "#B45309",
    url: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?auto=format&fit=crop&w=800&q=70" },
  { key: "coffee", label: "pCoffee", emoji: "☕", from: "#A16207", to: "#451A03",
    url: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=800&q=70" },
  { key: "plov", label: "pPlov", emoji: "🍛", from: "#EA580C", to: "#7C2D12",
    url: "https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=800&q=70" },
  { key: "fastfood", label: "pFastfood", emoji: "🍔", from: "#DC2626", to: "#7F1D1D",
    url: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=800&q=70" },
  { key: "cake", label: "pCake", emoji: "🍰", from: "#DB2777", to: "#831843",
    url: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=800&q=70" },
  { key: "salad", label: "pSalad", emoji: "🥗", from: "#16A34A", to: "#14532D",
    url: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?auto=format&fit=crop&w=800&q=70" },
];

export const presetByKey = (k: PresetKey) => PRESETS.find((p) => p.key === k) ?? PRESETS[0];

const now = 1765700000000;

export const SEED: DemoState = {
  orders: [],
  boxes: [
    {
      id: "b1", venueId: "boorsok", category: "bakery", halal: true, image: "bakery",
      title: { ru: "Бокс свежей выпечки", kg: "Жаңы бышырылган азыктар бокс" },
      desc: { ru: "Самса с говядиной, горячие боорсоки и тандыр-нан — всё испечено сегодня", kg: "Уй эти кошулган самса, ысык боорсок жана тандыр нан — баары бүгүн бышырылган" },
      area: { ru: "мкр. Джал", kg: "Жал кичи району" },
      oldPrice: 600, price: 250, qty: 6, from: "19:00", to: "21:00", createdAt: now,
    },
    {
      id: "b2", venueId: "sierra", category: "coffee", halal: false, image: "coffee",
      title: { ru: "Кофе + десерт дня", kg: "Кофе + күндүн десерти" },
      desc: { ru: "Капучино или латте и 2 десерта: чизкейк, круассан или маффин", kg: "Капучино же латте жана 2 десерт: чизкейк, круассан же маффин" },
      area: { ru: "Золотой квадрат", kg: "Алтын квадрат" },
      oldPrice: 750, price: 340, qty: 4, from: "20:00", to: "22:00", createdAt: now + 1,
    },
    {
      id: "b3", venueId: "kulikov", category: "bakery", halal: false, image: "cake",
      title: { ru: "Торты и пирожные дня", kg: "Күндүн торттору жана пирожныйлары" },
      desc: { ru: "Набор из 4–5 пирожных или половинка фирменного торта «Наполеон»", kg: "4–5 пирожныйдан турган топтом же фирмалык «Наполеон» тортунун жарымы" },
      area: { ru: "ТЦ Бишкек Парк", kg: "«Бишкек Парк» соода борбору" },
      oldPrice: 900, price: 360, qty: 5, from: "21:00", to: "22:30", createdAt: now + 2,
    },
    {
      id: "b4", venueId: "faiza", category: "meals", halal: true, image: "plov",
      title: { ru: "Плов и лагман на ужин", kg: "Кечки тамакка палоо жана лагман" },
      desc: { ru: "Порция чайханского плова, гуйру-лагман и салат «Ачичук»", kg: "Бир порция чайкана палоосу, гуйру-лагман жана «Ачык-чучук» салаты" },
      area: { ru: "ул. Жибек-Жолу", kg: "Жибек-Жолу көчөсү" },
      oldPrice: 800, price: 360, qty: 3, from: "20:30", to: "22:00", createdAt: now + 3,
    },
    {
      id: "b5", venueId: "sierra", category: "meals", halal: false, image: "salad",
      title: { ru: "Сэндвичи и салаты", kg: "Сэндвичтер жана салаттар" },
      desc: { ru: "2 сэндвича на чиабатте и боул-салат с курицей — приготовлено утром", kg: "Чиабаттадагы 2 сэндвич жана тоок эти кошулган боул-салат — эртең менен даярдалган" },
      area: { ru: "Южные ворота", kg: "Түштүк дарбазасы" },
      oldPrice: 650, price: 290, qty: 2, from: "19:30", to: "21:30", createdAt: now + 4,
    },
  ],
};

export const discount = (b: { oldPrice: number; price: number }) =>
  Math.round((1 - b.price / b.oldPrice) * 100);

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export function makeCode(existing: string[]) {
  let c = "";
  do c = String(Math.floor(1000 + Math.random() * 9000));
  while (existing.includes(c));
  return c;
}
