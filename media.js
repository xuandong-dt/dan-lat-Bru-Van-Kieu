/* Biến một đường link thành phần hiển thị: video YouTube, video/ảnh Google Drive,
   ảnh trực tiếp (kể cả "địa chỉ hình ảnh" sao chép từ Google Photos), hoặc thẻ mở album. */
window.Media = (() => {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const ok = u => /^https:\/\//i.test(String(u || "").trim());
  const yt = u => { const m = String(u).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/))([\w-]{11})/); return m ? m[1] : null; };
  const drive = u => { const m = String(u).match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=|thumbnail\?(?:.*&)?id=)([\w-]{20,})/); return m ? m[1] : null; };
  const isImg = u => /googleusercontent\.com\//i.test(u) || /\.(jpe?g|png|webp|gif|avif)(\?|$)/i.test(u);
  const isPhotos = u => /photos\.app\.goo\.gl|photos\.google\.com|goo\.gl\/photos/i.test(u);
  const KIND = { photo: "Ảnh", video: "Video", interview: "Phỏng vấn", other: "Tư liệu" };

  function type(u, kind) {
    if (!ok(u)) return "none";
    if (yt(u)) return "youtube";
    if (drive(u)) return kind === "photo" ? "drive-img" : "drive-video";
    if (isImg(u)) return "img";
    if (isPhotos(u)) return "photos";
    return "link";
  }
  const where = u => yt(u) ? "YouTube" : drive(u) ? "Google Drive" : isPhotos(u) || /googleusercontent/i.test(u) ? "Google Photos" : "trang gốc";

  function view(it) {
    const u = String(it.url || "").trim(), t = type(u, it.kind), title = esc(it.title || "");
    const cover = ok(it.cover) ? esc(it.cover.trim()) : "";
    switch (t) {
      case "youtube":
        return `<div class="media"><iframe src="https://www.youtube-nocookie.com/embed/${yt(u)}" title="${title}" loading="lazy" allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="strict-origin-when-cross-origin"></iframe></div>`;
      case "drive-video":
        return `<div class="media"><iframe src="https://drive.google.com/file/d/${drive(u)}/preview" title="${title}" loading="lazy" allow="autoplay; fullscreen" allowfullscreen></iframe></div>`;
      case "drive-img": {
        const id = drive(u);
        return `<div class="media"><img src="https://drive.google.com/thumbnail?id=${id}&sz=w1200" data-full="https://drive.google.com/thumbnail?id=${id}&sz=w2400" alt="${title}" loading="lazy" referrerpolicy="no-referrer"></div>`;
      }
      case "img":
        return `<div class="media"><img src="${esc(u)}" data-full="${esc(u)}" alt="${title}" loading="lazy" referrerpolicy="no-referrer"></div>`;
      case "photos":
      case "link":
        if (cover) return `<a class="media" href="${esc(u)}" target="_blank" rel="noopener"><img src="${cover}" alt="${title}" loading="lazy" referrerpolicy="no-referrer" style="cursor:pointer"></a>`;
        return `<a class="media link" href="${esc(u)}" target="_blank" rel="noopener"><svg width="44" height="44" viewBox="0 0 52 52" aria-hidden="true"><rect x="3" y="9" width="46" height="34" rx="6" fill="#f3e6d0"/><circle cx="17" cy="21" r="5" fill="#c98a2b"/><path d="M7 39 L20 28 L28 34 L36 24 L45 39Z" fill="#8a5519"/></svg><span>Xem ${t === "photos" ? "album" : ""} trên ${where(u)}</span></a>`;
      default:
        return `<div class="media link"><span>Chưa có link hợp lệ</span></div>`;
    }
  }

  /* Link ảnh dùng trực tiếp được trong thẻ <img> */
  function imgSrc(u) {
    u = String(u || "").trim(); if (!ok(u)) return null;
    const d = drive(u); if (d) return `https://lh3.googleusercontent.com/d/${d}=w1600`;
    const y = yt(u); if (y) return `https://i.ytimg.com/vi/${y}/hqdefault.jpg`;
    if (isPhotos(u)) return null;
    return u;
  }
  /* Ảnh 2 và ảnh 3 của một tư liệu */
  const extras = it => [it.url2, it.url3].map(imgSrc).filter(Boolean);
  const photos = it => { const ex = extras(it); return ex.length ? `<div class="pgrid">${ex.map((s, k) => `<img src="${esc(s)}" data-full="${esc(s)}" alt="${esc(it.title || "")} (ảnh ${k + 2})" loading="lazy" referrerpolicy="no-referrer">`).join("")}</div>` : ""; };

  function card(it) {
    const u = String(it.url || "").trim();
    const t = type(u, it.kind);
    const showLink = ok(u) && t !== "photos" && t !== "link";
    return `<article class="item">${view(it)}${photos(it)}
      <div class="body">${it.tag ? `<span class="tag">${esc(it.tag)}</span>` : ""}
        <h3>${esc(it.title)}</h3>${it.desc ? `<p>${esc(it.desc)}</p>` : ""}
        ${showLink || (cover(it) && ok(u)) ? `<a class="more" href="${esc(u)}" target="_blank" rel="noopener">Mở trên ${where(u)}</a>` : ""}
      </div></article>`;
  }
  const cover = it => ok(it.cover);

  return { esc, ok, type, view, card, photos, imgSrc, isPhotos, KIND };
})();
