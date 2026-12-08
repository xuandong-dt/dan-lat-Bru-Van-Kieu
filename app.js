{
const { esc, card, KIND } = window.Media;

/* Hình minh họa các kiểu đan */
const pats = [
  ["Lóng mốt", "nan lên một, xuống một", (i, j) => (i + j) % 2 == 0],
  ["Lóng tư", "nan chéo, đan bốn nan", (i, j) => ((i + j) % 8) < 4],
  ["Chữ V", "khó đan nhất, giúp đồ bền", (i, j) => ((Math.abs(i - 8) + j) % 8) < 4],
  ["Mắt cáo", "đan thưa, thấy lỗ sáu cạnh", null]
];
const drawWeaves = list => {
  const sw = document.getElementById("sw"); if (!sw) return;
  sw.innerHTML = pats.map(([n, d, f], i) => {
    const c = (list && list[i]) || {}; n = c.name ?? n; d = c.desc ?? d;
    let g = "";
    if (f) { for (let a = 0; a < 17; a++) for (let b = 0; b < 9; b++) g += `<rect x="${a * 12}" y="${b * 12}" width="12" height="12" fill="${f(a, b) ? "#c98a2b" : "#8a5519"}"/>`; }
    else { g = `<rect width="204" height="110" fill="#2a1a0f"/>`; for (let x = -14; x < 220; x += 14) g += `<path d="M${x} 0 L${x + 60} 110 M${x + 60} 0 L${x} 110" stroke="#d9a043" stroke-width="3"/>`; for (let y = 6; y < 110; y += 24) g += `<path d="M0 ${y}H204" stroke="#d9a043" stroke-width="3"/>`; }
    return `<div class="sw"><svg viewBox="0 0 204 108" preserveAspectRatio="xMidYMid slice">${g}</svg><b>${esc(n)}</b><span>${esc(d)}</span></div>`;
  }).join("");
};
drawWeaves(null);

/* Chuyển trang theo #hash */
const pages = ["trang-chu", "san-pham", "bao-ton"];
const show = () => {
  const h = location.hash.slice(1), p = pages.includes(h) ? h : "trang-chu";
  pages.forEach(x => document.getElementById("p-" + x).hidden = x !== p);
  document.querySelectorAll("a.tab").forEach(a => a.dataset.p === p ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  if (pages.includes(h)) window.scrollTo(0, 0);
};
addEventListener("hashchange", show); show();
const navh = () => document.documentElement.style.setProperty("--navh", document.querySelector("nav.top").offsetHeight + "px");
addEventListener("resize", navh); navh();

/* Tư liệu lấy từ data.json */
let items = [], state = "loading";
const filter = { "san-pham": "all", "bao-ton": "all" };
const render = pg => {
  const box = document.getElementById("list-" + pg);
  if (state === "error") { box.innerHTML = `<div class="msg">Chưa đọc được file data.json. Kiểm tra lại nội dung file trên GitHub.</div>`; return; }
  if (state === "loading") return;
  const mine = items.filter(x => x.page === pg);
  if (!mine.length) { box.innerHTML = `<div class="empty">Nhóm đang cập nhật tư liệu cho mục này.</div>`; return; }
  const kinds = [...new Set(mine.map(x => KIND[x.kind] ? x.kind : "other"))];
  const f = filter[pg];
  const shown = mine.filter(x => f === "all" || (KIND[x.kind] ? x.kind : "other") === f);
  const chips = kinds.length > 1 ? `<div class="toolbar">${[["all", "Tất cả (" + mine.length + ")"], ...kinds.map(k => [k, KIND[k]])].map(([k, l]) => `<button class="chip" data-f="${k}" aria-pressed="${f === k}">${esc(l)}</button>`).join("")}</div>` : "";
  box.innerHTML = chips + `<div class="grid">${shown.map(card).join("")}</div>`;
};
const renderAll = () => { render("bao-ton"); };

/* Đọc data.json một lần: phần "content" là chữ trên trang, phần "items" là ảnh/video */
window.SiteData = fetch("data.json", { cache: "no-store" })
  .then(r => { if (!r.ok) throw 0; return r.json(); })
  .then(d => ({ content: window.Content.merge(d.content), items: Array.isArray(d) ? d : (d.items || []), ok: true }))
  .catch(() => ({ content: window.Content.merge(null), items: [], ok: false }));
window.SiteData.then(d => {
  window.Content.apply(d.content); drawWeaves(d.content.weaves);
  items = d.items; state = d.ok ? "ok" : "error"; renderAll();
});

document.addEventListener("click", e => {
  const b = e.target.closest("button.chip");
  if (b) { const pg = b.closest(".page").id.slice(2); filter[pg] = b.dataset.f; render(pg); return; }
  const img = e.target.closest(".media img[data-full], .pgrid img[data-full]");
  if (img) { const lb = document.getElementById("lb"); lb.querySelector("img").src = img.dataset.full; lb.querySelector("img").alt = img.alt; lb.classList.add("on"); lb.querySelector("button").focus(); return; }
  if (e.target.closest("#lb")) document.getElementById("lb").classList.remove("on");
});
addEventListener("keydown", e => { if (e.key === "Escape") document.getElementById("lb").classList.remove("on"); });
}
