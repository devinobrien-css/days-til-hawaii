// ---------- Config ----------
// Departure: August 8 of the current year at 00:00 local time.
const DEPART_MONTH = 7; // 0-indexed → August
const DEPART_DAY = 8;

function getDepartureDate() {
  const now = new Date();
  const year = now.getFullYear();
  let target = new Date(year, DEPART_MONTH, DEPART_DAY, 0, 0, 0);
  if (target.getTime() < now.getTime() - 24 * 60 * 60 * 1000) {
    target = new Date(year + 1, DEPART_MONTH, DEPART_DAY, 0, 0, 0);
  }
  return target;
}

const departure = getDepartureDate();
const journeyStart = new Date(departure.getTime() - 120 * 24 * 60 * 60 * 1000);
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

// Lightweight seeded RNG (avoids Math.random restrictions in some sandboxes).
let seed = new Date().getSeconds() + 1;
function pseudoRandom() {
  seed = (seed * 9301 + 49297) % 233280;
  return seed / 233280;
}
function shuffle(a) {
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(pseudoRandom() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// ---------- Shared photo set ----------
const PHOTOS = [
  { id: "photo-1507876466758-bc54f384809c", cap: "Waikīkī & Diamond Head — Oʻahu" },
  { id: "photo-1542259009477-d625272157b7", cap: "Secret Cove — Maui" },
  { id: "photo-1505852679233-d9fd70aff56d", cap: "Nā Pali Coast — Kauaʻi" },
  { id: "photo-1483168527879-c66136b56105", cap: "Golden hour — Maui" },
  { id: "photo-1545579133-99bb5ab189bd", cap: "Turquoise shallows — Hawaiʻi" },
  { id: "photo-1439405326854-014607f694d7", cap: "Sunset on the water" },
  { id: "photo-1509233725247-49e657c54213", cap: "Palms & open ocean" },
];
const img = (id, w, q = 80) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=${q}`;

// ---------- DOM ----------
const $ = (id) => document.getElementById(id);
const els = {
  days: $("days"), hours: $("hours"), minutes: $("minutes"), seconds: $("seconds"),
  progressFill: $("progressFill"), progressText: $("progressText"),
  tagline: $("tagline"), departDate: $("departDate"),
  caption: $("caption"), celebrate: $("celebrate"),
  fact: $("fact"), factBtn: $("factBtn"),
  meterFill: $("meterFill"), meterLabel: $("meterLabel"), meterBtn: $("meterBtn"),
  memeImg: $("memeImg"), memeBtn: $("memeBtn"),
  checklist: $("checklist"), packProgress: $("packProgress"),
  gallery: $("gallery"), scrollCue: document.querySelector(".scroll-cue"),
  lightbox: $("lightbox"), lightboxImg: $("lightboxImg"),
};

els.departDate.textContent = departure.toLocaleDateString(undefined, {
  month: "long", day: "numeric", year: "numeric",
});

// ---------- Countdown ----------
const prev = { days: null, hours: null, minutes: null, seconds: null };
const pad = (n) => String(n).padStart(2, "0");

function setValue(key, val) {
  const str = key === "days" ? String(val) : pad(val);
  if (prev[key] !== str) {
    els[key].textContent = str;
    els[key].classList.remove("tick");
    void els[key].offsetWidth;
    els[key].classList.add("tick");
    prev[key] = str;
  }
}

let celebrated = false;

function tick() {
  const now = Date.now();
  let diff = departure.getTime() - now;

  if (diff <= 0) {
    ["days", "hours", "minutes", "seconds"].forEach((k) => setValue(k, 0));
    els.progressFill.style.width = "100%";
    els.progressText.textContent = "Wheels down in the islands.";
    if (!celebrated) { celebrated = true; els.celebrate.hidden = false; }
    return;
  }

  const days = Math.floor(diff / 86400000); diff -= days * 86400000;
  const hours = Math.floor(diff / 3600000); diff -= hours * 3600000;
  const minutes = Math.floor(diff / 60000); diff -= minutes * 60000;
  const seconds = Math.floor(diff / 1000);

  setValue("days", days); setValue("hours", hours);
  setValue("minutes", minutes); setValue("seconds", seconds);

  const total = departure.getTime() - journeyStart.getTime();
  const pct = Math.max(0, Math.min(100, ((now - journeyStart.getTime()) / total) * 100));
  els.progressFill.style.width = pct + "%";

  if (days > 60) els.progressText.textContent = "The islands are waiting.";
  else if (days > 30) els.progressText.textContent = "Just over a month to go.";
  else if (days > 7) els.progressText.textContent = "Under a month until departure.";
  else if (days > 1) els.progressText.textContent = "The final days before takeoff.";
  else els.progressText.textContent = "Almost there.";
}

// ---------- Rotating taglines ----------
const taglines = [
  "Where the horizon turns to gold.",
  "Salt air, still water, slow mornings.",
  "The sound of the surf is calling us home.",
  "Somewhere between the tide and the trade winds.",
  "Volcanic cliffs, turquoise shallows, endless sky.",
  "Every sunset here is a quiet ceremony.",
  "The islands do not rush, and neither will we.",
];
let tagIndex = 0;
function rotateTagline() {
  els.tagline.classList.add("swap");
  setTimeout(() => {
    els.tagline.textContent = taglines[tagIndex % taglines.length];
    tagIndex++;
    els.tagline.classList.remove("swap");
  }, 700);
}

// ---------- Photo carousel ----------
const slides = Array.from(document.querySelectorAll(".slide"));
let slideIndex = 0;
function showSlide(i) {
  slides.forEach((s, idx) => s.classList.toggle("active", idx === i));
  els.caption.textContent = PHOTOS[i] ? PHOTOS[i].cap : "";
}
function nextSlide() { slideIndex = (slideIndex + 1) % slides.length; showSlide(slideIndex); }

// ---------- Island facts ----------
const facts = [
  "Hawaiʻi is the only U.S. state made up entirely of islands — 137 of them in all.",
  "It's the only state that grows coffee, vanilla, and cacao commercially.",
  "The Hawaiian alphabet has just 13 letters.",
  "Hawaiʻi is the most remote island chain on Earth, some 2,400 miles from the nearest continent.",
  "Kīlauea, on the Big Island, is one of the world's most active volcanoes.",
  "There is no rabies and no snakes native to the islands.",
  "Waves at Waimea Bay can rise higher than a five-story building in winter.",
  "The Hawaiian green sea turtle — the honu — is a beloved symbol of good luck.",
  "Maui's Road to Hāna has more than 600 curves and 50 one-lane bridges.",
  "Hawaiʻi has its own time zone and never observes daylight saving time.",
  "'Aloha' means both hello and goodbye — and a whole philosophy of love and kindness.",
  "The Big Island is still growing, adding new land every time Kīlauea erupts.",
];
let factOrder = shuffle([...facts.keys()]);
let factPos = 0;
function showFact() {
  els.fact.classList.add("swap");
  setTimeout(() => {
    els.fact.textContent = facts[factOrder[factPos % factOrder.length]];
    factPos++;
    els.fact.classList.remove("swap");
  }, 400);
}

// ---------- Anticipation meter ----------
let anticipation = 20;
const antiMsgs = {
  20: "Tap to raise the anticipation.",
  40: "Starting to feel it now.",
  60: "The suitcase is calling.",
  80: "Practically smelling the plumeria.",
  100: "Maximum aloha. We are so ready.",
};
function raiseAnticipation() {
  anticipation = Math.min(100, anticipation + 10);
  els.meterFill.style.width = anticipation + "%";
  const key = Math.round(anticipation / 20) * 20;
  els.meterLabel.textContent = antiMsgs[key] || antiMsgs[80];
  if (!reduceMotion) sparkle(els.meterBtn);
  if (anticipation >= 100) els.meterBtn.textContent = "Maxed out";
}
function sparkle(anchor) {
  const r = anchor.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  for (let i = 0; i < 10; i++) {
    const s = document.createElement("span");
    s.className = "spark";
    s.style.left = cx + "px";
    s.style.top = cy + "px";
    const ang = (Math.PI * 2 * i) / 10;
    const dist = 40 + pseudoRandom() * 50;
    s.style.setProperty("--sx", Math.cos(ang) * dist + "px");
    s.style.setProperty("--sy", (Math.sin(ang) * dist - 20) + "px");
    document.body.appendChild(s);
    setTimeout(() => s.remove(), 1000);
  }
}

// ---------- Beach memes ----------
// Generated on the fly by memegen.link — "template/top/bottom" (evergreen captions).
const MEMES = [
  "drake/Working_through_summer/Counting_down_to_Hawaii",
  "db/A_beach_in_Hawaii/Me/My_responsibilities",
  "fine/Me_pretending/I_dont_need_this_vacation",
  "success/Booked_Hawaii/The_countdown_is_ON",
  "cmm/The_beach_is_always_the_answer",
  "ds/Check_the_countdown/Actually_do_my_work",
  "leo/When_the_countdown/hits_single_digits",
  "gru/Plan_a_Hawaii_trip/Build_a_countdown_site/Refresh_it_hourly/Refresh_it_hourly",
  "rollsafe/You_cant_miss_work/if_work_cant_find_you_in_Hawaii",
  "buzz/Sunscreen/sunscreen_everywhere",
  "money/Flights_to_Hawaii/shut_up_and_take_my_money",
  "fry/Not_sure_if_excited/or_just_cant_focus_at_work",
  "oprah/You_get_a_mai_tai/and_YOU_get_a_mai_tai",
  "grumpycat/They_said_just_relax/I_said_make_me",
  "yodawg/Yo_dawg_I_heard_you_like_beaches/so_heres_an_island_of_them",
  "spongebob/Vacation_mode/activated",
  "sohappy/When_someone_says/the_beach_is_overrated",
  "slap/My_alarm_clock/on_the_first_morning_in_Hawaii",
  "saltbae/Sprinkling_on_the/reef_safe_sunscreen",
  "kombucha/A_weekend_staycation/A_week_in_Hawaii",
  "khaby-lame/Why_complicate_your_life/just_go_to_Hawaii",
  "michael-scott/No_vacation_until_August/NO_GOD_NO_PLEASE_NO",
  "woman-cat/My_bank_account/Me_booking_Hawaii_anyway",
  "stonks/Booked_the_flights_on_sale/Vacation_stonks",
  // Custom background memes: { path, bg } — memegen renders our text over any image.
  { path: "custom/Me_the_second_someone/says_the_word_Hawaii",
    bg: "https://cdn.shopify.com/s/files/1/0273/8080/9781/files/Green_Screen_kanye-0.jpg?v=1744632058" },
];
const memeUrl = (p) => {
  if (typeof p === "object") {
    return `https://api.memegen.link/images/${p.path}.png?background=${encodeURIComponent(p.bg)}&width=600`;
  }
  return `https://api.memegen.link/images/${p}.png?width=600`;
};
let memeOrder = shuffle([...MEMES.keys()]);
let memePos = 0;
function showMeme() {
  els.memeBtn.disabled = true;
  els.memeImg.classList.add("swap");
  const path = MEMES[memeOrder[memePos % memeOrder.length]];
  memePos++;
  const next = new Image();
  const done = () => { els.memeBtn.disabled = false; els.memeImg.classList.remove("swap"); };
  next.onload = () => { els.memeImg.src = next.src; done(); };
  next.onerror = done;
  next.src = memeUrl(path);
}

