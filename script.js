const $ = (id) => document.getElementById(id), table = $("table");
// [picture, name on the front, name is a real place]
const CARDS = [["bali", "Bali, Indonesia", 1], ["cove", "A cove with a waterfall", 0], ["santorini", "Santorini, Greece", 1], ["canada", "A lake after rain", 0], ["raja", "Small green islands", 0], ["boats", "Banana Beach, Thailand", 1], ["lake", "A cold clear lake", 0], ["nusa", "Cliffs at noon", 0], ["yachts", "Boats at anchor", 0], ["roofs", "Blue roofs, white walls", 0], ["autumn", "Autumn by the water", 0]];
const stamps = ["roofs", "bali", "lake", "santorini"];
let layer = 10, on = null;

table.innerHTML = CARDS.map(([p, n], i) => `<div class="card" tabindex="0" role="group" aria-label="Postcard: ${n}" data-i="${i}"><div class="in">
  <div class="f"><img src="img/${p}.webp" alt="" draggable="false"><span>${n}</span></div>
  <div class="b"><textarea maxlength="110" aria-label="Your message" placeholder="Dear you..."></textarea><div><div class="st"><img src="img/${stamps[i % 4]}.webp" alt="" draggable="false"></div><div class="to"><i>To you</i><i></i><i></i></div></div>
  <svg class="mark" viewBox="0 0 100 60" fill="none" stroke="currentColor" stroke-width="3" aria-hidden="true"><circle cx="30" cy="30" r="26"/><circle cx="30" cy="30" r="17"/><path d="M58 16q10-7 20 0t20 0M58 28q10-7 20 0t20 0M58 40q10-7 20 0t20 0"/></svg></div></div></div>`).join("");
const cards = [...table.children], live = () => cards.filter((c) => !c.classList.contains("sent"));
const width = () => Math.min(360, Math.max(190, innerWidth * (innerWidth < 700 ? 0.56 : 0.235)));
const put = (c, x, y, r) => { c.x = x; c.y = y; c.r = r; c.style.setProperty("--x", x + "px"); c.style.setProperty("--y", y + "px"); c.style.setProperty("--r", r + "deg"); };
const rand = (a, b) => a + Math.random() * (b - a);

const pick = (c) => {
  cards.forEach((x) => x.classList.toggle("pick", x === c)); on = c;
  if (c) c.style.zIndex = ++layer;
  $("turn").disabled = $("post").disabled = !c;
  $("turn").textContent = c?.classList.contains("back") ? "See the picture" : "Turn this one over";
};
const flip = (c) => {
  c.classList.toggle("back"); pick(c);
  c.querySelector("textarea").tabIndex = c.classList.contains("back") ? 0 : -1;
  if (c.classList.contains("back")) setTimeout(() => c.querySelector("textarea").focus({ preventScroll: true }), 500);
};
const deal = () => {
  const w = width(), h = w / 1.5, list = live(), cols = innerWidth < 700 ? 2 : 4, rows = Math.ceil(list.length / cols);
  document.body.style.setProperty("--w", w + "px");
  list.forEach((c, n) => {
    const gx = (innerWidth - w) / (cols - 1), gy = Math.max(60, (innerHeight * (innerWidth < 700 ? 0.58 : 0.57) - h) / Math.max(1, rows - 1));
    put(c, (n % cols) * gx + rand(-26, 26), 56 + Math.floor(n / cols) * gy + rand(-22, 22), rand(-15, 15));
    c.style.transitionDelay = n * 35 + "ms"; setTimeout(() => (c.style.transitionDelay = ""), 1300);
  });
};
const tidy = () => {
  const w = width(), list = live(), step = Math.min(w + 14, (innerWidth - w - 32) / Math.max(1, list.length - 1));
  list.forEach((c, n) => { c.classList.remove("back"); put(c, 16 + n * step, innerHeight * 0.24 + Math.abs(n - (list.length - 1) / 2) * 7, (n - (list.length - 1) / 2) * 1.6); c.style.zIndex = ++layer; });
  pick(null);
};

