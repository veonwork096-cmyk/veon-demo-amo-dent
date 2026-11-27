// Call menu (branch list), burger menu, header theme and the mobile bottom bar.
// Without JS: call buttons are anchors to #viddilennia, the menu stays hidden, nothing else changes.
const menu = document.getElementById("call-menu");
const triggers = document.querySelectorAll<HTMLAnchorElement>("[data-call-trigger]");
let lastTrigger: HTMLElement | null = null;
let closeTimer = 0;

function openMenu(trigger: HTMLElement) {
  if (!menu) return;
  window.clearTimeout(closeTimer);
  lastTrigger = trigger;
  const fromBottom = !!trigger.closest("[data-bottombar]");
  menu.classList.toggle("callmenu--bottom", fromBottom);
  menu.hidden = false;
  triggers.forEach((t) => t.setAttribute("aria-expanded", t === trigger ? "true" : "false"));
  requestAnimationFrame(() => {
    menu.classList.add("is-open");
    menu.querySelector<HTMLElement>(".callmenu__link")?.focus();
  });
}

function closeMenu(returnFocus = true) {
  if (!menu || menu.hidden) return;
  menu.classList.remove("is-open");
  triggers.forEach((t) => t.setAttribute("aria-expanded", "false"));
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  closeTimer = window.setTimeout(() => { menu.hidden = true; }, reduce ? 0 : 200);
  if (returnFocus) lastTrigger?.focus();
}

triggers.forEach((t) => {
  t.setAttribute("role", "button");
  t.setAttribute("aria-haspopup", "dialog");
  t.setAttribute("aria-controls", "call-menu");
  t.setAttribute("aria-expanded", "false");
  t.addEventListener("click", (e) => {
    e.preventDefault();
    if (menu && !menu.hidden && lastTrigger === t) closeMenu();
    else openMenu(t);
  });
  t.addEventListener("keydown", (e) => {
    if (e.key === " ") { e.preventDefault(); t.click(); }
  });
});

menu?.querySelector("[data-call-close]")?.addEventListener("click", () => closeMenu());
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") { closeMenu(); closeNav(true); }
});
document.addEventListener("click", (e) => {
  const target = e.target as Node;
  if (menu && !menu.hidden && !menu.contains(target) && !lastTrigger?.contains(target)) closeMenu(false);
});
menu?.addEventListener("focusout", (e) => {
  const next = e.relatedTarget as Node | null;
  if (next && !menu.contains(next) && !lastTrigger?.contains(next)) closeMenu(false);
});

// Burger (mobile)
const burger = document.querySelector<HTMLButtonElement>("[data-burger]");
const nav = document.getElementById("site-nav");
function closeNav(focus = false) {
  if (!burger || burger.getAttribute("aria-expanded") !== "true") return;
  burger.setAttribute("aria-expanded", "false");
  nav?.classList.remove("is-open");
  if (focus) burger.focus();
}
burger?.addEventListener("click", () => {
  const open = burger.getAttribute("aria-expanded") !== "true";
  burger.setAttribute("aria-expanded", String(open));
  nav?.classList.toggle("is-open", open);
  if (open) { closeMenu(false); nav?.querySelector<HTMLElement>("a")?.focus(); }
});
nav?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => closeNav()));

// Header turns light and the bottom bar appears after the first screen.
const header = document.querySelector<HTMLElement>("[data-header]");
const hero = document.getElementById("start");
const bar = document.querySelector<HTMLElement>("[data-bottombar]");
if (hero && "IntersectionObserver" in window) {
  const io = new IntersectionObserver(([e]) => {
    const past = !e.isIntersecting;
    header?.classList.toggle("is-light", past);
    bar?.classList.toggle("is-shown", past);
    if (!past && lastTrigger?.closest("[data-bottombar]")) closeMenu(false);
  }, { rootMargin: "-72px 0px 0px 0px" });
  io.observe(hero);
}
