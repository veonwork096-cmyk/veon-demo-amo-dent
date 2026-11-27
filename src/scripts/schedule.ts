// «Тиждень AmoDent»: open/closed status, today column and the now line, computed in Europe/Kyiv.
// Without JS the page shows the plain schedule text (rendered in HTML); on any error it stays that way.
type Day = [number, number] | null;
interface Data { branches: { id: string; week: Day[] }[]; dayStart: number; dayEnd: number; }

const DAYS_ACC = ["у понеділок", "у вівторок", "у середу", "у четвер", "у п’ятницю", "у суботу", "у неділю"];
const DAYS_LONG = ["понеділок", "вівторок", "середа", "четвер", "п’ятниця", "субота", "неділя"];
const WEEKDAY: Record<string, number> = { Mon: 0, Tue: 1, Wed: 2, Thu: 3, Fri: 4, Sat: 5, Sun: 6 };

const fmt = (m: number) => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`;

export function kyivNow(date = new Date()): { day: number; min: number } {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/Kyiv", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date);
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? "";
  return { day: WEEKDAY[get("weekday")] ?? 0, min: Number(get("hour")) * 60 + Number(get("minute")) };
}

export function statusOf(week: Day[], day: number, min: number): { open: boolean; text: string } {
  const today = week[day];
  if (today && min >= today[0] && min < today[1]) return { open: true, text: `Відчинено до ${fmt(today[1])}` };
  if (today && min < today[0]) return { open: false, text: `Зачинено, відкриється сьогодні о ${fmt(today[0])}` };
  for (let k = 1; k <= 7; k++) {
    const d = (day + k) % 7;
    const w = week[d];
    if (w) return { open: false, text: `Зачинено, відкриється ${k === 1 ? "завтра" : DAYS_ACC[d]} о ${fmt(w[0])}` };
  }
  return { open: false, text: "Зачинено" };
}

function run() {
  const el = document.getElementById("branch-data");
  if (!el?.textContent) throw new Error("no data");
  const data = JSON.parse(el.textContent) as Data;
  const { day, min } = kyivNow();
  const span = data.dayEnd - data.dayStart;
  const inDay = Math.min(1, Math.max(0, (min - data.dayStart) / span));
  const root = document.documentElement;

  for (const b of data.branches) {
    const s = statusOf(b.week, day, min);
    document.querySelectorAll<HTMLElement>(`[data-status="${b.id}"]`).forEach((n) => {
      n.textContent = s.text;
      n.dataset.state = s.open ? "open" : "closed";
    });
    const t = b.week[day];
    document.querySelectorAll<HTMLElement>(`[data-today="${b.id}"]`).forEach((n) => {
      if (t) {
        n.style.setProperty("--s", String((t[0] - data.dayStart) / span));
        n.style.setProperty("--l", String((t[1] - t[0]) / span));
        n.dataset.hours = `Сьогодні ${fmt(t[0])}–${fmt(t[1])}`;
      } else {
        n.dataset.closed = "";
        n.dataset.hours = "Сьогодні вихідний";
      }
    });
  }

  document.querySelectorAll<HTMLElement>(`[data-day="${day}"]`).forEach((n) => n.classList.add("is-today"));
  const label = document.querySelector<HTMLElement>("[data-today-label]");
  if (label) label.textContent = `Сьогодні, ${DAYS_LONG[day]}`;
  const nowLabel = document.querySelector<HTMLElement>("[data-now-label]");
  if (nowLabel) nowLabel.textContent = `зараз ${fmt(min)}`;

  const weekPos = (day + inDay) / 7;
  const lines = document.querySelectorAll<HTMLElement>("[data-now]");
  lines.forEach((n) => n.style.setProperty("--to", String(n.dataset.now === "day" ? inDay : weekPos)));
  root.classList.add("has-time");

  // Draw: hero immediately, mini weeks when they scroll into view.
  const board = document.querySelector<HTMLElement>("[data-board]");
  requestAnimationFrame(() => requestAnimationFrame(() => board?.classList.add("is-drawn")));
  const minis = document.querySelectorAll<HTMLElement>(".week--mini");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { e.target.classList.add("is-drawn"); io.unobserve(e.target); }
    }, { threshold: 0.4 });
    minis.forEach((m) => io.observe(m));
  } else minis.forEach((m) => m.classList.add("is-drawn"));
}

try {
  run();
} catch {
  // Keep the static schedule text and show the bars as they are.
  document.querySelectorAll("[data-board], .week--mini").forEach((n) => n.classList.add("is-drawn"));
}
