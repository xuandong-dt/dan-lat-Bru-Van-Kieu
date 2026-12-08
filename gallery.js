/* Phòng trưng bày 3D: nhà sàn, 8 bục đặt đồ đan, thanh bước, thẻ thông tin, bản đồ thu nhỏ.
   Ảnh/video lấy từ data.json (mục "san-pham"), gắn vào bục theo ô "Nhóm" trùng tên sản phẩm. */
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const { esc, view } = window.Media;
const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/gi, "d").toLowerCase().replace(/[^a-z0-9]/g, "");

const STATIONS = [
  { id: "intro", name: "Giới thiệu", title: "Phòng trưng bày đan lát Bru-Vân Kiều", text: "Gian nhà sàn này bày tám món đồ đan quen thuộc của đồng bào Bru-Vân Kiều. Bấm Tiếp theo để đi lần lượt, bấm vào từng bục hoặc chấm trên bản đồ để đến thẳng món đồ. Kéo chuột (hoặc vuốt) để xoay quanh hiện vật.", note: "Mô hình 3D chỉ mô phỏng dáng chung. Ảnh và video thật nằm trong thẻ của từng món." },
  { name: "A chọi", sub: "Gùi đeo vai", model: "achoi", text: "Gùi thân trụ, thành thẳng và cao, đáy thấp. Đế làm bằng mây, đan hình hoa thị; thân đan bằng nan cật cây lùng theo kiểu lóng mốt kết hợp lóng tư. Đan xong, gùi được hơ trên bếp lửa cho bền. Dùng khi thu hoạch lúa, đựng măng, rau rừng." },
  { name: "Sang", sub: "Gùi bốn chân", model: "sang", text: "Thân chia ba đoạn đều nhau: đoạn trên và đoạn dưới đan lóng mốt khít, đoạn giữa đan mắt cáo. Nẹp dọc chạy từ miệng xuống bốn góc đáy làm thành bốn chân. Dùng chở củi, ngô, sắn, gùi nước đựng trong vỏ bầu khô." },
  { name: "A dăng", sub: "Gùi nhỏ", model: "adang", text: "Loại gùi nhỏ, gọn và nhẹ, dùng mang những thứ lặt vặt." },
  { name: "Pa điền xang", sub: "Mâm mây", model: "mam", text: "Mâm đan bằng mây để dọn cơm. Đan một chiếc mất nhiều ngày, chưa kể thời gian vào rừng lấy mây. Kiểu đan chữ V khó nhất nhưng làm mâm chắc hơn." },
  { name: "Ưk khău", sub: "Đồ đựng xôi", model: "xoi", text: "Giỏ đan có nắp để đựng xôi, giữ cơm dẻo và ấm." },
  { name: "A đư", sub: "Bao đựng dao", model: "adu", text: "Bao đan để đựng dao, mang theo khi vào rừng." },
  { name: "Tà ving", sub: "Sàng", model: "taving", text: "Sàng đan mặt phẳng, dùng sàng gạo, phơi nông sản." },
  { name: "A điền", sub: "Hộp đựng cơm đi rừng", model: "hop", text: "Hộp đan có nắp, đựng cơm mang theo khi lên rẫy, vào rừng." },
  { id: "end", name: "Kết luận", title: "Giữ lấy nghề đan", text: "Mỗi món đồ là kinh nghiệm chọn mây, vót nan, đan đế của nhiều thế hệ. Khi đồ nhựa thay dần đồ đan, việc ghi lại và giới thiệu những món đồ này là một cách để nghề còn được nhớ đến." }
];
/* Chữ của từng bước lấy từ data.json (sửa ở trang quản lý); mô hình 3D giữ cố định theo thứ tự */
const applyText = list => { if (!Array.isArray(list)) return; STATIONS.forEach((s, i) => { const c = list[i]; if (!c) return; ["name", "sub", "title", "text", "note"].forEach(k => { if (c[k] !== undefined) s[k] = c[k]; }); }); };
const PRODUCTS = STATIONS.filter(s => s.model);
PRODUCTS.forEach((s, i) => { const side = i % 2 ? 1 : -1; s.pos = new THREE.Vector3(side * 3.3, 0, 9 - Math.floor(i / 2) * 6); s.side = side; });

