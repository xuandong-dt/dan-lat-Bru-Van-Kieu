# Đan lát Bru-Vân Kiều

Website tư liệu của dự án nghiên cứu khoa học, Trường THPT A Túc, Quảng Trị.

## Các file

| File | Nội dung |
|---|---|
| `index.html` | Ba trang: Trang chủ, Phòng trưng bày 3D, Gìn giữ và phát huy |
| `gallery.js` | Phòng trưng bày 3D (nhà sàn, 8 bục hiện vật, thanh bước, thẻ thông tin, sơ đồ) |
| `quan-tri.html` | Trang quản lý nội dung: sửa toàn bộ chữ trên các trang; thêm, sửa, xóa, sắp xếp ảnh và video |
| `content.js` | Danh sách các mục chữ có thể sửa (không cần đụng vào) |
| `data.json` | Toàn bộ nội dung: chữ trên các trang (phần `content`) và ảnh, video (phần `items`). Trang web đọc từ file này |
| `style.css`, `app.js`, `media.js` | Giao diện và phần xử lý |

Trang web là trang tĩnh, không cần cài đặt hay build gì thêm.

## Đưa lên Vercel

1. Đăng nhập [vercel.com](https://vercel.com) bằng tài khoản GitHub.
2. Bấm **Add New → Project**, chọn kho mã này, bấm **Import**.
3. Phần Framework Preset để **Other**, không cần điền gì thêm, bấm **Deploy**.

Từ đó, mỗi lần sửa file trên GitHub, Vercel tự cập nhật trang sau khoảng một phút.

## Sửa chữ trên các trang

Mở `quan-tri.html`, chọn tab **Chữ trên các trang**. Mỗi phần của website là một mục có thể mở ra: trang chủ (tiêu đề, các con số, thẻ văn hóa, nghề đan, bảng sản phẩm, biểu đồ thu nhập), thuyết minh 10 bước trong phòng 3D, trang Gìn giữ và chân trang (thông tin nhóm, tư liệu tham khảo). Các danh sách thêm, xóa, đổi thứ tự được.

Viết `**chữ**` để in đậm, cách đoạn bằng một dòng trống. Sửa xong thì làm bước Sao chép data.json như dưới đây.

## Thêm, sửa, xóa tư liệu

1. Mở `https://<tên-trang>.vercel.app/quan-tri.html`.
2. Chọn mục (Phòng trưng bày 3D hoặc Gìn giữ và phát huy), điền tiêu đề, dán link, bấm **Lưu vào danh sách**. Ô Xem trước cho thấy tư liệu sẽ hiện ra thế nào.
3. Bấm **Sao chép data.json**.
4. Trên GitHub, mở file `data.json`, bấm biểu tượng bút chì, xóa hết nội dung cũ, dán nội dung mới, bấm **Commit changes**.

Bản nháp được giữ trong trình duyệt cho đến khi bấm "Bỏ bản nháp, tải lại từ trang".

## Link nào hiện thẳng trên trang

| Loại link | Cách lấy | Hiển thị |
|---|---|---|
| YouTube | Chia sẻ → Sao chép | Video phát ngay trên trang |
| Ảnh Google Photos | Mở ảnh trong album đã chia sẻ, chuột phải vào ảnh → Sao chép địa chỉ hình ảnh (`lh3.googleusercontent.com/...`) | Ảnh hiện thẳng, bấm vào để phóng to |
| Google Drive (ảnh hoặc video) | Chia sẻ ở chế độ "Bất kỳ ai có đường liên kết" → Sao chép đường liên kết | Ảnh hiện thẳng, video phát ngay |
| Album Google Photos (`photos.app.goo.gl/...`) | Chia sẻ → Tạo đường liên kết | Google không cho nhúng album, trang hiện nút mở album. Điền thêm ô **Ảnh bìa** để thẻ có hình |

Với video dài hoặc phỏng vấn, nên đưa lên YouTube (có thể để chế độ "Không công khai").

## Mỗi tư liệu có 1 đến 3 ảnh

Trong ô thêm tư liệu có 3 ô link: **Ảnh 1 hoặc video** (bắt buộc), **Ảnh 2** và **Ảnh 3** (không bắt buộc). Ảnh 2, ảnh 3 phải là link của một ảnh (địa chỉ hình ảnh Google Photos hoặc link file Google Drive), không dùng link album. Khi khách bấm vào sản phẩm trong phòng 3D, thẻ thông tin hiện đủ các ảnh, bấm vào ảnh để phóng to.

## Gắn tư liệu vào bục trong phòng 3D

Ở trang quản lý, mục **Phòng trưng bày 3D**, ô **Nhóm** ghi đúng tên món đồ (có danh sách gợi ý): A chọi, Sang, A dăng, Pa điền xang, Ưk khău, A đư, Tà ving, A điền. Ảnh, video sẽ hiện trong thẻ thông tin khi khách đến bục đó. Tư liệu có Nhóm khác sẽ hiện ở bước Kết luận.

Phòng 3D dùng thư viện three.js tải từ cdn.jsdelivr.net, nên máy xem cần có mạng.
