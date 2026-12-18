# Plan: Quản lý thư viện sách

**Spec:** `docs/specs/library.md`

### Task 1: Lệnh `books` và hàm đếm số bản còn
**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`
- Produces: `countAvailable(book, loans)`, `formatBookLine(book, loans)`, lệnh `books` trong `run(params)`

**Các bước:**
1. Viết hàm `countAvailable(book, loans)` tính `book.copies - số phiếu chưa trả (return_date === null)` của sách đó.
2. Viết hàm `formatBookLine(book, loans)` trả về `<code > | <name> | <author> | còn <available>/<copies>`.
3. Xử lý lệnh `books` trong `run(params)` trả về `{ code: 0, lines }`.
4. Dừng để người dùng đọc diff.

- Run: `node scripts/try.js books`
- Expected: Dòng đầu `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, dòng cuối `S08 | Toán rời rạc | Bùi Thanh Tâm | còn 1/2`, mã thoát 0.

### Task 2: Lệnh `borrow` với đủ 6 bước kiểm lỗi
**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` từ `src/store.js`; `today`, `addDays`, `formatDate` từ `src/dates.js`; `countAvailable` từ Task 1
- Produces: lệnh `borrow <mã sách> <mã bạn đọc>` và hàm sinh mã phiếu mới `nextLoanCode(loans)`

**Các bước:**
1. Kiểm tra đủ 2 tham số, chuẩn hóa `trim()` và so sánh không phân biệt hoa thường; giữ nguyên chữ đã `trim()` để in câu lỗi `Không có ...`.
2. Kiểm lỗi đúng thứ tự: thiếu tham số → không có sách → không có bạn đọc → bạn đọc có phiếu quá hạn (`due_date < today()`) → bạn đọc đang giữ 3 cuốn → sách hết bản.
3. Sinh mã phiếu `PMxxx` (số lớn nhất + 1, pad 3 chữ số), thêm phiếu mới với `borrow_date: today()`, `due_date: addDays(today(), 14)`, `return_date: null`, ghi qua `writeData('loans', loans)`.
4. Dừng để người dùng đọc diff.

- Run: `node scripts/try.js borrow s03 bd05`
- Expected: `Đã tạo phiếu PM010: S03 cho BD05, hạn trả 01/01/2027`, mã thoát 0.
- Run: `node scripts/try.js borrow S03 BD04`
- Expected: `BD04 có sách quá hạn, cần trả trước khi mượn`, mã thoát 1.

### Task 3: Lệnh `return` trả sách
**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData`, `writeData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`
- Produces: lệnh `return <mã phiếu>` trong `run(params)`

**Các bước:**
1. Kiểm tra tham số mã phiếu, chuẩn hóa `trim()` và tìm không phân biệt hoa thường.
2. Kiểm lỗi: thiếu tham số → không có phiếu → phiếu đã trả (`Phiếu <code > đã trả ngày <dd/mm/yyyy>`).
3. Cập nhật `return_date = today()`, ghi qua `writeData('loans', loans)`, nếu `daysBetween(loan.due_date, today()) > 0` thì thêm ` (trễ <n> ngày)`.
4. Dừng để người dùng đọc diff.

- Run: `node scripts/try.js return pm004`
- Expected: `Đã trả phiếu PM004: S03 của BD03`, mã thoát 0.
- Run: `node scripts/try.js return PM003`
- Expected: `Đã trả phiếu PM003: S04 của BD04 (trễ 8 ngày)`, mã thoát 0.
- Run: `node scripts/try.js return PM001`
- Expected: `Phiếu PM001 đã trả ngày 02/12/2026`, mã thoát 1.

### Task 4: Lệnh `overdue` xem phiếu quá hạn
**Files:**
- Modify: `src/app.js`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`; `today`, `daysBetween`, `formatDate` từ `src/dates.js`
- Produces: lệnh `overdue` trong `run(params)`

**Các bước:**
1. Lọc các phiếu `return_date === null` và `due_date < today()`.
2. Sắp xếp theo `due_date` tăng dần, cùng hạn thì theo `code` tăng dần.
3. Nếu rỗng in `Không có phiếu quá hạn`, ngược lại in `<code > | <book> | <reader> | hạn <dd/mm/yyyy> | trễ <n> ngày`.
4. Dừng để người dùng đọc diff.

- Run: `node scripts/try.js overdue`
- Expected: `PM003 | S04 | BD04 | hạn 10/12/2026 | trễ 8 ngày` và `PM009 | S07 | BD02 | hạn 15/12/2026 | trễ 3 ngày`, mã thoát 0.
- Run: `npm test`
- Expected: 18/18 ca hợp đồng pass.

### Task 5: Lệnh `search` tìm sách không dấu và cập nhật `AGENTS.md`
**Files:**
- Modify: `src/app.js`, `AGENTS.md`

**Interfaces:**
- Consumes: `readData` từ `src/store.js`; `formatBookLine` từ Task 1
- Produces: hàm `normalizeText(s)` bỏ dấu tiếng Việt, lệnh `search <từ khóa>` trong `run(params)`, cập nhật `USAGE` và `AGENTS.md`

**Các bước:**
1. Thêm `node src/app.js search <từ khóa>` vào `USAGE` và `AGENTS.md`.
2. Viết `normalizeText(s)` dùng `NFD` bỏ dấu + thay `đ/Đ` thành `d` + `toLowerCase()`.
3. Nếu thiếu từ khóa trả về `Cách dùng: node src/app.js search <từ khóa>`, mã thoát 1.
4. Lọc sách có `name` hoặc `author` chứa từ khóa đã chuẩn hóa; không có kết quả in `Không tìm thấy sách nào phù hợp với "<từ khóa>"`, mã thoát 0.
5. Dừng để người dùng đọc diff.

- Run: `node scripts/try.js search hung`
- Expected: `S01 | Lập trình JavaScript cơ bản | Nguyễn Văn Hùng | còn 1/2`, mã thoát 0.
- Run: `node scripts/try.js search xyz`
- Expected: `Không tìm thấy sách nào phù hợp với "xyz"`, mã thoát 0.
- Run: `npm test`
- Expected: 18/18 ca hợp đồng pass.