let started = false;
export async function start(root) {
  if (started) return; started = true;
  const site = await (window.SiteData || Promise.resolve(null));
  if (site) applyText(site.content && site.content.stations);
  root.innerHTML = `
    <div class="stage">
      <canvas id="g3d" aria-label="Phòng trưng bày 3D"></canvas>
      <div class="mini glass" aria-label="Bản đồ"><b>Sơ đồ gian nhà</b><svg id="mini" viewBox="-6 -14 12 28"></svg></div>
      <aside class="info glass" id="info"></aside>
      <nav class="stepper glass" aria-label="Các bước tham quan">
        <button class="btn small" id="prev" aria-label="Trước">‹ Trước</button>
        <div class="steps3" id="steps3"></div>
        <button class="btn small" id="next" aria-label="Tiếp theo">Tiếp theo ›</button>
      </nav>
      <div class="loading" id="gload">Đang dựng gian nhà…</div>
    </div>`;
  const canvas = root.querySelector("#g3d");
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true }); } catch (e) { return fallback(root); }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color("#1c120b");
  scene.fog = new THREE.Fog("#1c120b", 18, 40);
  const camera = new THREE.PerspectiveCamera(50, 1, 0.1, 100);
  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true; controls.enablePan = false;
  controls.minDistance = 1.6; controls.maxDistance = 9; controls.maxPolarAngle = Math.PI * 0.49;

  /* Ánh sáng ấm như bếp lửa trong nhà sàn */
  scene.add(new THREE.HemisphereLight("#ffe2b0", "#3a2414", 0.9));
  const sun = new THREE.DirectionalLight("#ffd59a", 1.2); sun.position.set(-6, 10, 6); scene.add(sun);
  const spot = new THREE.SpotLight("#ffe6b8", 32, 12, Math.PI / 7, 0.5, 1.6); scene.add(spot, spot.target);

  /* Kết cấu vẽ bằng canvas */
  const tex = (draw, rx = 1, ry = 1, size = 256) => {
    const c = document.createElement("canvas"); c.width = c.height = size; draw(c.getContext("2d"), size);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(rx, ry); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
  };
  const weave = (kind, rx, ry, a = "#d39b42", b = "#8e5a1e") => tex((g, S) => {
    const n = 16, c = S / n;
    if (kind === "hex") { g.clearRect(0, 0, S, S); g.strokeStyle = a; g.lineWidth = c * 0.7; for (let x = -S; x < 2 * S; x += c * 2) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + S, S); g.moveTo(x + S, 0); g.lineTo(x, S); g.stroke(); } for (let y = c; y < S; y += c * 4) { g.beginPath(); g.moveTo(0, y); g.lineTo(S, y); g.stroke(); } return; }
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
      const on = kind === "mot" ? (i + j) % 2 == 0 : kind === "v" ? ((Math.abs(i - n / 2) + j) % 4) < 2 : ((i + j) % 4) < 2;
      g.fillStyle = on ? a : b; g.fillRect(i * c, j * c, c, c);
      g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(i * c, j * c + c - 2, c, 2);
    }
  }, rx, ry);
  const wood = tex((g, S) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? "#6b4223" : "#5c381d"; g.fillRect(0, i * S / 8, S, S / 8); g.fillStyle = "rgba(0,0,0,.35)"; g.fillRect(0, i * S / 8, S, 2); } }, 6, 14);
  const bamboo = tex((g, S) => { for (let i = 0; i < 16; i++) { g.fillStyle = i % 2 ? "#a77a3c" : "#94672f"; g.fillRect(i * S / 16, 0, S / 16, S); g.fillStyle = "rgba(0,0,0,.25)"; g.fillRect(i * S / 16, 0, 1.5, S); } g.fillStyle = "rgba(60,30,10,.45)"; for (let y = 30; y < S; y += 90) g.fillRect(0, y, S, 4); }, 8, 2);

  const M = (o) => new THREE.MeshStandardMaterial({ roughness: 0.85, ...o });
  const add = (geo, mat, x = 0, y = 0, z = 0, parent = scene) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); parent.add(m); return m; };

  /* Gian nhà sàn: sàn gỗ, vách tre, kèo mái */
  const floor = add(new THREE.PlaneGeometry(12, 30), M({ map: wood })); floor.rotation.x = -Math.PI / 2;
  const wallM = M({ map: bamboo, side: THREE.DoubleSide });
  [[-6, 0], [6, 0]].forEach(([x]) => { const w = add(new THREE.PlaneGeometry(30, 4.2), wallM, x, 2.1, 0); w.rotation.y = Math.PI / 2; });
  add(new THREE.PlaneGeometry(12, 4.2), wallM, 0, 2.1, -15);
  const beamM = M({ color: "#3b2414" });
  for (let z = -14; z <= 14; z += 4) { const r = add(new THREE.BoxGeometry(12.2, 0.25, 0.25), beamM, 0, 4.1, z); const l = add(new THREE.BoxGeometry(0.2, 3.6, 0.2), beamM, -5.85, 5.6, z); l.rotation.z = -0.95; const rr = add(new THREE.BoxGeometry(0.2, 3.6, 0.2), beamM, 5.85, 5.6, z); rr.rotation.z = 0.95; }
  [-5.8, 5.8].forEach(x => { for (let z = -14; z <= 14; z += 4) add(new THREE.CylinderGeometry(0.16, 0.18, 4.2, 10), beamM, x, 2.1, z); });
  /* Bếp lửa giữa nhà */
  const fire = new THREE.PointLight("#ff8a3a", 6, 7, 1.8); fire.position.set(0, 0.6, 0); scene.add(fire);
  add(new THREE.BoxGeometry(1.4, 0.12, 1.4), M({ color: "#2a1a10" }), 0, 0.06, 0);
  for (let i = 0; i < 5; i++) { const s = add(new THREE.CylinderGeometry(0.05, 0.06, 0.9, 6), M({ color: "#4a2a12" }), 0, 0.2, 0); s.rotation.z = Math.PI / 2; s.rotation.y = i * Math.PI / 5; }
  add(new THREE.SphereGeometry(0.16, 12, 8), new THREE.MeshBasicMaterial({ color: "#ffb347" }), 0, 0.25, 0);

  /* Mô hình đồ đan */
  const shadowTex = tex((g, S) => { const r = g.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2); r.addColorStop(0, "rgba(0,0,0,.6)"); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, S, S); });
  const rim = (r, y, p, t = 0.025, col = "#c58a35") => { const m = add(new THREE.TorusGeometry(r, t, 8, 40), M({ color: col }), 0, y, 0, p); m.rotation.x = Math.PI / 2; };
  const lathe = (pts, mat, p) => add(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x, y)), 40), mat, 0, 0, 0, p);
  const strap = (p, h, r) => { const c = new THREE.CatmullRomCurve3([new THREE.Vector3(-r * 0.6, h, -r), new THREE.Vector3(-r * 0.5, h * 0.55, -r - 0.18), new THREE.Vector3(-r * 0.4, h * 0.15, -r * 0.9)]); [1, -1].forEach(s => { const g = new THREE.TubeGeometry(c, 20, 0.02, 6); const m = add(g, M({ color: "#5a3416" }), 0, 0, 0, p); m.scale.x = s; }); };
  const MODELS = {
    achoi(p) { lathe([[0, 0.06], [0.3, 0.06], [0.33, 0.12], [0.36, 1.0]], M({ map: weave("tu", 8, 5), side: THREE.DoubleSide }), p); rim(0.36, 1.0, p, 0.03); rim(0.31, 0.08, p, 0.03, "#7a4a1c"); [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(([a, b]) => add(new THREE.CylinderGeometry(0.025, 0.025, 0.08, 6), M({ color: "#5a3416" }), a * 0.2, 0.03, b * 0.2, p)); strap(p, 0.95, 0.34); },
    adang(p) { const g = new THREE.Group(); MODELS.achoi(g); g.scale.setScalar(0.62); p.add(g); },
    sang(p) { const a = M({ map: weave("mot", 8, 2), side: THREE.DoubleSide }); add(new THREE.CylinderGeometry(0.32, 0.3, 0.33, 40, 1, true), a, 0, 0.32, 0, p); add(new THREE.CylinderGeometry(0.33, 0.32, 0.33, 40, 1, true), M({ map: weave("hex", 8, 2), transparent: true, alphaTest: 0.3, side: THREE.DoubleSide }), 0, 0.65, 0, p); add(new THREE.CylinderGeometry(0.34, 0.33, 0.33, 40, 1, true), a, 0, 0.98, 0, p); add(new THREE.CircleGeometry(0.3, 30), M({ color: "#8e5a1e" }), 0, 0.16, 0, p).rotation.x = -Math.PI / 2; rim(0.34, 1.15, p, 0.03); [0, 1, 2, 3].forEach(i => { const an = i * Math.PI / 2 + Math.PI / 4; add(new THREE.CylinderGeometry(0.022, 0.022, 1.15, 6), M({ color: "#5a3416" }), Math.cos(an) * 0.33, 0.58, Math.sin(an) * 0.33, p); }); strap(p, 1.1, 0.33); },
    mam(p) { lathe([[0, 0.3], [0.5, 0.3], [0.58, 0.38], [0.6, 0.42]], M({ map: weave("v", 10, 3), side: THREE.DoubleSide }), p); lathe([[0.2, 0], [0.24, 0], [0.18, 0.3]], M({ map: weave("mot", 6, 2), side: THREE.DoubleSide }), p); rim(0.6, 0.42, p, 0.03); rim(0.23, 0.01, p, 0.025, "#7a4a1c"); },
    xoi(p) { lathe([[0, 0], [0.16, 0], [0.24, 0.12], [0.25, 0.32], [0.18, 0.42]], M({ map: weave("mot", 8, 3), side: THREE.DoubleSide }), p); lathe([[0.2, 0.4], [0.17, 0.5], [0.08, 0.58], [0, 0.6]], M({ map: weave("tu", 6, 2), side: THREE.DoubleSide }), p); rim(0.19, 0.42, p, 0.02); },
    adu(p) { const g = new THREE.Group(); lathe([[0, 0], [0.04, 0.02], [0.11, 0.45], [0.12, 0.7]], M({ map: weave("tu", 6, 4), side: THREE.DoubleSide }), g); g.scale.z = 0.45; rim(0.12, 0.7, g, 0.02); add(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 8), M({ color: "#3b2414" }), 0, 0.85, 0, g); g.rotation.z = 0.12; g.position.y = 0.02; p.add(g); },
    taving(p) { const g = new THREE.Group(); lathe([[0, 0.02], [0.5, 0.02], [0.55, 0.09]], M({ map: weave("mot", 14, 14), side: THREE.DoubleSide }), g); rim(0.55, 0.09, g, 0.03); g.rotation.x = -1.15; g.position.set(0, 0.52, 0.1); p.add(g); add(new THREE.BoxGeometry(0.5, 0.05, 0.1), M({ color: "#3b2414" }), 0, 0.03, 0.32, p); },
    hop(p) { const w = M({ map: weave("mot", 6, 3) }); add(new THREE.BoxGeometry(0.5, 0.28, 0.32), w, 0, 0.14, 0, p); add(new THREE.BoxGeometry(0.54, 0.1, 0.36), M({ map: weave("tu", 6, 2) }), 0, 0.31, 0, p); const s = add(new THREE.TorusGeometry(0.2, 0.012, 6, 30, Math.PI), M({ color: "#5a3416" }), 0, 0.36, 0, p); s.rotation.y = Math.PI / 2; }
  };

  const podM = M({ color: "#3d2616", roughness: 0.6 });
  const pickables = [];
  PRODUCTS.forEach(s => {
    const g = new THREE.Group(); g.position.copy(s.pos); scene.add(g);
    add(new THREE.CylinderGeometry(0.75, 0.82, 0.9, 32), podM, 0, 0.45, 0, g);
    add(new THREE.CylinderGeometry(0.78, 0.78, 0.04, 32), M({ color: "#c98a2b" }), 0, 0.92, 0, g);
    const sh = add(new THREE.PlaneGeometry(1.2, 1.2), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }), 0, 0.945, 0, g); sh.rotation.x = -Math.PI / 2;
    const holder = new THREE.Group(); holder.position.y = 0.94; g.add(holder); MODELS[s.model](holder);
    s.obj = holder; g.traverse(o => { if (o.isMesh) { o.userData.st = s; pickables.push(o); } });
  });

  /* Điểm nhìn cho từng bước */
  const look = s => {
    if (s.id === "intro") return { pos: new THREE.Vector3(0, 3.6, 16), tgt: new THREE.Vector3(0, 1, 2) };
    if (s.id === "end") return { pos: new THREE.Vector3(0, 3.4, -13), tgt: new THREE.Vector3(0, 1, 3) };
    return { pos: new THREE.Vector3(s.pos.x - s.side * 2.6, 1.95, s.pos.z + 1.4), tgt: new THREE.Vector3(s.pos.x, 1.35, s.pos.z) };
  };

  /* Bản đồ thu nhỏ */
  const mini = root.querySelector("#mini");
  mini.innerHTML = `<rect x="-6" y="-15" width="12" height="30" rx=".6" fill="rgba(201,138,43,.18)" stroke="#e7bd6a" stroke-width=".15"/><rect x="-.7" y="-.7" width="1.4" height="1.4" fill="#ff8a3a" opacity=".8"/>` +
    PRODUCTS.map((s, i) => `<g class="dot" data-i="${STATIONS.indexOf(s)}" tabindex="0" role="button" aria-label="${esc(s.name)}"><circle cx="${s.pos.x}" cy="${-s.pos.z}" r=".85"/><text x="${s.pos.x}" y="${-s.pos.z + 0.33}" text-anchor="middle">${i + 1}</text></g>`).join("") +
    `<path id="me" d="M0 -.8 L.6 .6 L-.6 .6Z" fill="#fff"/>`;
  const me = mini.querySelector("#me");

  /* Thanh bước */
  const steps = root.querySelector("#steps3");
  steps.innerHTML = STATIONS.map((s, i) => `<button class="st" data-i="${i}"><i>${String(i + 1).padStart(2, "0")}</i>${esc(s.name)}</button>`).join("");

  /* Tư liệu từ data.json */
  let items = [];
  const mediaFor = s => {
    if (s.id === "intro") return [];
    if (s.id === "end") { const known = PRODUCTS.map(p => norm(p.name)); return items.filter(x => !known.includes(norm(x.tag))); }
    return items.filter(x => norm(x.tag) === norm(s.name));
  };
  items = ((site && site.items) || []).filter(x => x.page === "san-pham");

  const info = root.querySelector("#info");
  const viVoice = () => (speechSynthesis?.getVoices?.() || []).find(v => /^vi/i.test(v.lang));
  let cur = 0;
  const renderInfo = () => {
    const s = STATIONS[cur], med = mediaFor(s);
    const canSpeak = "speechSynthesis" in window && !!viVoice();
    info.innerHTML = `<button class="fold" id="fold" aria-expanded="true">Thu gọn</button>
      ${s.sub ? `<span class="tag">${esc(s.sub)}</span>` : ""}<h2>${esc(s.title || s.name)}</h2>
      ${window.Content.paras(s.text)}${s.note ? `<div class="note">${window.Content.paras(s.note)}</div>` : ""}
      ${canSpeak ? `<button class="btn small ghost" id="speak">Nghe thuyết minh</button>` : ""}
      ${s.id === "intro" ? "" : med.length ? med.map(x => `<figure>${view(x)}${window.Media.photos(x)}<figcaption><b>${esc(x.title)}</b>${x.desc ? " " + esc(x.desc) : ""}</figcaption></figure>`).join("") : `<p class="note">${s.id === "end" ? "Chưa có tư liệu nào khác." : "Chưa có ảnh, video cho món này. Thêm ở trang Quản lý tư liệu, ô Nhóm ghi “" + esc(s.name) + "”."}</p>`}`;
    info.scrollTop = 0;
  };
  speechSynthesis?.addEventListener?.("voiceschanged", renderInfo);

  /* Di chuyển camera */
  let tween = null;
  const go = i => {
    cur = (i + STATIONS.length) % STATIONS.length;
    const s = STATIONS[cur], v = look(s);
    tween = { s: performance.now(), p0: camera.position.clone(), t0: controls.target.clone(), p1: v.pos, t1: v.tgt };
    if (s.pos) { spot.position.set(s.pos.x - s.side * 0.5, 4, s.pos.z + 0.5); spot.target.position.set(s.pos.x, 1, s.pos.z); spot.intensity = 32; } else spot.intensity = 0;
    steps.querySelectorAll(".st").forEach((b, k) => { b.classList.toggle("on", k === cur); if (k === cur) b.scrollIntoView({ block: "nearest", inline: "center", behavior: "smooth" }); });
    mini.querySelectorAll(".dot").forEach(d => d.classList.toggle("on", +d.dataset.i === cur));
    try { speechSynthesis.cancel(); } catch (e) {}
    renderInfo();
  };
  root.querySelector("#prev").onclick = () => go(cur - 1);
  root.querySelector("#next").onclick = () => go(cur + 1);
  steps.addEventListener("click", e => { const b = e.target.closest(".st"); if (b) go(+b.dataset.i); });
  mini.addEventListener("click", e => { const d = e.target.closest(".dot"); if (d) go(+d.dataset.i); });
  mini.addEventListener("keydown", e => { const d = e.target.closest(".dot"); if (d && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); go(+d.dataset.i); } });
  info.addEventListener("click", e => {
    if (e.target.id === "fold") { const c = info.classList.toggle("folded"); e.target.textContent = c ? "Mở thẻ" : "Thu gọn"; e.target.setAttribute("aria-expanded", !c); }
    if (e.target.id === "speak") { const s = STATIONS[cur]; const u = new SpeechSynthesisUtterance((s.title || s.name) + ". " + String(s.text || "").replace(/\*\*/g, "")); u.lang = "vi-VN"; u.voice = viVoice(); speechSynthesis.cancel(); speechSynthesis.speak(u); }
    const img = e.target.closest(".media img[data-full], .pgrid img[data-full]");
    if (img) { const lb = document.getElementById("lb"); if (lb) { lb.querySelector("img").src = img.dataset.full; lb.classList.add("on"); } }
  });
  addEventListener("keydown", e => { if (location.hash !== "#san-pham" || /input|textarea|select/i.test(e.target.tagName)) return; if (e.key === "ArrowRight") go(cur + 1); if (e.key === "ArrowLeft") go(cur - 1); });

  /* Bấm vào hiện vật */
  const ray = new THREE.Raycaster(), ptr = new THREE.Vector2(); let down = null;
  canvas.addEventListener("pointerdown", e => down = [e.clientX, e.clientY]);
  canvas.addEventListener("pointerup", e => {
    if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 6) return;
    const r = canvas.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ptr, camera); const hit = ray.intersectObjects(pickables)[0];
    if (hit) go(STATIONS.indexOf(hit.object.userData.st));
  });
  canvas.addEventListener("pointermove", e => { const r = canvas.getBoundingClientRect(); ptr.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1); ray.setFromCamera(ptr, camera); canvas.style.cursor = ray.intersectObjects(pickables).length ? "pointer" : "grab"; });

  /* Vòng vẽ */
  const resize = () => {
    const w = canvas.clientWidth, h = canvas.clientHeight; if (!w || !h) return;
    renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = w / h < 0.8 ? 68 : 50;
    /* Dời tâm khung hình để hiện vật không nằm dưới thẻ thông tin */
    if (w <= 760) camera.setViewOffset(w, h, 0, h * 0.2, w, h); else camera.setViewOffset(w, h, w * 0.16, 0, w, h);
    camera.updateProjectionMatrix();
  };
  const ro = new ResizeObserver(resize); ro.observe(canvas);
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  const clock = new THREE.Clock();
  const v0 = look(STATIONS[0]); camera.position.copy(v0.pos); controls.target.copy(v0.tgt);
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.05), t = clock.elapsedTime;
    if (document.getElementById("p-san-pham").hidden) return;
    if (tween) { const tt = Math.min(1, (performance.now() - tween.s) / (still ? 1 : 1300)); const k = ease(tt); camera.position.lerpVectors(tween.p0, tween.p1, k); controls.target.lerpVectors(tween.t0, tween.t1, k); if (tt >= 1) tween = null; }
    if (!still) { PRODUCTS.forEach(s => { s.obj.rotation.y = STATIONS[cur] === s ? s.obj.rotation.y + dt * 0.35 : s.obj.rotation.y; }); fire.intensity = 6 + Math.sin(t * 9) * 0.8 + Math.sin(t * 23) * 0.5; }
    controls.update();
    me.setAttribute("transform", `translate(${camera.position.x.toFixed(2)} ${(-camera.position.z).toFixed(2)}) rotate(${(Math.atan2(controls.target.x - camera.position.x, controls.target.z - camera.position.z) * 180 / Math.PI).toFixed(0)})`);
    renderer.render(scene, camera);
  });
  root.querySelector("#gload").remove();
  go(0);
}

function fallback(root) {
  root.innerHTML = `<div class="band"><div class="wrap"><div class="msg">Trình duyệt này chưa hiển thị được không gian 3D. Dưới đây là danh sách tư liệu.</div><div class="grid" id="fbgrid" style="margin-top:16px"></div></div></div>`;
  (window.SiteData || Promise.resolve({ items: [] })).then(d => { const it = (d.items || []).filter(x => x.page === "san-pham"); root.querySelector("#fbgrid").innerHTML = it.map(window.Media.card).join(""); });
}

const host = document.getElementById("list-san-pham");
const maybe = () => { if (location.hash === "#san-pham") start(host); };
addEventListener("hashchange", maybe); maybe();
