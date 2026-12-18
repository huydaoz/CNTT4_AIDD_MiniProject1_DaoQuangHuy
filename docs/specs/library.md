# Spec: Quản lý thư viện sách câu lạc bộ Đọc sách

Người duyệt: Đào Quang Huy · Trạng thái: đã duyệt

## User story

Là chị Ngọc phụ trách thư viện câu lạc bộ Đọc sách, mình muốn có chương trình dòng lệnh để xem danh sách sách, mượn sách, trả sách, xem phiếu quá hạn và tìm sách theo từ khóa không dấu, để quản lý chính xác và trả lời nhanh cho các bạn.

## Tiêu chí chấp nhận

1. Xem danh sách sách: `node scripts/try.js books` → dòng đầu `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, dòng cuối `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2` → mã thoát 0.
2. Mượn sách hợp lệ (nhận mã chữ thường): `node scripts/try.js borrow s03 bd05` → `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027` → mã thoát 0.
3. Mượn sách thiếu tham số: `node scripts/try.js borrow S03` → `Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>` → mã thoát 1.
4. Mượn sách không tồn tại: `node scripts/try.js borrow s99 BD05` → `Không có sách s99` → mã thoát 1.
5. Mượn sách với bạn đọc không tồn tại: `node scripts/try.js borrow S03 bd09` → `Không có bạn đọc bd09` → mã thoát 1.
6. Mượn sách khi bạn đọc có phiếu quá hạn: `node scripts/try.js borrow S03 BD04` → `BD04 có sách quá hạn, cần trả trước khi mượn` → mã thoát 1.
7. Mượn sách khi bạn đọc đang giữ 3 cuốn: `node scripts/try.js borrow S03 BD03` → `BD03 đang mượn 3 cuốn, không mượn thêm được` → mã thoát 1.
8. Mượn sách đã hết bản: `node scripts/try.js borrow S02 BD05` → `Sách S02 đã hết bản` → mã thoát 1.
9. Trả sách đúng hạn: `node scripts/try.js return pm004` → `Đã trả phiếu PM004: S03 của BD03` → mã thoát 0.
10. Trả sách trễ hạn: `node scripts/try.js return PM003` → `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)` → mã thoát 0.
11. Trả phiếu đã trả rồi: `node scripts/try.js return PM001` → `Phiếu PM001 đã trả ngày 02/12/2026` → mã thoát 1.
12. Xem phiếu quá hạn: `node scripts/try.js overdue` → `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày` → mã thoát 0.
13. Tìm sách theo tên/tác giả không dấu, chữ thường: `node scripts/try.js search hung` → `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2` → mã thoát 0.
14. Tìm sách không có kết quả: `node scripts/try.js search xyz` → `Không tìm thấy sách nào phù hợp với "xyz"` → mã thoát 0.
15. Tìm sách thiếu từ khóa: `node scripts/try.js search` → `Cách dùng: node src/app.js search <từ khóa>` → mã thoát 1.

## Ngoài phạm vi

- Không hỗ trợ thêm sách mới, sửa tên sách hay xóa sách qua dòng lệnh (chị Ngọc tự sửa tệp).
- Không phân trang hoặc sắp xếp kết quả tìm kiếm nâng cao.
- Không có giao diện web hay lưu lịch sử tìm kiếm.
