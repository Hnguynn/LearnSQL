export interface TopicSeed {
  slug: string;
  name: string;
  description: string;
  order_index: number;
}

export interface ComponentBreakdown {
  token: string;
  meaning: string;
}

export interface LessonSeed {
  topic_slug: string;
  day_number: number;
  slot_number: 1 | 2;
  title: string;
  theory_md: string;
  syntax_sql: string;
  example_sql: string;
  component_breakdown: ComponentBreakdown[];
  common_mistakes: string[];
  real_world_example: string;
}

export const TOPICS: TopicSeed[] = [
  { slug: 'select-from-where', name: 'SELECT, FROM, WHERE', description: 'Truy vấn dữ liệu cơ bản, chọn cột, đặt bí danh và lọc điều kiện.', order_index: 1 },
  { slug: 'order-by-distinct-top', name: 'ORDER BY, DISTINCT, TOP', description: 'Sắp xếp kết quả, loại bỏ trùng lặp và giới hạn số dòng trả về.', order_index: 2 },
  { slug: 'and-or-not', name: 'AND, OR, NOT', description: 'Kết hợp nhiều điều kiện logic chính xác với độ ưu tiên dấu ngoặc.', order_index: 3 },
  { slug: 'like-in-between-null', name: 'LIKE, IN, BETWEEN, NULL', description: 'Tìm kiếm mẫu chuỗi, lọc theo tập/khoảng giá trị và xử lý NULL.', order_index: 4 },
  { slug: 'aggregate-functions', name: 'Aggregate Functions', description: 'Các hàm tổng hợp COUNT, SUM, AVG, MIN, MAX để thống kê dữ liệu.', order_index: 5 },
  { slug: 'group-by-having', name: 'GROUP BY, HAVING', description: 'Gom nhóm bản ghi và lọc trên kết quả thống kê từng nhóm.', order_index: 6 },
  { slug: 'subquery', name: 'Subquery', description: 'Truy vấn lồng trong WHERE, HAVING và FROM để giải bài toán nhiều bước.', order_index: 7 },
  { slug: 'exists-not-exists', name: 'EXISTS, NOT EXISTS', description: 'Kiểm tra sự tồn tại bản ghi tương quan hiệu quả và an toàn với NULL.', order_index: 8 },
  { slug: 'inner-join', name: 'INNER JOIN', description: 'Kết nối dữ liệu khớp nhau giữa 2 hoặc nhiều bảng theo khóa.', order_index: 9 },
  { slug: 'left-right-join', name: 'LEFT JOIN, RIGHT JOIN', description: 'Giữ lại toàn bộ bản ghi từ bảng chính để phát hiện dữ liệu thiếu.', order_index: 10 },
  { slug: 'self-join', name: 'SELF JOIN', description: 'Kết nối một bảng với chính nó để biểu diễn quan hệ phân cấp.', order_index: 11 },
  { slug: 'union', name: 'UNION', description: 'Gộp kết quả từ nhiều câu truy vấn SELECT cùng cấu trúc cột.', order_index: 12 },
  { slug: 'case-when', name: 'CASE WHEN', description: 'Rẽ nhánh điều kiện trực tiếp trong SQL để phân loại và tính toán.', order_index: 13 },
  { slug: 'cte', name: 'CTE', description: 'Tách truy vấn phức tạp thành các bước rõ ràng bằng mệnh đề WITH.', order_index: 14 },
  { slug: 'window-functions', name: 'Window Functions', description: 'Xếp hạng và tính toán trượt theo từng nhóm mà không làm mất dòng.', order_index: 15 },
  { slug: 'index', name: 'Index', description: 'Nguyên lý chỉ mục B-Tree giúp tăng tốc độ đọc và tối ưu truy vấn.', order_index: 16 },
  { slug: 'transactions', name: 'Transactions', description: 'Đảm bảo toàn vẹn dữ liệu với ACID, COMMIT và ROLLBACK.', order_index: 17 },
  { slug: 'database-design', name: 'Database Design', description: 'Thiết kế lược đồ chuẩn hóa 1NF-3NF, khóa chính/ngoại và quan hệ.', order_index: 18 },
];

