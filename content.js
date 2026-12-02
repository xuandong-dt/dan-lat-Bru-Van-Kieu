/* Toàn bộ chữ trên website. Nội dung thật lấy từ data.json (phần "content");
   DEFAULTS chỉ dùng khi data.json thiếu mục nào đó. Sửa nội dung ở trang quan-tri.html. */
window.Content = (() => {
  const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  /* Chữ đậm: viết **chữ** */
  const md = s => esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
  const paras = s => String(s || "").split(/\n\s*\n/).map(p => p.trim()).filter(Boolean).map(p => `<p>${md(p).replace(/\n/g, "<br>")}</p>`).join("");

  const SCHEMA = [
    { sec: "Chung: tên trang, menu, nút", fields: [["site_name", "Tên trang (góc trái thanh menu và tab trình duyệt)"], ["nav_home", "Menu: Trang chủ"], ["nav_3d", "Menu: Phòng trưng bày 3D"], ["nav_baoton", "Menu: Gìn giữ và phát huy"], ["btn_3d", "Nút thứ nhất ở trang chủ"], ["btn_baoton", "Nút thứ hai ở trang chủ"]] },
    { sec: "Trang chủ: phần đầu", fields: [["hero_title", "Tiêu đề lớn"], ["hero_text", "Lời giới thiệu", "text"]] },
    { sec: "Trang chủ: Người Bru-Vân Kiều", fields: [["people_title", "Tiêu đề"], ["figs", "Các con số nổi bật", "list", [["num", "Con số"], ["label", "Chú thích"]]], ["people_text", "Đoạn văn", "text"]] },
    { sec: "Trang chủ: Nét đẹp văn hóa", fields: [["culture_title", "Tiêu đề"], ["culture", "Các thẻ", "list", [["title", "Tiêu đề thẻ"], ["text", "Nội dung", "text"]]]] },
    { sec: "Trang chủ: Nghề đan lát", fields: [["craft_title", "Tiêu đề"], ["craft_text", "Đoạn văn", "text"], ["steps", "Các bước đan", "list", [["title", "Tên bước"], ["text", "Mô tả", "text"]]], ["weave_title", "Tiêu đề phần kiểu đan"], ["weaves", "Bốn kiểu đan (hình vẽ cố định)", "fixed", [["name", "Tên kiểu đan"], ["desc", "Chú thích"]]]] },
    { sec: "Trang chủ: Các món đồ đan", fields: [["products_title", "Tiêu đề"], ["products_h1", "Tên cột 1 của bảng"], ["products_h2", "Tên cột 2 của bảng"], ["products", "Bảng các món", "list", [["name", "Tên gọi"], ["use", "Là gì, dùng để làm gì", "text"]]], ["products_note", "Ghi chú dưới bảng", "text"]] },
    { sec: "Trang chủ: Vì sao cần gìn giữ", fields: [["why_title", "Tiêu đề"], ["why_text", "Đoạn văn", "text"], ["income_title", "Tiêu đề biểu đồ"], ["income", "Các thanh so sánh", "list", [["label", "Tên"], ["value", "Số liệu"], ["pct", "Độ dài thanh (0 đến 100)"]]], ["income_note", "Ghi chú", "text"]] },
    { sec: "Phòng trưng bày 3D", note: "Có 10 bước cố định vì mỗi bục gắn với một mô hình 3D. Nếu đổi tên một món, nhớ đổi ô Nhóm của ảnh, video cho trùng tên mới.", fields: [["stations", "Các bước tham quan", "fixed", [["name", "Tên trên thanh bước"], ["sub", "Dòng phụ"], ["title", "Tiêu đề thẻ (để trống thì dùng tên)"], ["text", "Thuyết minh", "text"], ["note", "Ghi chú nhỏ", "text"]]]] },
    { sec: "Trang Gìn giữ và phát huy", fields: [["baoton_title", "Tiêu đề"], ["baoton_text", "Lời giới thiệu", "text"]] },
    { sec: "Chân trang", fields: [["project_title", "Tiêu đề"], ["project_text", "Thông tin dự án (trường, nhóm, giáo viên hướng dẫn…)", "text"], ["sources_title", "Tiêu đề danh sách tư liệu"], ["sources", "Tư liệu tham khảo", "list", [["title", "Tên bài"], ["url", "Link (https://…)"]]]] }
  ];

  const LISTS = {
    figs: x => `<div><b>${esc(x.num)}</b><span>${esc(x.label)}</span></div>`,
    culture: x => `<div class="card"><h3>${esc(x.title)}</h3>${paras(x.text)}</div>`,
    steps: (x, i) => `<li><i>${i + 1}</i><div><h3>${esc(x.title)}</h3>${paras(x.text)}</div></li>`,
    products: x => `<tr><td>${esc(x.name)}</td><td>${md(x.use)}</td></tr>`,
    income: (x, i) => { const p = Math.max(2, Math.min(100, parseFloat(x.pct) || 0)); return `<div class="bar${i ? " alt" : ""}"><span>${esc(x.label)}</span><div style="width:${p}%"></div><em>${esc(x.value)}</em></div>`; },
    sources: x => /^https:\/\//i.test(x.url || "") ? `<li><a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title || x.url)}</a></li>` : `<li>${esc(x.title)}</li>`
  };

  const merge = c => { const out = JSON.parse(JSON.stringify(DEFAULTS)); if (c && typeof c === "object") for (const k in c) if (c[k] !== undefined && c[k] !== null) out[k] = c[k]; return out; };

  /* Đổ nội dung vào các chỗ có data-k (một dòng), data-kp (nhiều đoạn), data-list (danh sách) */
  function apply(c, root = document) {
    root.querySelectorAll("[data-k]").forEach(el => el.textContent = c[el.dataset.k] ?? "");
    root.querySelectorAll("[data-kp]").forEach(el => el.innerHTML = paras(c[el.dataset.kp]));
    root.querySelectorAll("[data-list]").forEach(el => { const k = el.dataset.list, a = Array.isArray(c[k]) ? c[k] : []; el.innerHTML = a.map(LISTS[k]).join(""); });
    if (c.site_name && root === document && document.querySelector("nav.top")) document.title = document.title.includes("Quản lý") ? "Quản lý nội dung · " + c.site_name : c.site_name;
    root.querySelectorAll("[data-hide-empty]").forEach(el => el.hidden = !String(c[el.dataset.hideEmpty] || "").trim());
  }

  const DEFAULTS = {
    "site_name": "Đan lát Bru-Vân Kiều",
    "nav_home": "Trang chủ",
    "nav_3d": "Phòng trưng bày 3D",
    "nav_baoton": "Gìn giữ và phát huy",
    "btn_3d": "Vào phòng trưng bày 3D",
    "btn_baoton": "Hoạt động gìn giữ",
    "products_h1": "Tên gọi",
    "products_h2": "Là gì, dùng để làm gì",
    "sources_title": "Tư liệu tham khảo",
    "hero_title": "Giữ lấy nghề đan của người Bru-Vân Kiều",
    "hero_text": "Trang tư liệu của dự án nghiên cứu khoa học do học sinh Trường THPT A Túc thực hiện. Ở đây chúng em giới thiệu nét đẹp văn hóa của đồng bào và những món đồ đan bằng mây, tre đã gắn với đời sống bản làng dưới chân Trường Sơn.",
    "people_title": "Người Bru-Vân Kiều",
    "figs": [
      {
        "num": "94.598",
        "label": "người, theo điều tra năm 2019"
      },
      {
        "num": "4 nhóm",
        "label": "Vân Kiều, Trì, Khùa, Ma Coong"
      },
      {
        "num": "3 di sản",
        "label": "văn hóa phi vật thể quốc gia ở Quảng Trị"
      }
    ],
    "people_text": "Đồng bào Bru-Vân Kiều sống thành từng bản ở vùng núi phía tây Quảng Trị, Quảng Bình cũ và Thừa Thiên Huế. Cuộc sống gắn với nương rẫy và rừng, nên nhiều vật dụng hằng ngày đều được làm từ những gì rừng có: mây, tre, nứa, vỏ cây.",
    "culture_title": "Những nét đẹp văn hóa",
    "culture": [
      {
        "title": "Lễ hội",
        "text": "Lễ hội đập trống của người Ma Coong, lễ hội trỉa lúa và lễ hội mừng cơm mới đều đã được công nhận là di sản văn hóa phi vật thể quốc gia."
      },
      {
        "title": "Âm nhạc và lời ca",
        "text": "Tiếng sáo Khơ-lui và những làn điệu Si-nớt, lối hát kể chuyện được ví như sử thi của đồng bào, vẫn được các già làng lưu giữ."
      },
      {
        "title": "Trang phục",
        "text": "Ngày xưa có cả áo làm từ vỏ cây. Theo tục lệ, nam đóng khố, nữ mặc váy và áo chui đầu. Bảo tàng Quảng Trị hiện còn giữ một số hiện vật áo vỏ cây."
      },
      {
        "title": "Chiếc gùi",
        "text": "Gùi đeo sau lưng theo người phụ nữ từ lúc còn trẻ đến khi về già, chở lúa, sắn, củi, nước lên xuống nương rẫy."
      }
    ],
    "craft_title": "Nghề đan lát",
    "craft_text": "Người Vân Kiều ở xã Trường Sơn gọi nghề đan bản địa là **tà anh**. Nguyên liệu chính là mây và cây lùng (ra-lung) lấy trong rừng sâu; quai gùi xưa làm bằng vỏ cây rừng, nay nhiều nhà thay bằng dây dù. Trong nhà, cha mẹ dạy con đan gùi khi con đến tuổi lớn.\n\nMỗi món đồ mất vài ngày, có món như mâm mây cần hơn mười ngày, chưa kể thời gian đi rừng lấy nguyên liệu.",
    "steps": [
      {
        "title": "Vào rừng lấy nguyên liệu",
        "text": "Chọn mây, cây lùng đủ tuổi, đủ dẻo."
      },
      {
        "title": "Vót và ngâm",
        "text": "Vót thành nan, ngâm cho mềm để đan không gãy."
      },
      {
        "title": "Làm đế",
        "text": "Công đoạn quan trọng nhất. Đế gùi a chọi đan hình hoa thị."
      },
      {
        "title": "Đan thân, làm quai",
        "text": "Đan theo kiểu lóng mốt, lóng tư, mắt cáo hoặc chữ V."
      },
      {
        "title": "Hơ trên bếp lửa",
        "text": "Khói bếp giúp sản phẩm bền, lên màu nâu bóng."
      }
    ],
    "weave_title": "Một số kiểu đan",
    "weaves": [{"name": "Lóng mốt", "desc": "nan lên một, xuống một"}, {"name": "Lóng tư", "desc": "nan chéo, đan bốn nan"}, {"name": "Chữ V", "desc": "khó đan nhất, giúp đồ bền"}, {"name": "Mắt cáo", "desc": "đan thưa, thấy lỗ sáu cạnh"}],
    "products_title": "Các món đồ đan quen thuộc",
    "products": [
      {
        "name": "A chọi",
        "use": "Gùi thân trụ, thành cao, đan lóng mốt kết hợp lóng tư. Dùng khi thu hoạch lúa, đựng măng, rau rừng."
      },
      {
        "name": "Sang",
        "use": "Gùi thành cao có bốn chân, khúc giữa đan mắt cáo. Chở củi, ngô, sắn, gùi nước đựng trong vỏ bầu khô."
      },
      {
        "name": "A dăng",
        "use": "Gùi nhỏ."
      },
      {
        "name": "Pa điền xang",
        "use": "Mâm mây để dọn cơm."
      },
      {
        "name": "Ưk khău",
        "use": "Đồ đựng xôi."
      },
      {
        "name": "A đư",
        "use": "Bao đựng dao khi đi rừng."
      },
      {
        "name": "Tà ving",
        "use": "Sàng, nia."
      },
      {
        "name": "A điền",
        "use": "Hộp đựng cơm mang theo khi đi rừng."
      }
    ],
    "products_note": "Tên gọi ghi theo các bài báo đã dẫn ở cuối trang. Cách viết có thể khác nhau giữa các bản, nhóm sẽ đối chiếu lại khi phỏng vấn nghệ nhân.",
    "why_title": "Vì sao nghề cần được gìn giữ",
    "why_text": "Đồ nhựa, mâm nhôm, nồi cơm điện đã thay dần đồ đan. Đan mất nhiều công mà thu nhập thấp, nên người trẻ ít ai muốn học. Báo Sài Gòn Giải Phóng kể về ông Lê Hồng Na ở bản Cây Cà, xã Trường Sơn: có người theo học được một tuần rồi bỏ, các con gái ông cũng chọn đi làm thuê.",
    "income_title": "Thu nhập một ngày công",
    "income": [
      {
        "label": "Ngồi đan tà anh",
        "value": "85.000 đ",
        "pct": "28"
      },
      {
        "label": "Đi làm thuê",
        "value": "~300.000 đ",
        "pct": "100"
      }
    ],
    "income_note": "Số liệu theo lời kể của nghệ nhân trong bài báo, chỉ mang tính tham khảo.",
    "stations": [
      {
        "name": "Giới thiệu",
        "sub": "",
        "title": "Phòng trưng bày đan lát Bru-Vân Kiều",
        "text": "Gian nhà sàn này bày tám món đồ đan quen thuộc của đồng bào Bru-Vân Kiều. Bấm Tiếp theo để đi lần lượt, bấm vào từng bục hoặc chấm trên bản đồ để đến thẳng món đồ. Kéo chuột (hoặc vuốt) để xoay quanh hiện vật.",
        "note": "Mô hình 3D chỉ mô phỏng dáng chung. Ảnh và video thật nằm trong thẻ của từng món."
      },
      {
        "name": "A chọi",
        "sub": "Gùi đeo vai",
        "title": "",
        "text": "Gùi thân trụ, thành thẳng và cao, đáy thấp. Đế làm bằng mây, đan hình hoa thị; thân đan bằng nan cật cây lùng theo kiểu lóng mốt kết hợp lóng tư. Đan xong, gùi được hơ trên bếp lửa cho bền. Dùng khi thu hoạch lúa, đựng măng, rau rừng.",
        "note": ""
      },
      {
        "name": "Sang",
        "sub": "Gùi bốn chân",
        "title": "",
        "text": "Thân chia ba đoạn đều nhau: đoạn trên và đoạn dưới đan lóng mốt khít, đoạn giữa đan mắt cáo. Nẹp dọc chạy từ miệng xuống bốn góc đáy làm thành bốn chân. Dùng chở củi, ngô, sắn, gùi nước đựng trong vỏ bầu khô.",
        "note": ""
      },
      {
        "name": "A dăng",
        "sub": "Gùi nhỏ",
        "title": "",
        "text": "Loại gùi nhỏ, gọn và nhẹ, dùng mang những thứ lặt vặt.",
        "note": ""
      },
      {
        "name": "Pa điền xang",
        "sub": "Mâm mây",
        "title": "",
        "text": "Mâm đan bằng mây để dọn cơm. Đan một chiếc mất nhiều ngày, chưa kể thời gian vào rừng lấy mây. Kiểu đan chữ V khó nhất nhưng làm mâm chắc hơn.",
        "note": ""
      },
      {
        "name": "Ưk khău",
        "sub": "Đồ đựng xôi",
        "title": "",
        "text": "Giỏ đan có nắp để đựng xôi, giữ cơm dẻo và ấm.",
        "note": ""
      },
      {
        "name": "A đư",
        "sub": "Bao đựng dao",
        "title": "",
        "text": "Bao đan để đựng dao, mang theo khi vào rừng.",
        "note": ""
      },
      {
        "name": "Tà ving",
        "sub": "Sàng",
        "title": "",
        "text": "Sàng đan mặt phẳng, dùng sàng gạo, phơi nông sản.",
        "note": ""
      },
      {
        "name": "A điền",
        "sub": "Hộp đựng cơm đi rừng",
        "title": "",
        "text": "Hộp đan có nắp, đựng cơm mang theo khi lên rẫy, vào rừng.",
        "note": ""
      },
      {
        "name": "Kết luận",
        "sub": "",
        "title": "Giữ lấy nghề đan",
        "text": "Mỗi món đồ là kinh nghiệm chọn mây, vót nan, đan đế của nhiều thế hệ. Khi đồ nhựa thay dần đồ đan, việc ghi lại và giới thiệu những món đồ này là một cách để nghề còn được nhớ đến.",
        "note": ""
      }
    ],
    "baoton_title": "Gìn giữ, bảo tồn và phát huy nghề đan",
    "baoton_text": "Lớp truyền nghề, hoạt động ở bản làng, ở trường và những cách đưa đồ đan vào cuộc sống hôm nay.",
    "project_title": "Dự án nghiên cứu khoa học",
    "project_text": "Trường THPT A Túc, Quảng Trị.",
    "sources": [
      {
        "title": "Tà anh khuất dần trên đỉnh núi, Báo SGGP",
        "url": "https://www.sggp.org.vn/ta-anh-khuat-dan-tren-dinh-nui-562447.html"
      },
      {
        "title": "Bạn đồng hành của người Bru-Vân Kiều, Báo Đại Đoàn Kết",
        "url": "https://daidoanket.vn/ban-dong-hanh-cua-nguoi-bru-van-kieu-10180113.html"
      },
      {
        "title": "Quảng Trị phát triển du lịch gắn với giữ gìn văn hóa Bru-Vân Kiều, Báo Đại biểu Nhân dân",
        "url": "https://daibieunhandan.vn/quang-tri-phat-trien-du-lich-gan-voi-giu-gin-van-hoa-bru-van-kieu-10396552.html"
      },
      {
        "title": "Người Bru-Vân Kiều, vietnam.vn",
        "url": "https://www.vietnam.vn/nguoi-bru-van-kieu"
      },
      {
        "title": "Giữ lửa nghề đan lát người Khùa, Tạp chí Công Thương",
        "url": "https://tapchicongthuong.vn/magazine/giu-lua-nghe-dan-lat-nguoi-khua-111740.htm"
      }
    ]
  };
  return { SCHEMA, DEFAULTS, merge, apply, esc, md, paras };
})();
