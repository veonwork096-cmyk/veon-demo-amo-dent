// Facts only from veon/client.json (company.contacts, socials, C-004, C-005, C-010, C-011) and ux/demo-home.md.
// Not shown as fact: вул. Минайська, 54 and вул. Східна, 2 (unconfirmed).

/** Hours per weekday, Monday = 0 … Sunday = 6; null = closed. Minutes from midnight. */
export type Day = readonly [open: number, close: number] | null;

export interface Branch {
  id: string;
  street: string;
  house: string;
  addressLine: string;
  district?: string;
  phone: string;
  phoneDisplay: string;
  scheduleText: string;
  week: readonly Day[];
  mapUrl: string;
  /** Google rating from the stomatology.in.ua catalogue (C-010), if known. */
  google?: string;
}

const h = (n: number) => n * 60;
const weekday: Day = [h(9), h(18)];
const saturday: Day = [h(9), h(14)];
const market: Day = [h(9), h(16)];

export const branches: readonly Branch[] = [
  {
    id: "kapushanska",
    street: "Капушанська",
    house: "145Б",
    addressLine: "вул. Капушанська, 145Б, прим. 1",
    phone: "+380636377166",
    phoneDisplay: "+380 63 637 71 66",
    scheduleText: "Пн–Пт 9:00–18:00, Сб 9:00–14:00",
    week: [weekday, weekday, weekday, weekday, weekday, saturday, null],
    mapUrl: "https://maps.app.goo.gl/geLvHio4ec8Rb8ww6",
    google: "5,0 у Google, понад 50 відгуків",
  },
  {
    id: "onokivska",
    street: "Оноківська",
    house: "16",
    addressLine: "вул. Оноківська, 16, прим. 1",
    district: "Шахта",
    phone: "+380960114614",
    phoneDisplay: "+380 96 011 46 14",
    scheduleText: "Пн–Пт 9:00–18:00, Сб 9:00–14:00",
    week: [weekday, weekday, weekday, weekday, weekday, saturday, null],
    mapUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Ужгород, вул. Оноківська, 16"),
    google: "5,0 у Google, понад 100 відгуків",
  },
  {
    id: "zatyshna",
    street: "Затишна",
    house: "1",
    addressLine: "вул. Затишна, 1, ринок АТП 12107",
    district: "ринок АТП 12107",
    phone: "+380933131441",
    phoneDisplay: "+380 93 313 14 41",
    scheduleText: "Вт–Нд 9:00–16:00",
    week: [null, market, market, market, market, market, market],
    mapUrl: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("Ужгород, вул. Затишна, 1"),
  },
];

export const days = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Нд"] as const;
export const daysLong = ["понеділок", "вівторок", "середа", "четвер", "п’ятниця", "субота", "неділя"] as const;

/** Visible window of one day column in the schedule. */
export const DAY_START = h(8);
export const DAY_END = h(19);

export const instagram = "https://www.instagram.com/amodent.clinic/";
export const facebook = "https://www.facebook.com/amo.dent.2025/";

export const fmt = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;
export const short = (m: number) => `${Math.floor(m / 60)}`;
