# Quy ước làm việc với repo library

## Lệnh
- `npm test`: chạy bộ test hợp đồng (`test/contract.test.js`).
- `node scripts/try.js books`: chạy thử lệnh trên bản sao dữ liệu với hôm nay là 18/12/2026.
- `node scripts/try.js borrow S03 BD05`: thử mượn sách trên bản sao dữ liệu.
- `node scripts/try.js return PM004`: thử trả sách trên bản sao dữ liệu.
- `node scripts/try.js overdue`: thử xem phiếu quá hạn trên bản sao dữ liệu.
- `node scripts/try.js search hung`: thử tìm sách theo từ khóa không dấu.

## Cấu trúc thư mục
- `src/app.js`: điểm vào CLI (`run(params)`), xử lý lệnh và trả `{ code, lines, errors }`.
- `src/store.js`: `readData(name)`, `writeData(name, data)` đọc/ghi JSON qua `APP_DATA` hoặc `data/`.
- `src/dates.js`: `today()`, `addDays()`, `daysBetween()`, `formatDate()`.
- `data/`: `books.json`, `readers.json`, `loans.json` (dữ liệu thật, không sửa tay).
- `docs/contract.md`: hợp đồng 4 lệnh cố định.
- `test/contract.test.js`: bộ test hợp đồng gốc.

## Quy ước code
- Node thuần CommonJS, không cài thêm gói npm.
- Đọc và ghi dữ liệu chỉ qua `readData` và `writeData` trong `src/store.js`.
- Lấy ngày hôm nay chỉ qua `today()` trong `src/dates.js`.
- Câu in ra, câu lỗi, thứ tự kiểm lỗi và mã thoát phải đúng từng chữ theo `docs/contract.md`.
- Mã nhập vào không phân biệt hoa thường, bỏ khoảng trắng hai đầu; câu lỗi "Không có ..." in lại đúng chữ đã bỏ khoảng trắng hai đầu.

## Không được làm
- Không sửa `data/`, `test/contract.test.js`, `docs/contract.md`, `package.json`, `scripts/try.js`.
- Không cài gói npm.
- Không tự ý `git commit`.
