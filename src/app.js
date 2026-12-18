// Thư viện câu lạc bộ đọc sách. Chạy: node src/app.js <lệnh> [tham số]
// Hợp đồng các lệnh (kết quả in ra, câu lỗi, mã thoát): docs/contract.md.
const { readData, writeData } = require('./store');
const { today, addDays, daysBetween, formatDate } = require('./dates');

const USAGE = [
  'Cách dùng:',
  '  node src/app.js books                           danh sách sách và số bản còn',
  '  node src/app.js borrow <mã sách> <mã bạn đọc>   tạo phiếu mượn, hạn trả sau 14 ngày',
  '  node src/app.js return <mã phiếu>               trả sách',
  '  node src/app.js overdue                         phiếu quá hạn chưa trả',
  '  node src/app.js search <từ khóa>                tìm sách theo tên hoặc tác giả',
];

// Chạy một lệnh. params: mảng chữ sau "node src/app.js", ví dụ ['borrow', 'S03', 'BD05'].
// Trả { code: mã thoát, lines: các dòng in ra màn hình (console.log), errors: các dòng báo lỗi (console.error) }.
// Chưa làm lệnh nào: lệnh nào cũng trả cách dùng, mã thoát 1.
function countAvailable(book, loans) {
  const activeCount = loans.filter((l) => l.book === book.code && l.return_date === null).length;
  return book.copies - activeCount;
}

function formatBookLine(book, loans) {
  const available = countAvailable(book, loans);
  return `${book.code} | ${book.name} | ${book.author} | còn ${available}/${book.copies}`;
}

function handleBooks() {
  const books = readData('books');
  const loans = readData('loans');
  const lines = books.map((b) => formatBookLine(b, loans));
  return { code: 0, lines };
}

function nextLoanCode(loans) {
  let maxNum = 0;
  for (const l of loans) {
    const num = parseInt(l.code.replace(/^PM/i, ''), 10);
    if (!Number.isNaN(num) && num > maxNum) maxNum = num;
  }
  return 'PM' + String(maxNum + 1).padStart(3, '0');
}

function handleBorrow(rawBookCode, rawReaderCode) {
  if (!rawBookCode || !rawReaderCode) {
    return { code: 1, errors: ['Cách dùng: node src/app.js borrow <mã sách> <mã bạn đọc>'] };
  }
  const bookInput = rawBookCode.trim();
  const readerInput = rawReaderCode.trim();
  const books = readData('books');
  const readers = readData('readers');
  const loans = readData('loans');

  const book = books.find((b) => b.code.toUpperCase() === bookInput.toUpperCase());
  if (!book) return { code: 1, errors: [`Không có sách ${bookInput}`] };

  const reader = readers.find((r) => r.code.toUpperCase() === readerInput.toUpperCase());
  if (!reader) return { code: 1, errors: [`Không có bạn đọc ${readerInput}`] };

  const currentToday = today();
  const activeLoans = loans.filter((l) => l.reader === reader.code && l.return_date === null);
  if (activeLoans.some((l) => l.due_date < currentToday)) {
    return { code: 1, errors: [`${reader.code} có sách quá hạn, cần trả trước khi mượn`] };
  }
  if (activeLoans.length >= 3) {
    return { code: 1, errors: [`${reader.code} đang mượn 3 cuốn, không mượn thêm được`] };
  }
  if (countAvailable(book, loans) <= 0) {
    return { code: 1, errors: [`Sách ${book.code} đã hết bản`] };
  }

  const code = nextLoanCode(loans);
  const dueDate = addDays(currentToday, 14);
  loans.push({
    code,
    book: book.code,
    reader: reader.code,
    borrow_date: currentToday,
    due_date: dueDate,
    return_date: null,
  });
  writeData('loans', loans);
  return { code: 0, lines: [`Đã tạo phiếu ${code}: ${book.code} cho ${reader.code}, hạn trả ${formatDate(dueDate)}`] };
}

function handleReturn(rawLoanCode) {
  if (!rawLoanCode) {
    return { code: 1, errors: ['Cách dùng: node src/app.js return <mã phiếu>'] };
  }
  const loanInput = rawLoanCode.trim();
  const loans = readData('loans');
  const loan = loans.find((l) => l.code.toUpperCase() === loanInput.toUpperCase());
  if (!loan) return { code: 1, errors: [`Không có phiếu ${loanInput}`] };
  if (loan.return_date !== null) {
    return { code: 1, errors: [`Phiếu ${loan.code} đã trả ngày ${formatDate(loan.return_date)}`] };
  }

  const currentToday = today();
  loan.return_date = currentToday;
  writeData('loans', loans);

  const lateDays = daysBetween(loan.due_date, currentToday);
  const lateSuffix = lateDays > 0 ? ` (trễ ${lateDays} ngày)` : '';
  return { code: 0, lines: [`Đã trả phiếu ${loan.code}: ${loan.book} của ${loan.reader}${lateSuffix}`] };
}

function handleOverdue() {
  const currentToday = today();
  const loans = readData('loans');
  const overdueLoans = loans
    .filter((l) => l.return_date === null && l.due_date < currentToday)
    .sort((a, b) => a.due_date.localeCompare(b.due_date) || a.code.localeCompare(b.code));

  if (overdueLoans.length === 0) {
    return { code: 0, lines: ['Không có phiếu quá hạn'] };
  }
  const lines = overdueLoans.map((l) => {
    const lateDays = daysBetween(l.due_date, currentToday);
    return `${l.code} | ${l.book} | ${l.reader} | hạn ${formatDate(l.due_date)} | trễ ${lateDays} ngày`;
  });
  return { code: 0, lines };
}

function normalizeText(s) {
  return String(s)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[đĐ]/g, 'd')
    .toLowerCase();
}

function handleSearch(rawQuery) {
  if (!rawQuery || !rawQuery.trim()) {
    return { code: 1, errors: ['Cách dùng: node src/app.js search <từ khóa>'] };
  }
  const query = rawQuery.trim();
  const normalizedQuery = normalizeText(query);
  const books = readData('books');
  const loans = readData('loans');
  const matched = books.filter(
    (b) => normalizeText(b.name).includes(normalizedQuery) || normalizeText(b.author).includes(normalizedQuery)
  );
  if (matched.length === 0) {
    return { code: 0, lines: [`Không tìm thấy sách nào phù hợp với "${query}"`] };
  }
  return { code: 0, lines: matched.map((b) => formatBookLine(b, loans)) };
}

function run(params) {
  const [cmd, arg1, arg2] = params;
  if (cmd === 'books') return handleBooks();
  if (cmd === 'borrow') return handleBorrow(arg1, arg2);
  if (cmd === 'return') return handleReturn(arg1);
  if (cmd === 'overdue') return handleOverdue();
  if (cmd === 'search') return handleSearch(params.slice(1).join(' '));
  return { code: 1, errors: USAGE };
}

if (require.main === module) {
  const result = run(process.argv.slice(2));
  if (result.lines) console.log(result.lines.join('\n'));
  if (result.errors) console.error(result.errors.join('\n'));
  process.exitCode = result.code;
}

module.exports = { run, USAGE };