// ---------- Packing checklist ----------
const packItems = [
  "Passport & IDs", "Reef-safe sunscreen", "Swimsuits", "Snorkel gear",
  "Sunglasses", "Light rain layer", "Sandals", "Camera",
  "Good book", "Chargers & adapters", "Aloha shirt", "Reusable water bottle",
];
const PACK_KEY = "hawaii-packing-v1";
let packState = loadPack();
function loadPack() {
  try { return JSON.parse(localStorage.getItem(PACK_KEY)) || {}; }
  catch { return {}; }
}
function savePack() {
  try { localStorage.setItem(PACK_KEY, JSON.stringify(packState)); } catch (e) { /* ignore */ }
}
function buildChecklist() {
  els.checklist.innerHTML = "";
  packItems.forEach((item, i) => {
    const id = "pack-" + i;
    const label = document.createElement("label");
    label.className = "check";
    label.innerHTML =
      `<input type="checkbox" id="${id}" ${packState[i] ? "checked" : ""}/>` +
      `<span class="box" aria-hidden="true"></span>` +
      `<span class="txt">${item}</span>`;
    label.querySelector("input").addEventListener("change", (e) => {
      packState[i] = e.target.checked;
      savePack();
      updatePackProgress();
    });
    els.checklist.appendChild(label);
  });
  updatePackProgress();
}
function updatePackProgress() {
  const done = packItems.filter((_, i) => packState[i]).length;
  els.packProgress.textContent =
    done === packItems.length
      ? "All packed — bring on the beach"
      : `${done} of ${packItems.length} packed`;
}

