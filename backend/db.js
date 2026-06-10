import sqlite3 from 'sqlite3';
import { dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const dbPath = `${__dirname}/epms.db`;
const sqlite = sqlite3.verbose();
const db = new sqlite.Database(dbPath);

export const run = (sql, params = []) => new Promise((resolve, reject) => {
  db.run(sql, params, function (err) {
    if (err) return reject(err);
    resolve({ lastID: this.lastID, changes: this.changes });
  });
});

export const get = (sql, params = []) => new Promise((resolve, reject) => {
  db.get(sql, params, (err, row) => {
    if (err) return reject(err);
    resolve(row);
  });
});

export const all = (sql, params = []) => new Promise((resolve, reject) => {
  db.all(sql, params, (err, rows) => {
    if (err) return reject(err);
    resolve(rows);
  });
});

export async function initDb() {
  await run(`CREATE TABLE IF NOT EXISTS Users (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    UserName TEXT UNIQUE,
    Password TEXT
  )`);

  await run(`CREATE TABLE IF NOT EXISTS Department (
    DepartementCode TEXT PRIMARY KEY,
    DepartementName TEXT,
    GrossSalary INTEGER,
    Deductions INTEGER
  )`);

  await run(`CREATE TABLE IF NOT EXISTS Employee (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    EmpFirstName TEXT,
    EmpLastName TEXT,
    Position TEXT,
    Address TEXT,
    Telephone TEXT,
    Gender TEXT,
    hiredDate TEXT,
    DepartementCode TEXT,
    FOREIGN KEY (DepartementCode) REFERENCES Department(DepartementCode)
  )`);

  await run(`CREATE TABLE IF NOT EXISTS Salary (
    ID INTEGER PRIMARY KEY AUTOINCREMENT,
    EmployeeID INTEGER,
    GrossSalary INTEGER,
    Deductions INTEGER,
    NetSalary INTEGER,
    PayDate TEXT,
    FOREIGN KEY (EmployeeID) REFERENCES Employee(ID)
  )`);

  const admin = await get('SELECT * FROM Users WHERE UserName = ?', ['admin']);
  if (!admin) {
    await run('INSERT INTO Users (UserName, Password) VALUES (?, ?)', ['admin', 'admin']);
  }

  const departments = [
    { code: 'MS', name: 'Masonry', gross: 300000, deductions: 20000 },
    { code: 'SS', name: 'Sales', gross: 200000, deductions: 5000 },
    { code: 'MC', name: 'Procurement', gross: 450000, deductions: 40000 },
    { code: 'AN', name: 'Administration', gross: 600000, deductions: 70000 }
  ];

  for (const dept of departments) {
    const existing = await get('SELECT * FROM Department WHERE DepartementCode = ?', [dept.code]);
    if (!existing) {
      await run(
        'INSERT INTO Department (DepartementCode, DepartementName, GrossSalary, Deductions) VALUES (?, ?, ?, ?)',
        [dept.code, dept.name, dept.gross, dept.deductions]
      );
    }
  }
}

export default db;
