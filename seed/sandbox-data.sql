-- Company database sample data (Vietnamese context)
-- Carefully crafted so all 100+ SQL exercises return meaningful non-empty results.

-- 1. Departments (5 departments)
INSERT INTO tblDepartment (depNum, depName, mgrSSN, mgrAssDate) VALUES
  (1, 'Phòng Hành chính Nhân sự', 'E001', '2012-01-15'),
  (2, 'Phòng Kỹ thuật Phần mềm', 'E002', '2014-03-20'),
  (3, 'Phòng Tài chính Kế toán', 'E003', '2015-06-10'),
  (4, 'Phòng Kinh doanh Marketing', 'E004', '2016-09-01'),
  (5, 'Phòng Nghiên cứu Phát triển', 'E005', '2018-02-12');

-- 2. Locations (4 locations)
INSERT INTO tblLocation (locNum, locName) VALUES
  (1, 'TP.HCM'),
  (2, 'Hà Nội'),
  (3, 'Đà Nẵng'),
  (4, 'Cần Thơ');

-- 3. Department Locations
INSERT INTO tblDepLoc (depNum, locNum) VALUES
  (1, 1),
  (1, 2),
  (2, 1),
  (2, 3),
  (3, 2),
  (4, 1),
  (4, 4),
  (5, 3);

-- 4. Employees (24 employees)
-- Notes:
-- - Dept 1: 6 employees (> 4)
-- - Dept 2: 5 employees (> 4)
-- - Dept 3: 5 employees (> 4)
-- - Dept 4: 4 employees
-- - Dept 5: 4 employees
-- - NULL supervisors: E001 (Nguyễn Văn Hùng, TP.HCM), E002 (Trần Hoàng Nam, Hà Nội)
-- - Female 'Giang': E010 (Lê Thị Giang)
-- - Female surname 'Vũ' in HCM/HN: E011 (Vũ Thị Mai, TP.HCM), E012 (Vũ Ngọc Lan, HN)
-- - Middle name 'Hồng': E008 (Trần Hồng Anh), E017 (Phạm Hồng Nhung)
-- - Contains 'Hoàng': E002, E007, E019
-- - Birth month = 2: E006, E014
-- - Birth year <= 1965: E001 (1964)
-- - Age > 40 & tenure < 10 & salary > 10000 & male supervisor: E015, E016, E020
INSERT INTO tblEmployee (empSSN, empName, empSex, salary, empBirthdate, address, empStartDate, supervisorSSN, depNum) VALUES
  ('E001', 'Nguyễn Văn Hùng', 'Nam', 45000, '1964-05-12', '123 Lê Lợi, Quận 1, TP.HCM', '2005-01-10', NULL, 1),
  ('E002', 'Trần Hoàng Nam', 'Nam', 42000, '1972-08-20', '45 Cầu Giấy, Hà Nội', '2008-03-15', NULL, 2),
  ('E003', 'Lê Thị Thu Hà', 'Nữ', 36000, '1975-11-05', '78 Nguyễn Huệ, Quận 1, TP.HCM', '2010-05-22', 'E001', 3),
  ('E004', 'Phạm Quốc Bảo', 'Nam', 34000, '1978-07-18', '12 Hải Châu, Đà Nẵng', '2011-07-01', 'E001', 4),
  ('E005', 'Đỗ Minh Tuấn', 'Nam', 38000, '1980-03-25', '89 Ba Đình, Hà Nội', '2012-09-10', 'E002', 5),
  ('E006', 'Nguyễn Thị Lan', 'Nữ', 18000, '1985-02-14', '210 Cách Mạng Tháng 8, Quận 3, TP.HCM', '2014-01-05', 'E001', 1),
  ('E007', 'Hoàng Văn Dũng', 'Nam', 28000, '1988-06-30', '56 Hai Bà Trưng, Hà Nội', '2015-04-12', 'E002', 2),
  ('E008', 'Trần Hồng Anh', 'Nữ', 22000, '1990-09-11', '34 Pasteur, Quận 1, TP.HCM', '2016-06-20', 'E003', 3),
  ('E009', 'Bùi Đức Thắng', 'Nam', 15000, '1991-12-03', '17 Nguyễn Văn Linh, Đà Nẵng', '2017-08-15', 'E004', 4),
  ('E010', 'Lê Thị Giang', 'Nữ', 19000, '1993-04-17', '92 Điện Biên Phủ, Bình Thạnh, TP.HCM', '2018-02-01', 'E001', 1),
  ('E011', 'Vũ Thị Mai', 'Nữ', 16500, '1992-10-08', '15 Võ Văn Tần, Quận 3, TP.HCM', '2018-11-12', 'E004', 4),
  ('E012', 'Vũ Ngọc Lan', 'Nữ', 21000, '1994-06-22', '67 Đống Đa, HN', '2019-03-01', 'E003', 3),
  ('E013', 'Đặng Văn Khoa', 'Nam', 31000, '1986-01-19', '104 Trần Hưng Đạo, Quận 5, TP.HCM', '2015-09-01', 'E002', 2),
  ('E014', 'Ngô Thanh Tâm', 'Nữ', 8500, '1996-02-28', '28 Ninh Kiều, Cần Thơ', '2020-05-15', 'E004', 4),
  ('E015', 'Phan Văn Long', 'Nam', 26000, '1981-07-09', '73 Hoàng Diệu, TP.HCM', '2020-03-10', 'E001', 1),
  ('E016', 'Trịnh Thị Hoa', 'Nữ', 24000, '1983-08-22', '52 Kim Mã, Hà Nội', '2021-07-01', 'E002', 2),
  ('E017', 'Phạm Hồng Nhung', 'Nữ', 12000, '1995-05-14', '11 Lý Tự Trọng, Quận 1, TP.HCM', '2021-10-05', 'E003', 3),
  ('E018', 'Lý Quang Huy', 'Nam', 29000, '1989-12-27', '88 Sơn Trà, Đà Nẵng', '2019-06-15', 'E005', 5),
  ('E019', 'Nguyễn Hoàng Minh', 'Nam', 33000, '1984-04-02', '41 Võ Thị Sáu, TP.HCM', '2013-07-20', 'E005', 5),
  ('E020', 'Đinh Thị Hương', 'Nữ', 14500, '1982-11-18', '19 Láng Hạ, Hà Nội', '2022-01-10', 'E001', 1),
  ('E021', 'Hồ Văn Tài', 'Nam', 9500, '1997-03-07', '63 Nguyễn Trãi, TP.HCM', '2022-09-01', 'E002', 2),
  ('E022', 'Võ Thị Yến', 'Nữ', 2800, '1999-08-12', '5 Bến Ninh Kiều, Cần Thơ', '2023-04-15', 'E003', 3),
  ('E023', 'Chu Anh Đức', 'Nam', 27000, '1990-01-30', '39 Phan Xích Long, TP.HCM', '2020-11-01', 'E005', 5),
  ('E024', 'Dương Thảo Vy', 'Nữ', 11000, '1998-06-05', '128 Nguyễn Thị Minh Khai, TP.HCM', '2023-08-01', 'E001', 1);