// ---------- Gallery + lightbox ----------
function buildGallery() {
  PHOTOS.forEach((p) => {
    const tile = document.createElement("div");
    tile.className = "tile";
    tile.dataset.caption = p.cap;
    const inner = document.createElement("span");
    inner.style.backgroundImage = `url("${img(p.id, 700)}")`;
    tile.appendChild(inner);
    tile.addEventListener("click", () => openLightbox(p));
    els.gallery.appendChild(tile);
  });
}
function openLightbox(p) {
  els.lightboxImg.src = img(p.id, 1600);
  els.lightboxImg.alt = p.cap;
  els.lightbox.hidden = false;
}
els.lightbox.addEventListener("click", () => { els.lightbox.hidden = true; });
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") els.lightbox.hidden = true;
});

// ---------- Scroll cue ----------
function onScroll() {
  const past = window.scrollY > window.innerHeight * 0.35;
  els.scrollCue.classList.toggle("hide", past);
  els.caption.classList.toggle("show", !past);
}

// ---------- Init ----------
tick();
setInterval(tick, 1000);

els.tagline.textContent = taglines[tagIndex++];
setInterval(rotateTagline, 6500);

showSlide(0);
els.caption.classList.add("show");
if (!reduceMotion) setInterval(nextSlide, 7000);

showFact();
els.factBtn.addEventListener("click", showFact);

els.meterFill.style.width = anticipation + "%";
els.meterBtn.addEventListener("click", raiseAnticipation);

showMeme();
els.memeBtn.addEventListener("click", showMeme);

buildChecklist();
buildGallery();

window.addEventListener("scroll", onScroll, { passive: true });
onScroll();
