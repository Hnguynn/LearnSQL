PRAGMA foreign_keys = ON;

CREATE TABLE tblDepartment (
  depNum INTEGER PRIMARY KEY,
  depName TEXT NOT NULL,
  mgrSSN TEXT,
  mgrAssDate TEXT
);

CREATE TABLE tblEmployee (
  empSSN TEXT PRIMARY KEY,
  empName TEXT NOT NULL,
  empSex TEXT NOT NULL,
  salary REAL NOT NULL,
  empBirthdate TEXT NOT NULL,
  address TEXT NOT NULL,
  empStartDate TEXT NOT NULL,
  supervisorSSN TEXT REFERENCES tblEmployee(empSSN),
  depNum INTEGER NOT NULL REFERENCES tblDepartment(depNum)
);

CREATE TABLE tblLocation (
  locNum INTEGER PRIMARY KEY,
  locName TEXT NOT NULL
);

CREATE TABLE tblDepLoc (
  depNum INTEGER NOT NULL REFERENCES tblDepartment(depNum),
  locNum INTEGER NOT NULL REFERENCES tblLocation(locNum),
  PRIMARY KEY (depNum, locNum)
);

CREATE TABLE tblProject (
  proNum INTEGER PRIMARY KEY,
  proName TEXT NOT NULL,
  locNum INTEGER NOT NULL REFERENCES tblLocation(locNum),
  depNum INTEGER NOT NULL REFERENCES tblDepartment(depNum)
);

CREATE TABLE tblWorksOn (
  empSSN TEXT NOT NULL REFERENCES tblEmployee(empSSN),
  proNum INTEGER NOT NULL REFERENCES tblProject(proNum),
  workHours REAL NOT NULL,
  PRIMARY KEY (empSSN, proNum)
);

CREATE TABLE tblDependent (
  empSSN TEXT NOT NULL REFERENCES tblEmployee(empSSN),
  depName TEXT NOT NULL,
  depSex TEXT NOT NULL,
  depBirthdate TEXT NOT NULL,
  depRelationship TEXT NOT NULL,
  PRIMARY KEY (empSSN, depName)
);
