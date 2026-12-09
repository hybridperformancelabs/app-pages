/* =====================================================================
   LAUNCH SETTINGS – the only place to change on launch day
   (see docs/marketing-checklist.md in the app repository).
   LAUNCHED false → buttons show "Coming soon" / "Bald verfügbar" and are disabled.
   LAUNCHED true  → buttons open the App Store page with campaign parameters:
     pt = provider token (App Store Connect › Analytics › Acquisition › Campaigns),
     ct = campaign name, set per button with data-ct (e.g. "website-hero").
   App Store Connect then shows which button brings downloads – no web tracking.
   ===================================================================== */
const LAUNCHED = false;
const APP_STORE_ID = "6838789499";
const PROVIDER_TOKEN = ""; // e.g. "123456789" – leave empty if unknown

function storeURL(campaign) {
  const params = new URLSearchParams();
  if (PROVIDER_TOKEN) params.set("pt", PROVIDER_TOKEN);
  if (PROVIDER_TOKEN && campaign) params.set("ct", campaign);
  params.set("mt", "8"); // 8 = iOS apps
  return "https://apps.apple.com/app/id" + APP_STORE_ID + "?" + params.toString();
}

/* All visible texts live in index.html (EN) and de/index.html (DE).
   This file only holds the few behaviours below. */
const LANG = document.documentElement.lang.startsWith("de") ? "de" : "en";
const UI = {
  en: { soon: "Coming soon", mixNone: "Pick at least one sport to see how Hytrion builds your plan.",
    mixPre: "Your individual mix: ", mixPost: ". Hytrion schedules workouts, recovery days and muscle groups around the sports you choose." },
  de: { soon: "Bald verfügbar", mixNone: "Wähle mindestens eine Sportart, um zu sehen, wie Hytrion deinen Plan baut.",
    mixPre: "Dein individueller Mix: ", mixPost: ". Hytrion plant deine Workouts, Erholungstage und Muskelgruppen um deine ausgewählten Sportarten herum." }
}[LANG];

/* Language: save/read safely (localStorage can fail in private mode). */
function save(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
function load(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }

/* Local/preview servers without folder index pages: link to index.html directly. */
const FILE_LINKS = location.pathname.endsWith("index.html");
const dePath = FILE_LINKS ? "de/index.html" : "de/";

/* First visit to the English page with a German browser → go to /de/ once. */
if (LANG === "en" && !load("hytrion-lang") && !load("hytrion-redirected") &&
    (navigator.language || "").toLowerCase().startsWith("de")) {
  save("hytrion-redirected", "1");
  location.replace(dePath);
}

/* App Store buttons: official badge if the file exists, text as fallback. */
function setupStore() {
  document.querySelectorAll("[data-store]").forEach(a => {
    const text = a.querySelector(".store-text");
    if (!LAUNCHED) {
      a.removeAttribute("href"); a.setAttribute("aria-disabled", "true"); a.setAttribute("role", "link");
      if (text) text.textContent = UI.soon;
      return;
    }
    a.href = storeURL(a.dataset.ct);
    const img = new Image();
    img.className = "badge-img"; img.alt = text ? text.textContent : "App Store"; img.height = 40;
    img.onload = () => { a.textContent = ""; a.appendChild(img); a.classList.add("has-badge"); };
    img.src = a.dataset.badge;
  });
}

/* Sports picker: visitor taps their sports, the sentence below adapts. */
function updateMix() {
  const picked = [...document.querySelectorAll("[data-sport][aria-pressed='true']")].map(b => b.textContent.trim());
  const out = document.getElementById("mix-result");
  if (out) out.textContent = picked.length ? UI.mixPre + picked.join(" + ") + UI.mixPost : UI.mixNone;
}

/* Fade-in on scroll */
function observeReveals() {
  if (!("IntersectionObserver" in window)) { document.querySelectorAll(".reveal").forEach(e => e.classList.add("visible")); return; }
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } }), { threshold: 0.12 });
  document.querySelectorAll(".reveal").forEach(e => io.observe(e));
}

document.documentElement.classList.add("js");
document.addEventListener("DOMContentLoaded", () => {
  setupStore();
  updateMix();
  observeReveals();
  document.querySelectorAll("[data-sport]").forEach(b => b.addEventListener("click", () => {
    b.setAttribute("aria-pressed", String(b.getAttribute("aria-pressed") !== "true")); updateMix();
  }));
  if (FILE_LINKS) document.querySelectorAll(".lang a[data-lang]").forEach(a => {
    const h = a.getAttribute("href"); if (h.endsWith("/")) a.setAttribute("href", h + "index.html");
  });
  document.querySelectorAll(".lang a[data-lang]").forEach(a => a.addEventListener("click", () => save("hytrion-lang", a.dataset.lang)));
});