export const LESSONS: LessonSeed[] = [
  // DAY 1
  {
    topic_slug: 'select-from-where',
    day_number: 1,
    slot_number: 1,
    title: 'SELECT và FROM — Lấy dữ liệu từ bảng',
    theory_md: `Mọi câu truy vấn đọc dữ liệu trong SQL đều bắt đầu bằng hai mệnh đề cốt lõi: **SELECT** (chọn cột muốn hiển thị) và **FROM** (chọn bảng nguồn chứa dữ liệu).\n\nBạn có thể dùng dấu \`*\` để lấy tất cả các cột, nhưng trong thực tế nên liệt kê rõ tên cột để truy vấn gọn nhẹ và dễ bảo trì. Ngoài ra, từ khóa \`AS\` giúp đặt tên hiển thị (alias) thân thiện hơn cho cột.`,
    syntax_sql: `SELECT cot_1, cot_2 AS BiDanh\nFROM ten_bang;`,
    example_sql: `SELECT empSSN AS 'Mã NV', empName AS 'Tên NV', salary\nFROM tblEmployee;`,
    component_breakdown: [
      { token: 'SELECT', meaning: 'Chỉ định danh sách các cột hoặc biểu thức cần trả về.' },
      { token: 'AS', meaning: 'Đặt bí danh (tên hiển thị mới) cho cột trong kết quả.' },
      { token: 'FROM tblEmployee', meaning: 'Xác định bảng dữ liệu nguồn cần truy vấn.' },
      { token: ';', meaning: 'Dấu kết thúc câu lệnh SQL.' },
    ],
    common_mistakes: [
      'Dùng SELECT * trên bảng hàng triệu dòng gây tốn băng thông và bộ nhớ.',
      'Viết sai chính tả tên cột hoặc tên bảng.',
      'Quên dấu phẩy ngăn cách giữa các cột trong mệnh đề SELECT.',
    ],
    real_world_example: 'Xuất danh sách nhân viên gồm Mã NV, Họ tên và Email để gửi cho bộ phận hành chính làm thẻ nhân viên.',
  },
  {
    topic_slug: 'select-from-where',
    day_number: 1,
    slot_number: 2,
    title: 'WHERE và các toán tử so sánh',
    theory_md: `Mệnh đề **WHERE** dùng để lọc các dòng dữ liệu thỏa mãn một điều kiện cụ thể trước khi hiển thị.\n\nCác toán tử so sánh phổ biến gồm: \`=\` (bằng), \`<>\` hoặc \`!=\` (khác), \`>\`, \`<\`, \`>=\`, \`<=\`. Chuỗi ký tự phải đặt trong dấu nháy đơn \`'...' \`. Lưu ý SQLite thực thi \`FROM -> WHERE -> SELECT\`, vì vậy không thể dùng alias của SELECT bên trong WHERE.`,
    syntax_sql: `SELECT cot_1, cot_2\nFROM ten_bang\nWHERE dieu_kien;`,
    example_sql: `SELECT empName, salary, empSex\nFROM tblEmployee\nWHERE salary > 30000;`,
    component_breakdown: [
      { token: 'WHERE', meaning: 'Mệnh đề lọc từng dòng theo biểu thức logic đúng/sai.' },
      { token: 'salary > 30000', meaning: 'Chỉ giữ lại những nhân viên có lương lớn hơn 30.000.' },
    ],
    common_mistakes: [
      'Dùng dấu nháy kép "..." thay vì nháy đơn \'...\' cho chuỗi văn bản.',
      'Dùng bí danh (alias) khai báo ở SELECT bên trong mệnh đề WHERE.',
      'Dùng = NULL thay vì IS NULL để kiểm tra giá trị rỗng.',
    ],
    real_world_example: 'Bộ phận tài chính cần lọc ra toàn bộ nhân viên có mức lương trên 30.000 để rà soát ngân sách thưởng.',
  },

  // DAY 2
  {
    topic_slug: 'and-or-not',
    day_number: 2,
    slot_number: 1,
    title: 'Kết hợp điều kiện với AND, OR, NOT',
    theory_md: `Khi cần lọc theo nhiều tiêu chí cùng lúc, ta kết hợp bằng toán tử logic:\n- **AND**: Đúng khi TẤT CẢ điều kiện đều đúng.\n- **OR**: Đúng khi ÍT NHẤT MỘT điều kiện đúng.\n- **NOT**: Đảo ngược kết quả đúng/sai.\n\n**Quan trọng:** \`AND\` có độ ưu tiên cao hơn \`OR\`. Luôn dùng dấu ngoặc đơn \`()\` khi kết hợp cả AND và OR để tránh sai logic.`,
    syntax_sql: `SELECT *\nFROM ten_bang\nWHERE dieu_kien_1 AND (dieu_kien_2 OR dieu_kien_3);`,
    example_sql: `SELECT empName, empSex, salary, address\nFROM tblEmployee\nWHERE salary > 15000\n  AND (address LIKE '%TP.HCM%' OR address LIKE '%Hà Nội%');`,
    component_breakdown: [
      { token: 'AND', meaning: 'Yêu cầu cả hai vế đều thỏa mãn.' },
      { token: 'OR', meaning: 'Chỉ cần một trong hai vế thỏa mãn.' },
      { token: '( ... )', meaning: 'Nhóm điều kiện OR lại để đánh giá trước khi kết hợp với AND.' },
    ],
    common_mistakes: [
      'Quên ngoặc đơn khi trộn AND và OR khiến SQL hiểu sai ý nghĩa lọc.',
      'Viết WHERE depNum = 1 AND depNum = 2 (một dòng không thể vừa thuộc phòng 1 vừa thuộc phòng 2).',
    ],
    real_world_example: 'Lọc nhân viên nữ có mức lương trên 3.000 hoặc tìm ứng viên ở TP.HCM hay Hà Nội đạt yêu cầu kinh nghiệm.',
  },
  {
    topic_slug: 'order-by-distinct-top',
    day_number: 2,
    slot_number: 2,
    title: 'ORDER BY và ASC / DESC',
    theory_md: `SQL không đảm bảo thứ tự các dòng trả về trừ khi bạn dùng **ORDER BY**.\n- \`ASC\`: Sắp xếp tăng dần (mặc định).\n- \`DESC\`: Sắp xếp giảm dần.\n\nBạn có thể sắp xếp theo **nhiều cột** cùng lúc: khi các dòng bằng nhau ở cột thứ nhất, SQL sẽ dùng cột thứ hai để phân định thứ tự.`,
    syntax_sql: `SELECT cot_1, cot_2\nFROM ten_bang\nORDER BY cot_1 ASC, cot_2 DESC;`,
    example_sql: `SELECT empName, salary, empStartDate\nFROM tblEmployee\nWHERE empSex = 'Nữ'\nORDER BY empStartDate DESC, salary ASC;`,
    component_breakdown: [
      { token: 'ORDER BY', meaning: 'Luôn đứng sau WHERE (và GROUP BY/HAVING) để sắp xếp kết quả.' },
      { token: 'empStartDate DESC', meaning: 'Ngày vào làm mới nhất đứng trước.' },
      { token: 'salary ASC', meaning: 'Nếu cùng ngày vào làm thì lương thấp hơn đứng trước.' },
    ],
    common_mistakes: [
      'Đặt ORDER BY trước WHERE gây lỗi cú pháp.',
      'Quên ghi DESC ở từng cột (viết ORDER BY a, b DESC thì chỉ có b giảm dần, a vẫn tăng dần).',
    ],
    real_world_example: 'Xếp hạng bảng lương theo phòng ban và thời gian gắn bó của nhân viên để xét tăng lương định kỳ.',
  },

  // DAY 3
  {
    topic_slug: 'like-in-between-null',
    day_number: 3,
    slot_number: 1,
    title: 'LIKE và Wildcards — Tìm kiếm theo mẫu',
    theory_md: `Toán tử **LIKE** cho phép tìm kiếm chuỗi theo mẫu ký tự đại diện (wildcard):\n- \`%\`: Đại diện cho 0, 1 hoặc nhiều ký tự bất kỳ.\n- \`_\`: Đại diện cho ĐÚNG 1 ký tự bất kỳ.\n\nVí dụ: \`'Nguyễn%'\` (bắt đầu bằng Nguyễn), \`'%Giang'\` (kết thúc bằng Giang), \`'%Hoàng%'\` (chứa Hoàng).`,
    syntax_sql: `SELECT *\nFROM ten_bang\nWHERE cot_chuoi LIKE '%tu_khoa%';`,
    example_sql: `SELECT empName, address\nFROM tblEmployee\nWHERE empName LIKE '% Hồng %';`,
    component_breakdown: [
      { token: 'LIKE', meaning: 'So khớp chuỗi với mẫu thay vì so sánh bằng tuyệt đối.' },
      { token: '%', meaning: 'Khớp bất kỳ chuỗi ký tự nào trước/sau từ khóa.' },
    ],
    common_mistakes: [
      'Dùng dấu = thay vì LIKE khi có ký tự %.',
      'Quên khoảng trắng khi tìm chữ lót (ví dụ %Hồng% sẽ khớp nhầm cả tên đầu hoặc tên cuối).',
    ],
    real_world_example: 'Thanh tìm kiếm khách hàng theo họ, tên đệm hoặc địa chỉ quận/thành phố trong hệ thống CRM.',
  },
  {
    topic_slug: 'like-in-between-null',
    day_number: 3,
    slot_number: 2,
    title: 'IS NULL và IS NOT NULL',
    theory_md: `Trong SQL, **NULL** có nghĩa là *chưa có dữ liệu* hoặc *không xác định*, **không phải** số 0 hay chuỗi rỗng \`''\`.\n\nVì NULL không bằng bất kỳ giá trị nào (kể cả chính nó), phép so sánh \`= NULL\` hay \`<> NULL\` luôn trả về UNKNOWN (không khớp dòng nào). Bắt buộc phải dùng **IS NULL** hoặc **IS NOT NULL**.`,
    syntax_sql: `SELECT *\nFROM ten_bang\nWHERE cot IS NULL;`,
    example_sql: `SELECT empSSN, empName, supervisorSSN\nFROM tblEmployee\nWHERE supervisorSSN IS NULL;`,
    component_breakdown: [
      { token: 'IS NULL', meaning: 'Kiểm tra cột không có giá trị (để trống).' },
      { token: 'IS NOT NULL', meaning: 'Kiểm tra cột đã có giá trị hợp lệ.' },
    ],
    common_mistakes: [
      'Viết WHERE supervisorSSN = NULL khiến truy vấn luôn trả về 0 dòng.',
      'Nhầm lẫn giữa chuỗi rỗng \'\' và NULL.',
    ],
    real_world_example: 'Tìm các nhân viên cấp cao nhất (chưa có người quản lý trực tiếp) hoặc các đơn hàng chưa có ngày giao.',
  },

  // DAY 4
  {
    topic_slug: 'order-by-distinct-top',
    day_number: 4,
    slot_number: 1,
    title: 'DISTINCT và TOP / LIMIT',
    theory_md: `Khi muốn xem các giá trị **duy nhất** (loại bỏ trùng lặp), dùng **SELECT DISTINCT**. Khi chỉ muốn lấy **N dòng đầu tiên** (ví dụ Top 5, Top 10), SQL Server dùng \`SELECT TOP N\`, còn SQLite/PostgreSQL/MySQL dùng \`LIMIT N\` ở cuối câu.\n\nTrên nền tảng này bạn có thể luyện tập thoải mái cả \`TOP N\` lẫn \`LIMIT N\`.`,
    syntax_sql: `-- Loại bỏ trùng lặp\nSELECT DISTINCT cot FROM ten_bang;\n\n-- Giới hạn N dòng\nSELECT * FROM ten_bang LIMIT 5; -- hoặc SELECT TOP 5 *`,
    example_sql: `SELECT DISTINCT depNum\nFROM tblEmployee\nORDER BY depNum ASC;`,
    component_breakdown: [
      { token: 'DISTINCT', meaning: 'Chỉ giữ mỗi tổ hợp giá trị khác nhau một lần.' },
      { token: 'LIMIT 5 / TOP 5', meaning: 'Cắt kết quả lấy đúng 5 dòng đầu tiên.' },
    ],
    common_mistakes: [
      'Dùng TOP/LIMIT mà không có ORDER BY nên kết quả không ổn định.',
      'Hiểu nhầm DISTINCT chỉ áp dụng cho cột đứng ngay sau nó (thực tế áp dụng cho cả dòng).',
    ],
    real_world_example: 'Hiển thị danh sách 10 nhân viên có mức lương cao nhất hoặc danh sách các mã phòng ban đang hoạt động.',
  },
  {
    topic_slug: 'like-in-between-null',
    day_number: 4,
    slot_number: 2,
    title: 'IN, BETWEEN và hàm ngày tháng',
    theory_md: `Thay vì viết nhiều \`OR\`, dùng **IN (v1, v2, ...)** giúp câu SQL ngắn gọn hơn. Dùng **BETWEEN a AND b** để lọc khoảng giá trị (bao gồm cả hai đầu mút a và b).\n\nNgoài ra, các hàm ngày tháng như \`YEAR()\`, \`MONTH()\`, \`DAY()\`, \`GETDATE()\` giúp tính tuổi, thâm niên hoặc lọc theo tháng sinh cực kỳ tiện lợi.`,
    syntax_sql: `SELECT empName, MONTH(empBirthdate) AS ThangSinh\nFROM tblEmployee\nWHERE depNum IN (1, 2, 3)\n  AND salary BETWEEN 10000 AND 30000;`,
    example_sql: `SELECT empSSN, empName, empBirthdate\nFROM tblEmployee\nWHERE MONTH(empBirthdate) = 2;`,
    component_breakdown: [
      { token: 'IN (1, 2, 3)', meaning: 'Tương đương depNum = 1 OR depNum = 2 OR depNum = 3.' },
      { token: 'BETWEEN 10000 AND 30000', meaning: 'Tương đương salary >= 10000 AND salary <= 30000.' },
      { token: 'MONTH(empBirthdate)', meaning: 'Trích xuất số tháng (1..12) từ ngày sinh.' },
    ],
    common_mistakes: [
      'Dùng BETWEEN với ngày tháng có giờ phút giây có thể làm sót bản ghi cuối ngày.',
      'Dùng NOT IN với danh sách có chứa NULL (sẽ trả về rỗng!).',
    ],
    real_world_example: 'Tìm tất cả nhân viên sinh nhật trong tháng hiện tại để gửi quà hoặc email chúc mừng tự động.',
  },

  // DAY 5
  {
    topic_slug: 'aggregate-functions',
    day_number: 5,
    slot_number: 1,
    title: 'COUNT, SUM và AVG',
    theory_md: `Hàm tổng hợp (Aggregate Functions) gom nhiều dòng thành một con số thống kê duy nhất:\n- **COUNT(*)**: Đếm tổng số dòng (kể cả NULL).\n- **COUNT(cot)**: Đếm số dòng khác NULL ở cột đó.\n- **COUNT(DISTINCT cot)**: Đếm số giá trị khác nhau.\n- **SUM(cot)** & **AVG(cot)**: Tính tổng và trung bình cộng (tự bỏ qua NULL).`,
    syntax_sql: `SELECT COUNT(*) AS SL, SUM(salary) AS Tong, AVG(salary) AS TB\nFROM tblEmployee;`,
    example_sql: `SELECT COUNT(*) AS SoLuongNV, COUNT(DISTINCT empSex) AS SoGioiTinh\nFROM tblEmployee;`,
    component_breakdown: [
      { token: 'COUNT(*)', meaning: 'Đếm toàn bộ bản ghi thỏa điều kiện WHERE.' },
      { token: 'SUM(salary)', meaning: 'Cộng dồn lương của tất cả nhân viên.' },
      { token: 'AVG(salary)', meaning: 'Tính mức lương trung bình.' },
    ],
    common_mistakes: [
      'Nhầm lẫn COUNT(*) và COUNT(supervisorSSN) — cột có NULL sẽ bị bỏ qua.',
      'Chọn thêm cột thường bên cạnh COUNT(*) mà không dùng GROUP BY.',
    ],
    real_world_example: 'Báo cáo tổng quỹ lương công ty phải trả hàng tháng và tổng số nhân sự hiện tại.',
  },
  {
    topic_slug: 'aggregate-functions',
    day_number: 5,
    slot_number: 2,
    title: 'MIN, MAX và kết hợp với WHERE',
    theory_md: `**MIN(cot)** trả về giá trị nhỏ nhất, **MAX(cot)** trả về giá trị lớn nhất (áp dụng được cho cả số, ngày tháng và chuỗi).\n\nKhi kết hợp với **WHERE**, SQL sẽ lọc dòng trước rồi mới tính MIN/MAX/COUNT/SUM trên tập dữ liệu đã lọc đó.`,
    syntax_sql: `SELECT MIN(salary) AS LuongMin, MAX(salary) AS LuongMax\nFROM tblEmployee\nWHERE empSex = 'Nữ';`,
    example_sql: `SELECT COUNT(*) AS SLNV,\n       MIN(salary) AS LuongMin,\n       MAX(salary) AS LuongMax,\n       AVG(salary) AS LuongTB,\n       SUM(salary) AS TongLuong\nFROM tblEmployee;`,
    component_breakdown: [
      { token: 'MIN(salary)', meaning: 'Mức lương thấp nhất.' },
      { token: 'MAX(salary)', meaning: 'Mức lương cao nhất.' },
    ],
    common_mistakes: [
      'Dùng WHERE salary = MAX(salary) — không được phép gọi hàm tổng hợp trực tiếp trong WHERE (phải dùng subquery).',
    ],
    real_world_example: 'Lập bảng thống kê nhanh khoảng lương (min, max, trung bình, tổng) cho báo cáo HR hàng quý.',
  },

  // DAY 6
  {
    topic_slug: 'group-by-having',
    day_number: 6,
    slot_number: 1,
    title: 'Gom nhóm dữ liệu với GROUP BY',
    theory_md: `**GROUP BY** chia dữ liệu thành các nhóm có cùng giá trị ở một hoặc nhiều cột, sau đó áp dụng hàm tổng hợp cho **từng nhóm riêng biệt**.\n\nQuy tắc vàng: Mọi cột xuất hiện trong \`SELECT\` mà không nằm trong hàm tổng hợp (COUNT/SUM/AVG/MIN/MAX) **bắt buộc** phải nằm trong \`GROUP BY\`.`,
    syntax_sql: `SELECT cot_nhom, COUNT(*) AS SoLuong\nFROM ten_bang\nGROUP BY cot_nhom;`,
    example_sql: `SELECT depNum, COUNT(*) AS SoLuongNV, AVG(salary) AS LuongTB\nFROM tblEmployee\nGROUP BY depNum;`,
    component_breakdown: [
      { token: 'GROUP BY depNum', meaning: 'Tạo một nhóm kết quả cho mỗi mã phòng ban.' },
      { token: 'COUNT(*)', meaning: 'Đếm số nhân viên bên trong từng phòng ban.' },
    ],
    common_mistakes: [
      'Liệt kê cột empName trong SELECT khi chỉ GROUP BY depNum.',
      'Nhầm rằng ORDER BY phải đứng trước GROUP BY (đúng phải là GROUP BY rồi mới ORDER BY).',
    ],
    real_world_example: 'Thống kê số lượng nhân sự, tổng lương và lương trung bình của từng phòng ban.',
  },
  {
    topic_slug: 'group-by-having',
    day_number: 6,
    slot_number: 2,
    title: 'Lọc nhóm với HAVING',
    theory_md: `**WHERE** lọc từng dòng **trước khi** gom nhóm, còn **HAVING** lọc các nhóm **sau khi** đã tính xong hàm tổng hợp.\n\nThứ tự thực thi đầy đủ: \`FROM -> WHERE -> GROUP BY -> HAVING -> SELECT -> ORDER BY\`.`,
    syntax_sql: `SELECT depNum, COUNT(*) AS SLNV\nFROM tblEmployee\nGROUP BY depNum\nHAVING COUNT(*) > 4;`,
    example_sql: `SELECT depNum, COUNT(*) AS SLNV, SUM(salary) AS TongLuong\nFROM tblEmployee\nGROUP BY depNum\nHAVING COUNT(*) > 4\nORDER BY SLNV DESC;`,
    component_breakdown: [
      { token: 'HAVING COUNT(*) > 4', meaning: 'Chỉ giữ lại những phòng ban có nhiều hơn 4 nhân viên.' },
    ],
    common_mistakes: [
      'Đặt điều kiện COUNT(*) > 4 vào WHERE sẽ gây lỗi cú pháp.',
      'Dùng HAVING cho điều kiện lọc dòng bình thường (như empSex = \'Nữ\') làm giảm hiệu năng thay vì đặt trong WHERE.',
    ],
    real_world_example: 'Tìm các phòng ban có quy mô trên 4 người hoặc những chi nhánh có doanh thu tháng vượt 1 tỷ.',
  },

  // DAY 7
  {
    topic_slug: 'subquery',
    day_number: 7,
    slot_number: 1,
    title: 'Subquery với IN và giá trị đơn',
    theory_md: `**Subquery (truy vấn lồng)** là một câu SELECT đặt bên trong dấu ngoặc đơn của một câu SELECT khác.\n- **Scalar subquery**: Trả về đúng 1 giá trị (dùng với \`=\`, \`>\`, \`<\`).\n- **Multi-row subquery**: Trả về 1 cột gồm nhiều dòng (dùng với \`IN\`, \`NOT IN\`).`,
    syntax_sql: `SELECT *\nFROM tblEmployee\nWHERE empSSN IN (SELECT mgrSSN FROM tblDepartment);`,
    example_sql: `SELECT empName\nFROM tblEmployee\nWHERE empSSN IN (\n  SELECT DISTINCT supervisorSSN\n  FROM tblEmployee\n  WHERE supervisorSSN IS NOT NULL\n);`,
    component_breakdown: [
      { token: 'IN (SELECT ...)', meaning: 'Kiểm tra giá trị empSSN có nằm trong tập kết quả của truy vấn con không.' },
      { token: 'WHERE supervisorSSN IS NOT NULL', meaning: 'Loại bỏ giá trị NULL để tránh kết quả bất thường.' },
    ],
    common_mistakes: [
      'Dùng toán tử = cho subquery trả về nhiều hơn 1 dòng.',
      'Dùng NOT IN khi subquery có khả năng trả về NULL — toàn bộ truy vấn sẽ trả về 0 dòng!',
    ],
    real_world_example: 'Tìm danh sách nhân viên đang giữ chức quản lý phòng ban hoặc có tham gia ít nhất một dự án.',
  },
  {
    topic_slug: 'subquery',
    day_number: 7,
    slot_number: 2,
    title: 'Subquery trong HAVING và FROM',
    theory_md: `Subquery không chỉ dùng trong \`WHERE\`, mà còn rất mạnh trong **HAVING** (so sánh thống kê nhóm với thống kê toàn công ty) và trong **FROM** (tạo bảng tạm - Derived Table).`,
    syntax_sql: `SELECT depNum, AVG(salary) AS LuongTB_Phong\nFROM tblEmployee\nGROUP BY depNum\nHAVING AVG(salary) > (SELECT AVG(salary) FROM tblEmployee);`,
    example_sql: `SELECT depNum, AVG(salary) AS LuongTB_Phong\nFROM tblEmployee\nGROUP BY depNum\nHAVING AVG(salary) > (SELECT AVG(salary) FROM tblEmployee)\nORDER BY LuongTB_Phong ASC;`,
    component_breakdown: [
      { token: '(SELECT AVG(salary) FROM tblEmployee)', meaning: 'Tính mức lương trung bình toàn công ty (1 con số duy nhất).' },
      { token: 'HAVING AVG(salary) > ...', meaning: 'Giữ lại phòng ban có lương TB cao hơn mức TB công ty.' },
    ],
    common_mistakes: [
      'Quên đặt alias cho bảng con khi viết subquery trong mệnh đề FROM.',
    ],
    real_world_example: 'Phát hiện các phòng ban hoặc cửa hàng hoạt động vượt mức trung bình toàn hệ thống.',
  },

  // DAY 8
  {
    topic_slug: 'exists-not-exists',
    day_number: 8,
    slot_number: 1,
    title: 'Correlated Subquery với EXISTS',
    theory_md: `**EXISTS** kiểm tra xem truy vấn con có trả về **ít nhất 1 dòng** hay không. Khác với subquery thường, **Correlated Subquery** tham chiếu trực tiếp đến cột của truy vấn ngoài.\n\nƯu điểm: SQL có thể dừng tìm kiếm ngay khi thấy dòng khớp đầu tiên (*short-circuit*).`,
    syntax_sql: `SELECT *\nFROM tblEmployee E1\nWHERE EXISTS (\n  SELECT 1 FROM tblEmployee E2\n  WHERE E2.empSSN = E1.supervisorSSN AND E2.empSex = 'Nam'\n);`,
    example_sql: `SELECT empSSN, empName, salary\nFROM tblEmployee E1\nWHERE EXISTS (\n  SELECT 1 FROM tblDependent D WHERE D.empSSN = E1.empSSN\n);`,
    component_breakdown: [
      { token: 'EXISTS (...)', meaning: 'Trả về TRUE nếu truy vấn con tìm thấy ít nhất 1 dòng.' },
      { token: 'SELECT 1', meaning: 'Quy ước tối ưu vì EXISTS không quan tâm giá trị cột trả về.' },
      { token: 'D.empSSN = E1.empSSN', meaning: 'Điều kiện tương quan nối bảng trong và bảng ngoài.' },
    ],
    common_mistakes: [
      'Quên đặt bí danh khác nhau (E1, E2) khi bảng trong và ngoài trùng tên.',
      'Quên điều kiện liên kết giữa truy vấn trong và ngoài khiến EXISTS luôn đúng.',
    ],
    real_world_example: 'Lọc nhân viên có người quản lý trực tiếp là nam hoặc khách hàng đã từng phát sinh đơn hàng.',
  },
  {
    topic_slug: 'exists-not-exists',
    day_number: 8,
    slot_number: 2,
    title: 'NOT EXISTS và tránh bẫy NULL',
    theory_md: `Để tìm các bản ghi **không có dữ liệu liên quan** (anti-join), **NOT EXISTS** an toàn hơn nhiều so với **NOT IN**.\n\nLý do: Nếu subquery của \`NOT IN\` chứa dù chỉ một giá trị \`NULL\`, cả điều kiện sẽ bị NULL và trả về **0 dòng**. \`NOT EXISTS\` không hề gặp lỗi này.`,
    syntax_sql: `SELECT e.empSSN, e.empName\nFROM tblEmployee e\nWHERE NOT EXISTS (\n  SELECT 1 FROM tblWorksOn w WHERE w.empSSN = e.empSSN\n);`,
    example_sql: `SELECT empSSN, empName\nFROM tblEmployee e\nWHERE NOT EXISTS (\n  SELECT 1 FROM tblWorksOn w WHERE w.empSSN = e.empSSN\n);`,
    component_breakdown: [
      { token: 'NOT EXISTS', meaning: 'Đúng khi KHÔNG tìm thấy dòng nào khớp trong truy vấn con.' },
    ],
    common_mistakes: [
      'Dùng NOT IN (SELECT supervisorSSN FROM tblEmployee) mà quên lọc IS NOT NULL.',
    ],
    real_world_example: 'Tìm những nhân viên hiện chưa được phân công bất kỳ dự án nào để điều phối nhân lực.',
  },

  // DAY 9
  {
    topic_slug: 'inner-join',
    day_number: 9,
    slot_number: 1,
    title: 'INNER JOIN hai bảng',
    theory_md: `**INNER JOIN** kết hợp dữ liệu từ 2 bảng dựa trên điều kiện khớp khóa (thường là khóa ngoại = khóa chính). Chỉ những dòng **có mặt và khớp ở cả hai bảng** mới xuất hiện trong kết quả.`,
    syntax_sql: `SELECT e.empName, d.depName\nFROM tblEmployee e\nINNER JOIN tblDepartment d ON e.depNum = d.depNum;`,
    example_sql: `SELECT e.empName, d.depName\nFROM tblEmployee e\nINNER JOIN tblDepartment d ON e.depNum = d.depNum;`,
    component_breakdown: [
      { token: 'e, d', meaning: 'Bí danh ngắn gọn cho bảng giúp câu lệnh rõ ràng.' },
      { token: 'INNER JOIN', meaning: 'Chỉ giữ lại các cặp dòng khớp điều kiện ON.' },
      { token: 'ON e.depNum = d.depNum', meaning: 'Điều kiện liên kết giữa khóa ngoại và khóa chính.' },
    ],
    common_mistakes: [
      'Quên mệnh đề ON tạo ra tích Descartes (Cross Join) làm bùng nổ số dòng.',
      'Chọn cột trùng tên (như depNum) mà không ghi rõ tên bảng/alias phía trước.',
    ],
    real_world_example: 'Hiển thị báo cáo tên nhân viên kèm tên phòng ban thay vì chỉ hiển thị mã số khó đọc.',
  },
  {
    topic_slug: 'inner-join',
    day_number: 9,
    slot_number: 2,
    title: 'INNER JOIN nhiều bảng liên tiếp',
    theory_md: `Trong cơ sở dữ liệu chuẩn hóa, thông tin thường nằm rải rác ở 3–5 bảng. Ta có thể nối chuỗi nhiều **INNER JOIN** để ghép toàn bộ bức tranh dữ liệu lại với nhau.`,
    syntax_sql: `SELECT ...\nFROM BangA a\nINNER JOIN BangB b ON a.id = b.a_id\nINNER JOIN BangC c ON b.c_id = c.id;`,
    example_sql: `SELECT p.proName, e.empName, d.depName\nFROM tblWorksOn w\nINNER JOIN tblProject p ON w.proNum = p.proNum\nINNER JOIN tblEmployee e ON w.empSSN = e.empSSN\nINNER JOIN tblDepartment d ON e.depNum = d.depNum;`,
    component_breakdown: [
      { token: 'tblWorksOn w', meaning: 'Bảng trung gian lưu quan hệ nhiều-nhiều giữa nhân viên và dự án.' },
      { token: '3x INNER JOIN', meaning: 'Ghép tên dự án, tên nhân viên và tên phòng ban vào cùng 1 dòng.' },
    ],
    common_mistakes: [
      'Nối nhầm cột giữa các bảng cùng kiểu số nguyên (ví dụ nhầm proNum với locNum).',
      'Không nhận ra INNER JOIN sẽ làm mất nhân viên chưa có dự án.',
    ],
    real_world_example: 'Xuất bảng phân công dự án chi tiết gồm: Tên dự án, Nhân viên phụ trách và Phòng ban của họ.',
  },

  // DAY 10
  {
    topic_slug: 'left-right-join',
    day_number: 10,
    slot_number: 1,
    title: 'LEFT JOIN và phát hiện dữ liệu thiếu',
    theory_md: `**LEFT JOIN** (LEFT OUTER JOIN) giữ lại **TẤT CẢ** các dòng của bảng bên trái, ngay cả khi không có dòng nào khớp ở bảng bên phải (khi đó các cột bảng phải sẽ mang giá trị \`NULL\`).\n\nRất hữu ích khi dùng với \`COUNT(b.id)\` để đếm cả trường hợp bằng **0**.`,
    syntax_sql: `SELECT a.ten, COUNT(b.id) AS SoLuong\nFROM BangTrai a\nLEFT JOIN BangPhai b ON a.id = b.a_id\nGROUP BY a.id, a.ten;`,
    example_sql: `SELECT e.empName, COUNT(w.proNum) AS SoLuongDuAn\nFROM tblEmployee e\nLEFT JOIN tblWorksOn w ON e.empSSN = w.empSSN\nGROUP BY e.empSSN, e.empName;`,
    component_breakdown: [
      { token: 'LEFT JOIN', meaning: 'Giữ nguyên cả nhân viên không tham gia dự án nào.' },
      { token: 'COUNT(w.proNum)', meaning: 'Đếm số dự án thực tế (trả về 0 cho NULL, khác với COUNT(*) trả về 1!).' },
    ],
    common_mistakes: [
      'Dùng COUNT(*) với LEFT JOIN khiến nhân viên chưa có dự án bị đếm nhầm thành 1.',
      'Đặt điều kiện lọc bảng phải trong WHERE thay vì ON khiến LEFT JOIN biến thành INNER JOIN.',
    ],
    real_world_example: 'Thống kê tất cả dự án và số lượng người tham gia, kể cả dự án mới khởi tạo chưa có nhân sự.',
  },
  {
    topic_slug: 'left-right-join',
    day_number: 10,
    slot_number: 2,
    title: 'RIGHT JOIN và tương đương với LEFT JOIN',
    theory_md: `**RIGHT JOIN** giữ lại toàn bộ dòng của bảng bên phải và ghép dữ liệu khớp từ bảng bên trái.\n\nTrong thực tế, hầu hết kỹ sư ưu tiên viết lại **RIGHT JOIN** thành **LEFT JOIN** bằng cách đảo thứ tự hai bảng để câu truy vấn dễ đọc hơn từ trên xuống dưới (và tương thích tốt với mọi hệ quản trị CSDL, kể cả các bản SQLite cũ).`,
    syntax_sql: `-- Tương đương giữa RIGHT JOIN và LEFT JOIN:\nSELECT p.proName, w.empSSN\nFROM tblWorksOn w\nRIGHT JOIN tblProject p ON w.proNum = p.proNum;\n\n-- Cách viết dễ đọc hơn:\nSELECT p.proName, w.empSSN\nFROM tblProject p\nLEFT JOIN tblWorksOn w ON p.proNum = w.proNum;`,
    example_sql: `SELECT p.proName, COUNT(w.empSSN) AS SoLuongNhanVien\nFROM tblWorksOn w\nRIGHT JOIN tblProject p ON w.proNum = p.proNum\nGROUP BY p.proNum, p.proName;`,
    component_breakdown: [
      { token: 'RIGHT JOIN', meaning: 'Giữ lại toàn bộ bản ghi ở bảng tblProject bên phải.' },
      { token: 'GROUP BY p.proNum, p.proName', meaning: 'Tránh gộp nhầm hai dự án khác nhau có cùng tên.' },
    ],
    common_mistakes: [
      'Lẫn lộn giữa LEFT JOIN và RIGHT JOIN khi nối 3-4 bảng liên tiếp.',
    ],
    real_world_example: 'Đối soát danh mục sản phẩm chuẩn với bảng doanh số để tìm mặt hàng không bán được đơn nào.',
  },

  // DAY 11
  {
    topic_slug: 'self-join',
    day_number: 11,
    slot_number: 1,
    title: 'SELF JOIN cơ bản — Nhân viên và Quản lý',
    theory_md: `**SELF JOIN** là kỹ thuật kết nối một bảng với **chính nó** bằng cách đặt hai bí danh khác nhau (ví dụ \`e1\` là nhân viên, \`e2\` là người quản lý).\n\nNên dùng **LEFT JOIN** để không làm mất sếp lớn nhất (người có \`supervisorSSN IS NULL\`).`,
    syntax_sql: `SELECT e1.empName AS NhanVien, e2.empName AS QuanLy\nFROM tblEmployee e1\nLEFT JOIN tblEmployee e2 ON e1.supervisorSSN = e2.empSSN;`,
    example_sql: `SELECT e1.empName AS NhanVien, e2.empName AS QuanLy\nFROM tblEmployee e1\nLEFT JOIN tblEmployee e2 ON e1.supervisorSSN = e2.empSSN;`,
    component_breakdown: [
      { token: 'e1', meaning: 'Đại diện cho bản ghi nhân viên.' },
      { token: 'e2', meaning: 'Đại diện cho bản ghi người quản lý trực tiếp.' },
      { token: 'LEFT JOIN', meaning: 'Giữ lại cả giám đốc không có cấp trên (QuanLy = NULL).' },
    ],
    common_mistakes: [
      'Quên đặt alias dẫn đến lỗi ambiguous column name.',
      'Dùng INNER JOIN làm biến mất nhân viên cấp cao nhất.',
    ],
    real_world_example: 'Hiển thị sơ đồ tổ chức (org chart), cây danh mục cha-con hoặc chuỗi giới thiệu khách hàng.',
  },
  {
    topic_slug: 'self-join',
    day_number: 11,
    slot_number: 2,
    title: 'SELF JOIN để so sánh các dòng cùng bảng',
    theory_md: `Ngoài quan hệ cha-con, SELF JOIN còn dùng để tìm **cặp bản ghi** trong cùng một bảng thỏa mãn điều kiện nào đó (ví dụ: nhân viên có lương cao hơn sếp của mình, hoặc hai nhân viên ở cùng phòng ban).`,
    syntax_sql: `SELECT e1.empName AS NhanVien, e1.salary AS LuongNV, e2.empName AS QuanLy, e2.salary AS LuongQL\nFROM tblEmployee e1\nINNER JOIN tblEmployee e2 ON e1.supervisorSSN = e2.empSSN\nWHERE e1.salary > e2.salary;`,
    example_sql: `SELECT e1.empName AS NV1, e2.empName AS NV2, e1.depNum\nFROM tblEmployee e1\nINNER JOIN tblEmployee e2\n  ON e1.depNum = e2.depNum AND e1.empSSN < e2.empSSN;`,
    component_breakdown: [
      { token: 'e1.empSSN < e2.empSSN', meaning: 'Tránh ghép một người với chính họ và tránh lặp cặp (A, B) và (B, A).' },
    ],
    common_mistakes: [
      'Quên điều kiện e1.empSSN < e2.empSSN tạo ra các cặp trùng lặp và tự ghép với chính mình.',
    ],
    real_world_example: 'Phát hiện giao dịch trùng lặp hoặc nhân viên có thu nhập vượt cấp quản lý trực tiếp.',
  },

  // DAY 12
  {
    topic_slug: 'union',
    day_number: 12,
    slot_number: 1,
    title: 'UNION và UNION ALL',
    theory_md: `**UNION** nối dọc kết quả của 2 hoặc nhiều câu SELECT.\n- **UNION**: Tự động loại bỏ các dòng trùng lặp (tốn thêm bước sort/distinct).\n- **UNION ALL**: Giữ nguyên tất cả các dòng (nhanh hơn).\n\nĐiều kiện bắt buộc: Các câu SELECT phải có **cùng số lượng cột** và kiểu dữ liệu tương thích.`,
    syntax_sql: `SELECT cot_1, cot_2 FROM bang_1\nUNION\nSELECT cot_1, cot_2 FROM bang_2;`,
    example_sql: `SELECT empName AS Ten, 'Nhân viên' AS VaiTro FROM tblEmployee\nUNION ALL\nSELECT depName AS Ten, 'Thân nhân' AS VaiTro FROM tblDependent;`,
    component_breakdown: [
      { token: 'UNION ALL', meaning: 'Gộp toàn bộ dòng từ cả hai bảng mà không lọc trùng.' },
      { token: 'ORDER BY', meaning: 'Nếu dùng sắp xếp, chỉ đặt duy nhất ở cuối câu UNION cuối cùng.' },
    ],
    common_mistakes: [
      'Số cột giữa hai câu SELECT không bằng nhau.',
      'Đặt ORDER BY ở câu SELECT đầu tiên.',
    ],
    real_world_example: 'Tạo danh sách liên lạc chung gồm cả nhân viên, quản lý và người thân để phục vụ sự kiện cuối năm.',
  },
  {
    topic_slug: 'union',
    day_number: 12,
    slot_number: 2,
    title: 'Kết hợp tập kết quả nâng cao',
    theory_md: `Khi ghép các tập kết quả bằng UNION, tên cột hiển thị sẽ lấy theo **câu SELECT đầu tiên**. Bạn có thể thêm một cột nhãn (ví dụ \`'Đang làm dự án'\` vs \`'Chưa có dự án'\`) để phân loại rõ nguồn gốc từng dòng dữ liệu.`,
    syntax_sql: `SELECT empName, 'Phòng 1' AS Nhom FROM tblEmployee WHERE depNum = 1\nUNION\nSELECT empName, 'Lương cao' AS Nhom FROM tblEmployee WHERE salary > 35000;`,
    example_sql: `SELECT empSSN, empName, 'Quản lý phòng ban' AS ChucDanh\nFROM tblEmployee WHERE empSSN IN (SELECT mgrSSN FROM tblDepartment)\nUNION\nSELECT empSSN, empName, 'Lương trên 35k' AS ChucDanh\nFROM tblEmployee WHERE salary > 35000;`,
    component_breakdown: [
      { token: 'ChucDanh', meaning: 'Tên cột lấy từ câu SELECT đầu tiên làm nhãn phân loại.' },
    ],
    common_mistakes: [
      'Dùng UNION khi thực tế không cần khử trùng, làm giảm hiệu năng truy vấn lớn.',
    ],
    real_world_example: 'Gộp lịch sử giao dịch năm 2025 (bảng lưu trữ) và năm 2026 (bảng hoạt động) thành một báo cáo.',
  },

  // DAY 13
  {
    topic_slug: 'case-when',
    day_number: 13,
    slot_number: 1,
    title: 'CASE WHEN — Phân loại dữ liệu có điều kiện',
    theory_md: `**CASE WHEN** hoạt động giống câu lệnh \`if / else if / else\` trong lập trình, cho phép tạo cột tính toán hoặc phân nhóm linh hoạt ngay trong SQL.`,
    syntax_sql: `SELECT empName,\n  CASE\n    WHEN salary >= 30000 THEN 'Cao'\n    WHEN salary >= 15000 THEN 'Trung bình'\n    ELSE 'Cơ bản'\n  END AS MucLuong\nFROM tblEmployee;`,
    example_sql: `SELECT empName, salary,\n  CASE\n    WHEN salary >= 30000 THEN 'Cao'\n    WHEN salary >= 15000 THEN 'Trung bình'\n    ELSE 'Cơ bản'\n  END AS PhanLoaiLuong\nFROM tblEmployee;`,
    component_breakdown: [
      { token: 'CASE ... END', meaning: 'Cặp từ khóa mở và đóng biểu thức điều kiện.' },
      { token: 'WHEN ... THEN ...', meaning: 'Kiểm tra lần lượt từ trên xuống; nhánh đúng đầu tiên sẽ được chọn.' },
      { token: 'ELSE', meaning: 'Giá trị mặc định nếu không nhánh WHEN nào khớp (nếu bỏ qua sẽ trả về NULL).' },
    ],
    common_mistakes: [
      'Quên từ khóa END.',
      'Đặt điều kiện rộng lên trước điều kiện hẹp (ví dụ >= 15000 trước >= 30000).',
    ],
    real_world_example: 'Phân hạng khách hàng (Bạc/Vàng/Kim cương) hoặc bậc lương nhân viên trực tiếp trên dashboard.',
  },
  {
    topic_slug: 'case-when',
    day_number: 13,
    slot_number: 2,
    title: 'Kết hợp CASE WHEN với Aggregate (Pivot)',
    theory_md: `Kết hợp \`SUM(CASE WHEN ... THEN 1 ELSE 0 END)\` là kỹ thuật kinh điển để đếm nhiều điều kiện khác nhau **trên cùng một dòng báo cáo** (kiểu Pivot Table).`,
    syntax_sql: `SELECT depNum,\n  SUM(CASE WHEN empSex = 'Nam' THEN 1 ELSE 0 END) AS SoNam,\n  SUM(CASE WHEN empSex = 'Nữ' THEN 1 ELSE 0 END) AS SoNu\nFROM tblEmployee\nGROUP BY depNum;`,
    example_sql: `SELECT depNum,\n  COUNT(*) AS TongNV,\n  SUM(CASE WHEN empSex = 'Nam' THEN 1 ELSE 0 END) AS SoNam,\n  SUM(CASE WHEN empSex = 'Nữ' THEN 1 ELSE 0 END) AS SoNu\nFROM tblEmployee\nGROUP BY depNum;`,
    component_breakdown: [
      { token: 'SUM(CASE WHEN ... THEN 1 ELSE 0 END)', meaning: 'Cộng 1 cho mỗi dòng thỏa điều kiện, 0 cho dòng không thỏa.' },
    ],
    common_mistakes: [
      'Dùng COUNT(CASE WHEN ... THEN 1 ELSE 0 END) — sai vì COUNT đếm cả số 0! (Nếu dùng COUNT phải bỏ ELSE 0 để trả về NULL).',
    ],
    real_world_example: 'Báo cáo cơ cấu giới tính Nam/Nữ hoặc số đơn Thành công/Hủy theo từng tháng.',
  },

  // DAY 14
  {
    topic_slug: 'cte',
    day_number: 14,
    slot_number: 1,
    title: 'CTE — Common Table Expressions (WITH ... AS)',
    theory_md: `**CTE** (bắt đầu bằng từ khóa \`WITH\`) cho phép đặt tên cho một bảng kết quả tạm thời để tái sử dụng trong câu truy vấn ngay sau đó. CTE giúp thay thế các subquery lồng nhau rối rắm bằng cấu trúc từng bước cực kỳ dễ đọc.`,
    syntax_sql: `WITH TenCTE AS (\n  SELECT ... FROM ...\n)\nSELECT * FROM TenCTE;`,
    example_sql: `WITH DeptStats AS (\n  SELECT depNum, AVG(salary) AS AvgSalary\n  FROM tblEmployee\n  GROUP BY depNum\n)\nSELECT d.depName, ROUND(s.AvgSalary, 2) AS LuongTB\nFROM DeptStats s\nINNER JOIN tblDepartment d ON s.depNum = d.depNum\nORDER BY s.AvgSalary DESC;`,
    component_breakdown: [
      { token: 'WITH DeptStats AS (...)', meaning: 'Định nghĩa tập dữ liệu tạm có tên DeptStats.' },
      { token: 'SELECT ... FROM DeptStats', meaning: 'Truy vấn CTE giống hệt như một bảng bình thường.' },
    ],
    common_mistakes: [
      'Đặt dấu chấm phẩy ; giữa CTE và câu SELECT chính.',
      'Tưởng CTE tồn tại vĩnh viễn sau câu lệnh (thực tế CTE chỉ sống trong 1 câu truy vấn).',
    ],
    real_world_example: 'Viết báo cáo phân tích nhiều bước: tính doanh thu từng chi nhánh -> lọc top -> so sánh với kỳ trước.',
  },
  {
    topic_slug: 'cte',
    day_number: 14,
    slot_number: 2,
    title: 'Chuỗi nhiều CTE liên tiếp',
    theory_md: `Bạn có thể định nghĩa **nhiều CTE** trong cùng một câu \`WITH\`, cách nhau bằng dấu phẩy. CTE phía sau có thể truy vấn trực tiếp kết quả từ CTE phía trước.`,
    syntax_sql: `WITH Step1 AS (...),\n     Step2 AS (SELECT * FROM Step1 WHERE ...)\nSELECT * FROM Step2;`,
    example_sql: `WITH EmpHours AS (\n  SELECT empSSN, SUM(workHours) AS TotalHours\n  FROM tblWorksOn\n  GROUP BY empSSN\n),\nCompanyAvg AS (\n  SELECT AVG(TotalHours) AS AvgHours FROM EmpHours\n)\nSELECT e.empName, eh.TotalHours\nFROM EmpHours eh\nINNER JOIN tblEmployee e ON eh.empSSN = e.empSSN\nWHERE eh.TotalHours > (SELECT AvgHours FROM CompanyAvg);`,
    component_breakdown: [
      { token: 'EmpHours, CompanyAvg', meaning: 'Hai CTE nối tiếp nhau phân tách bằng dấu phẩy.' },
    ],
    common_mistakes: [
      'Lặp lại từ khóa WITH trước CTE thứ hai (chỉ viết WITH đúng 1 lần ở đầu).',
    ],
    real_world_example: 'Tìm những nhân viên có tổng số giờ tham gia dự án cao hơn mức trung bình toàn công ty.',
  },

  // DAY 15
  {
    topic_slug: 'window-functions',
    day_number: 15,
    slot_number: 1,
    title: 'Hàm xếp hạng: ROW_NUMBER, RANK, DENSE_RANK',
    theory_md: `**Window Functions** tính toán trên một tập dòng liên quan mà **không gộp mất dòng** như GROUP BY.\n- \`ROW_NUMBER()\`: Đánh số liên tục 1, 2, 3, 4 (không trùng).\n- \`RANK()\`: Đồng hạng sẽ nhảy số (1, 1, 3).\n- \`DENSE_RANK()\`: Đồng hạng không nhảy số (1, 1, 2).`,
    syntax_sql: `SELECT empName, depNum, salary,\n  ROW_NUMBER() OVER (PARTITION BY depNum ORDER BY salary DESC) AS RowNum\nFROM tblEmployee;`,
    example_sql: `SELECT empName, depNum, salary,\n  RANK() OVER (PARTITION BY depNum ORDER BY salary DESC) AS HangLuong\nFROM tblEmployee;`,
    component_breakdown: [
      { token: 'OVER (...)', meaning: 'Định nghĩa "cửa sổ" dữ liệu để hàm hoạt động.' },
      { token: 'PARTITION BY depNum', meaning: 'Reset thứ hạng cho từng phòng ban riêng biệt.' },
      { token: 'ORDER BY salary DESC', meaning: 'Xếp lương từ cao xuống thấp.' },
    ],
    common_mistakes: [
      'Lọc trực tiếp ROW_NUMBER() = 1 trong WHERE (phải bọc trong CTE hoặc subquery rồi mới lọc).',
    ],
    real_world_example: 'Tìm nhân viên có lương cao nhất (hoặc Top 2) ở MỖI phòng ban.',
  },
  {
    topic_slug: 'window-functions',
    day_number: 15,
    slot_number: 2,
    title: 'SUM/AVG OVER và phân tích so sánh',
    theory_md: `Ngoài xếp hạng, ta có thể dùng \`AVG(salary) OVER (PARTITION BY depNum)\` để hiển thị đồng thời **lương cá nhân** và **lương trung bình phòng ban** trên cùng một dòng — từ đó tính ngay độ chênh lệch.`,
    syntax_sql: `SELECT empName, depNum, salary,\n  ROUND(AVG(salary) OVER (PARTITION BY depNum), 2) AS LuongTB_Phong\nFROM tblEmployee;`,
    example_sql: `SELECT empName, depNum, salary,\n  ROUND(salary - AVG(salary) OVER (PARTITION BY depNum), 2) AS ChenhLech\nFROM tblEmployee;`,
    component_breakdown: [
      { token: 'AVG(salary) OVER (PARTITION BY depNum)', meaning: 'Tính TB lương phòng ban nhưng vẫn giữ nguyên chi tiết từng nhân viên.' },
    ],
    common_mistakes: [
      'Nhầm lẫn khi thêm ORDER BY vào SUM(...) OVER(...) sẽ biến nó thành tổng lũy kế (running total).',
    ],
    real_world_example: 'Dashboard lương hiển thị từng nhân viên cao hay thấp hơn mức trung bình phòng ban bao nhiêu.',
  },

  // DAY 16
  {
    topic_slug: 'index',
    day_number: 16,
    slot_number: 1,
    title: 'Index là gì và cách tăng tốc truy vấn',
    theory_md: `**Index (Chỉ mục)** giống như mục lục của một cuốn sách. Không có Index, CSDL phải đọc tuần tự từng dòng (**Full Table Scan** - O(N)). Có B-Tree Index, CSDL tìm thẳng đến vị trí dòng cần đọc với độ phức tạp **O(log N)**.\n\nTuy nhiên, Index làm tốn thêm dung lượng lưu trữ và làm chậm thao tác \`INSERT/UPDATE/DELETE\` vì phải cập nhật lại mục lục.`,
    syntax_sql: `CREATE INDEX idx_employee_depnum\nON tblEmployee(depNum);`,
    example_sql: `-- Xem kế hoạch thực thi để kiểm tra xem truy vấn có dùng Index không\nEXPLAIN QUERY PLAN\nSELECT * FROM tblEmployee WHERE depNum = 2;`,
    component_breakdown: [
      { token: 'CREATE INDEX', meaning: 'Tạo cấu trúc chỉ mục B-Tree trên một hoặc nhiều cột.' },
      { token: 'ON tblEmployee(depNum)', meaning: 'Tăng tốc các phép WHERE/JOIN/ORDER BY theo depNum.' },
    ],
    common_mistakes: [
      'Đánh Index tràn lan trên mọi cột của bảng gây chậm ghi dữ liệu.',
      'Dùng hàm lên cột có Index (ví dụ WHERE YEAR(empBirthdate) = 1990) làm vô hiệu hóa Index.',
    ],
    real_world_example: 'Tối ưu bảng đơn hàng 50 triệu dòng: tạo index trên `customer_id` và `created_at` giảm thời gian truy vấn từ 8 giây xuống 5ms.',
  },
  {
    topic_slug: 'index',
    day_number: 16,
    slot_number: 2,
    title: 'Chiến lược chọn cột đánh Index (Composite Index)',
    theory_md: `Với **Composite Index** trên \`(col_a, col_b)\`, CSDL áp dụng **quy tắc tiền tố bên trái (Leftmost Prefix)**: Index được dùng hiệu quả khi truy vấn lọc theo \`col_a\`, hoặc cả \`col_a\` và \`col_b\`, nhưng kém hiệu quả nếu chỉ lọc \`col_b\`.\n\nNên ưu tiên đánh Index trên cột có độ phân biệt cao (như email, mã nhân viên, khóa ngoại).`,
    syntax_sql: `CREATE INDEX idx_emp_dep_salary\nON tblEmployee(depNum, salary);`,
    example_sql: `-- Tận dụng được idx_emp_dep_salary:\nSELECT empName, salary FROM tblEmployee\nWHERE depNum = 2 AND salary > 20000;`,
    component_breakdown: [
      { token: '(depNum, salary)', meaning: 'Sắp xếp trước theo depNum, rồi trong cùng depNum sắp theo salary.' },
    ],
    common_mistakes: [
      'Đánh Index trên cột ít giá trị khác nhau (như giới tính chỉ có Nam/Nữ).',
      'Dùng LIKE \'%abc\' (ký tự % ở đầu) khiến B-Tree Index không thể tận dụng.',
    ],
    real_world_example: 'Tối ưu màn hình lọc nhân viên theo phòng ban và khoảng lương trên hệ thống HRM.',
  },

  // DAY 17
  {
    topic_slug: 'transactions',
    day_number: 17,
    slot_number: 1,
    title: 'Transaction và tính chất ACID',
    theory_md: `**Transaction (Giao dịch)** nhóm nhiều thao tác ghi dữ liệu thành một đơn vị nguyên tử: **thành công tất cả hoặc hủy bỏ tất cả**.\n\n4 tính chất **ACID**:\n- **A (Atomicity)**: Nguyên tử — không có trạng thái làm dở dang.\n- **C (Consistency)**: Nhất quán — dữ liệu luôn đúng ràng buộc.\n- **I (Isolation)**: Cô lập — các giao dịch song song không làm hỏng nhau.\n- **D (Durability)**: Bền vững — đã COMMIT thì không mất khi sập nguồn.`,
    syntax_sql: `BEGIN TRANSACTION;\n  UPDATE Accounts SET balance = balance - 100 WHERE id = 1;\n  UPDATE Accounts SET balance = balance + 100 WHERE id = 2;\nCOMMIT;`,
    example_sql: `-- Ví dụ chuyển tiền: trừ A và cộng B phải luôn đi cùng nhau\nBEGIN TRANSACTION;\n-- ... kiểm tra số dư ...\n-- Nếu lỗi: ROLLBACK;\n-- Nếu hợp lệ: COMMIT;`,
    component_breakdown: [
      { token: 'BEGIN TRANSACTION', meaning: 'Bắt đầu một giao dịch mới.' },
      { token: 'COMMIT', meaning: 'Xác nhận lưu vĩnh viễn toàn bộ thay đổi.' },
      { token: 'ROLLBACK', meaning: 'Hoàn tác toàn bộ thay đổi về trạng thái trước giao dịch.' },
    ],
    common_mistakes: [
      'Chuyển tiền bằng 2 lệnh UPDATE rời rạc không bọc transaction -> lỗi giữa chừng gây mất tiền.',
      'Giữ transaction mở quá lâu gây khóa bảng (lock/deadlock).',
    ],
    real_world_example: 'Đặt hàng thương mại điện tử: tạo đơn hàng, trừ tồn kho và ghi nhận thanh toán trong cùng một Transaction.',
  },
  {
    topic_slug: 'transactions',
    day_number: 17,
    slot_number: 2,
    title: 'COMMIT, ROLLBACK và mức cô lập',
    theory_md: `Khi nhiều người dùng cập nhật đồng thời, có thể xảy ra các vấn đề như **Dirty Read** (đọc dữ liệu chưa commit), **Non-repeatable Read**, **Phantom Read**. CSDL xử lý bằng các mức cô lập (Isolation Levels): \`READ UNCOMMITTED\`, \`READ COMMITTED\`, \`REPEATABLE READ\`, \`SERIALIZABLE\`.`,
    syntax_sql: `-- Khi phát hiện điều kiện sai, gọi ROLLBACK để hủy an toàn\nBEGIN TRANSACTION;\n  DELETE FROM tblWorksOn WHERE empSSN = 'E021';\nROLLBACK; -- Dữ liệu được khôi phục nguyên vẹn`,
    example_sql: `-- Nguyên tắc: Mức cô lập càng cao -> càng an toàn nhưng càng chậm`,
    component_breakdown: [
      { token: 'SERIALIZABLE', meaning: 'Mức cô lập cao nhất, tránh mọi lỗi đọc sai nhưng giảm khả năng xử lý đồng thời.' },
    ],
    common_mistakes: [
      'Quên gọi COMMIT hoặc ROLLBACK khi xảy ra exception trong code backend.',
    ],
    real_world_example: 'Ngăn chặn tình trạng bán vượt tồn kho (overselling) khi 100 người bấm mua chiếc điện thoại cuối cùng.',
  },

  // DAY 18
  {
    topic_slug: 'database-design',
    day_number: 18,
    slot_number: 1,
    title: 'Chuẩn hóa dữ liệu (1NF, 2NF, 3NF)',
    theory_md: `Chuẩn hóa giúp loại bỏ **dữ liệu dư thừa** và tránh **bất thường khi Thêm/Sửa/Xóa**:\n- **1NF**: Mỗi ô chỉ chứa 1 giá trị nguyên tử (không nhét danh sách cách nhau dấu phẩy).\n- **2NF**: Đạt 1NF và mọi cột không phải khóa phụ thuộc vào **toàn bộ** khóa chính.\n- **3NF**: Đạt 2NF và không có phụ thuộc bắc cầu (cột thường không phụ thuộc cột thường khác).`,
    syntax_sql: `-- Sai (vi phạm 1NF): empProjects = 'ERP, AI, CRM'\n-- Đúng (tách bảng trung gian): tblWorksOn(empSSN, proNum, workHours)`,
    example_sql: `SELECT e.empName, d.depName\nFROM tblEmployee e\nINNER JOIN tblDepartment d ON e.depNum = d.depNum;`,
    component_breakdown: [
      { token: 'tblWorksOn', meaning: 'Tách quan hệ nhiều-nhiều thành bảng riêng để đạt chuẩn 1NF-3NF.' },
    ],
    common_mistakes: [
      'Lưu cả tên phòng ban lặp lại trong tblEmployee thay vì chỉ lưu depNum.',
      'Nhét nhiều mã dự án vào 1 cột chuỗi gây khó lọc và không thể đánh index.',
    ],
    real_world_example: 'Khi đổi tên phòng ban từ "Phòng IT" thành "Phòng Kỹ thuật", nhờ chuẩn 3NF bạn chỉ cần sửa đúng 1 dòng ở tblDepartment.',
  },
  {
    topic_slug: 'database-design',
    day_number: 18,
    slot_number: 2,
    title: 'Khóa chính, khóa ngoại và quan hệ 1-N, N-N',
    theory_md: `Ba mối quan hệ phổ biến nhất trong thiết kế ERD:\n- **1-1**: Tách thông tin nhạy cảm hoặc ít dùng sang bảng phụ.\n- **1-N**: Đặt khóa ngoại ở bảng phía **N** (ví dụ: 1 phòng ban có N nhân viên -> \`depNum\` nằm trong \`tblEmployee\`).\n- **N-N**: Tạo **bảng trung gian** chứa 2 khóa ngoại (ví dụ: \`tblWorksOn\` nối \`tblEmployee\` và \`tblProject\`).`,
    syntax_sql: `CREATE TABLE tblWorksOn (\n  empSSN TEXT NOT NULL REFERENCES tblEmployee(empSSN),\n  proNum INTEGER NOT NULL REFERENCES tblProject(proNum),\n  workHours REAL NOT NULL,\n  PRIMARY KEY (empSSN, proNum)\n);`,
    example_sql: `-- Đảm bảo tính toàn vẹn tham chiếu bằng FOREIGN KEY`,
    component_breakdown: [
      { token: 'PRIMARY KEY (empSSN, proNum)', meaning: 'Khóa chính tổ hợp ngăn 1 nhân viên bị gán trùng 2 lần vào cùng 1 dự án.' },
      { token: 'REFERENCES ...', meaning: 'Ràng buộc khóa ngoại đảm bảo dữ liệu luôn tồn tại ở bảng gốc.' },
    ],
    common_mistakes: [
      'Đặt khóa ngoại ở sai phía trong quan hệ 1-N.',
      'Quên tạo bảng trung gian cho quan hệ N-N.',
    ],
    real_world_example: 'Thiết kế hệ thống khóa học: 1 sinh viên học N môn, 1 môn có N sinh viên -> bảng Enrollments.',
  },
];