// Move with mouse, finger or arrow keys
cards.forEach((c) => {
  c.querySelector("textarea").tabIndex = -1;
  c.onpointerdown = (e) => {
    pick(c); if (e.target.closest("textarea")) return;
    const sx = e.clientX, sy = e.clientY, x = c.x, y = c.y; let far = 0, last = sx, spin = 0;
    c.setPointerCapture(e.pointerId); c.classList.add("drag");
    c.onpointermove = (m) => { far = Math.max(far, Math.hypot(m.clientX - sx, m.clientY - sy)); spin = spin * 0.8 + (m.clientX - last) * 0.25; last = m.clientX; put(c, x + m.clientX - sx, y + m.clientY - sy, c.r); c.style.setProperty("--r", c.r + Math.max(-18, Math.min(18, spin)) + "deg"); };
    c.onpointerup = c.onpointercancel = () => {
      c.classList.remove("drag"); c.onpointermove = c.onpointerup = c.onpointercancel = null;
      if (far < 6) return flip(c);
      put(c, Math.max(-c.offsetWidth / 2, Math.min(innerWidth - c.offsetWidth / 2, c.x)), Math.max(-20, Math.min(innerHeight - c.offsetHeight * 0.7, c.y)), c.r + spin * 0.5);
      const b = $("box").getBoundingClientRect(), r = c.getBoundingClientRect();
      if (r.right > b.left + 30 && r.top < b.bottom - 50 && r.left < b.right) post(c);
    };
  };
  c.onfocus = () => pick(c);
  c.onkeydown = (e) => {
    if (e.target !== c) { if (e.key === "Escape") { flip(c); c.focus(); } return; }
    const d = { ArrowLeft: [-30, 0], ArrowRight: [30, 0], ArrowUp: [0, -30], ArrowDown: [0, 30] }[e.key];
    if (d) { e.preventDefault(); put(c, c.x + d[0], c.y + d[1], c.r); }
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); flip(c); }
  };
});

let posted = 0;
const post = (c) => {
  if (!c || c.classList.contains("sent")) return;
  const b = $("box").getBoundingClientRect(), blank = !c.querySelector("textarea").value.trim();
  c.classList.add("sent", "back"); c.classList.remove("pick"); pick(null); c.style.zIndex = 940; c.tabIndex = -1; c.querySelector("textarea").tabIndex = -1;
  setTimeout(() => { put(c, b.left + b.width / 2 - c.offsetWidth / 2, -c.offsetHeight * 0.55, 90); }, 700);
  setTimeout(() => { put(c, c.x, -c.offsetHeight * 1.8, 90); $("box").classList.remove("hit"); void $("box").offsetWidth; $("box").classList.add("hit"); }, 1350);
  setTimeout(() => { c.style.display = "none"; }, 2100);
  posted++;
  $("help").textContent = $("say").textContent = live().length ? `${posted} posted${blank ? ", with nothing written on it. They'll guess." : "."}` : "All gone. Throw them again for a new set.";
};
$("turn").onclick = () => on && flip(on);
$("post").onclick = () => post(on);
$("tidy").onclick = tidy;
$("throw").onclick = () => {
  if (!live().length || posted) { cards.forEach((c) => { c.classList.remove("sent", "back"); c.style.display = ""; c.tabIndex = 0; c.querySelector("textarea").value = ""; }); posted = 0; $("help").textContent = "Move the cards around. Turn one over and write on it."; }
  pick(null); deal();
};
cards.forEach((c) => put(c, innerWidth / 2, -500, 60)); document.body.style.setProperty("--w", width() + "px");
void table.offsetWidth; requestAnimationFrame(deal); pick(null);
let was = innerWidth; addEventListener("resize", () => { if (innerWidth !== was) { was = innerWidth; deal(); } });