-- 5. Projects (8 projects; Project 8 has 0 employees for LEFT JOIN testing)
INSERT INTO tblProject (proNum, proName, locNum, depNum) VALUES
  (1, 'Hệ thống ERP nội bộ', 1, 2),
  (2, 'Cổng thông tin khách hàng', 1, 2),
  (3, 'Chuyển đổi số nhân sự', 1, 1),
  (4, 'Tự động hóa báo cáo tài chính', 2, 3),
  (5, 'Chiến dịch Marketing 2026', 1, 4),
  (6, 'Nền tảng AI chăm sóc khách hàng', 3, 5),
  (7, 'Ứng dụng quản lý kho bãi', 3, 2),
  (8, 'Dự án mở rộng thị trường Cần Thơ', 4, 4);

-- 6. WorksOn (E021, E022, E024 intentionally have NO projects for NOT IN / LEFT JOIN testing)
INSERT INTO tblWorksOn (empSSN, proNum, workHours) VALUES
  ('E001', 3, 15.0),
  ('E002', 1, 20.0),
  ('E002', 2, 10.0),
  ('E003', 4, 25.0),
  ('E004', 5, 22.0),
  ('E005', 6, 30.0),
  ('E006', 3, 32.0),
  ('E007', 1, 35.0),
  ('E007', 7, 12.0),
  ('E008', 4, 28.0),
  ('E009', 5, 30.0),
  ('E010', 3, 20.0),
  ('E011', 5, 18.0),
  ('E012', 4, 24.0),
  ('E013', 1, 25.0),
  ('E013', 2, 15.0),
  ('E014', 5, 16.0),
  ('E015', 3, 22.0),
  ('E016', 2, 34.0),
  ('E016', 7, 10.0),
  ('E017', 4, 20.0),
  ('E018', 6, 36.0),
  ('E019', 6, 28.0),
  ('E019', 1, 12.0),
  ('E020', 3, 18.0),
  ('E023', 6, 32.0);

-- 7. Dependents
INSERT INTO tblDependent (empSSN, depName, depSex, depBirthdate, depRelationship) VALUES
  ('E001', 'Nguyễn Thị Bích', 'Nữ', '1967-04-10', 'Vợ'),
  ('E001', 'Nguyễn Minh Khang', 'Nam', '1998-09-15', 'Con trai'),
  ('E002', 'Trần Thị Ngọc', 'Nữ', '1975-03-22', 'Vợ'),
  ('E002', 'Trần Bảo Châu', 'Nữ', '2005-11-08', 'Con gái'),
  ('E002', 'Trần Gia Huy', 'Nam', '2009-02-14', 'Con trai'),
  ('E003', 'Phạm Văn Sơn', 'Nam', '1973-06-30', 'Chồng'),
  ('E004', 'Lê Thị Phương', 'Nữ', '1981-01-12', 'Vợ'),
  ('E005', 'Nguyễn Thu Trang', 'Nữ', '1983-10-25', 'Vợ'),
  ('E006', 'Hoàng Văn Bình', 'Nam', '1984-07-04', 'Chồng'),
  ('E007', 'Đặng Thị Mai', 'Nữ', '1990-05-19', 'Vợ'),
  ('E013', 'Đặng Gia Bảo', 'Nam', '2016-08-01', 'Con trai'),
  ('E015', 'Phan Bảo Ngọc', 'Nữ', '2012-12-12', 'Con gái'),
  ('E019', 'Nguyễn Khánh Linh', 'Nữ', '2015-03-03', 'Con gái');
