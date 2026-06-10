import express from 'express';
import { all, get, run } from '../db.js';

const router = express.Router();

const buildEmployeeSelect = `
  SELECT
    e.ID,
    e.EmpFirstName,
    e.EmpLastName,
    e.Position,
    e.Address,
    e.Telephone,
    e.Gender,
    e.hiredDate,
    e.DepartementCode,
    d.DepartementName,
    s.GrossSalary,
    s.Deductions,
    s.NetSalary,
    s.PayDate
  FROM Employee e
  JOIN Department d ON e.DepartementCode = d.DepartementCode
  LEFT JOIN Salary s ON s.EmployeeID = e.ID
`;

async function getDepartmentData(code) {
  return get('SELECT * FROM Department WHERE DepartementCode = ?', [code]);
}

function currentPayDate() {
  return new Date().toISOString().slice(0, 10);
}

router.get('/', async (req, res) => {
  const search = req.query.search || '';
  try {
    const params = [];
    let sql = buildEmployeeSelect;
    if (search) {
      sql += ` WHERE e.EmpFirstName LIKE ? OR e.EmpLastName LIKE ? OR e.Position LIKE ? OR d.DepartementName LIKE ? `;
      const wildcard = `%${search}%`;
      params.push(wildcard, wildcard, wildcard, wildcard);
    }
    sql += ' ORDER BY e.ID DESC';
    const employees = await all(sql, params);
    res.json(employees);
  } catch (error) {
    res.status(500).json({ message: 'Could not load employees' });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const employee = await get(buildEmployeeSelect + ' WHERE e.ID = ?', [req.params.id]);
    if (!employee) return res.status(404).json({ message: 'Employee not found' });
    res.json(employee);
  } catch (error) {
    res.status(500).json({ message: 'Failed to fetch employee' });
  }
});

router.post('/', async (req, res) => {
  const { EmpFirstName, EmpLastName, Position, Address, Telephone, Gender, hiredDate, DepartementCode } = req.body;
  if (!EmpFirstName || !EmpLastName || !Position || !DepartementCode) {
    return res.status(400).json({ message: 'Missing required employee fields' });
  }

  try {
    const dept = await getDepartmentData(DepartementCode);
    if (!dept) return res.status(400).json({ message: 'Invalid department selected' });

    const employeeResult = await run(
      'INSERT INTO Employee (EmpFirstName, EmpLastName, Position, Address, Telephone, Gender, hiredDate, DepartementCode) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [EmpFirstName, EmpLastName, Position, Address, Telephone, Gender, hiredDate, DepartementCode]
    );

    const netSalary = dept.GrossSalary - dept.Deductions;
    await run(
      'INSERT INTO Salary (EmployeeID, GrossSalary, Deductions, NetSalary, PayDate) VALUES (?, ?, ?, ?, ?)',
      [employeeResult.lastID, dept.GrossSalary, dept.Deductions, netSalary, currentPayDate()]
    );

    const createdEmployee = await get(buildEmployeeSelect + ' WHERE e.ID = ?', [employeeResult.lastID]);
    res.status(201).json(createdEmployee);
  } catch (error) {
    res.status(500).json({ message: 'Could not create employee' });
  }
});

router.put('/:id', async (req, res) => {
  const { EmpFirstName, EmpLastName, Position, Address, Telephone, Gender, hiredDate, DepartementCode } = req.body;
  if (!EmpFirstName || !EmpLastName || !Position || !DepartementCode) {
    return res.status(400).json({ message: 'Missing required employee fields' });
  }

  try {
    const existing = await get('SELECT * FROM Employee WHERE ID = ?', [req.params.id]);
    if (!existing) return res.status(404).json({ message: 'Employee not found' });

    const dept = await getDepartmentData(DepartementCode);
    if (!dept) return res.status(400).json({ message: 'Invalid department selected' });

    await run(
      'UPDATE Employee SET EmpFirstName = ?, EmpLastName = ?, Position = ?, Address = ?, Telephone = ?, Gender = ?, hiredDate = ?, DepartementCode = ? WHERE ID = ?',
      [EmpFirstName, EmpLastName, Position, Address, Telephone, Gender, hiredDate, DepartementCode, req.params.id]
    );

    const netSalary = dept.GrossSalary - dept.Deductions;
    const salaryRow = await get('SELECT * FROM Salary WHERE EmployeeID = ?', [req.params.id]);
    if (salaryRow) {
      await run(
        'UPDATE Salary SET GrossSalary = ?, Deductions = ?, NetSalary = ?, PayDate = ? WHERE EmployeeID = ?',
        [dept.GrossSalary, dept.Deductions, netSalary, currentPayDate(), req.params.id]
      );
    } else {
      await run(
        'INSERT INTO Salary (EmployeeID, GrossSalary, Deductions, NetSalary, PayDate) VALUES (?, ?, ?, ?, ?)',
        [req.params.id, dept.GrossSalary, dept.Deductions, netSalary, currentPayDate()]
      );
    }

    const updatedEmployee = await get(buildEmployeeSelect + ' WHERE e.ID = ?', [req.params.id]);
    res.json(updatedEmployee);
  } catch (error) {
    res.status(500).json({ message: 'Could not update employee' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await run('DELETE FROM Salary WHERE EmployeeID = ?', [req.params.id]);
    const result = await run('DELETE FROM Employee WHERE ID = ?', [req.params.id]);
    if (!result.changes) return res.status(404).json({ message: 'Employee not found' });
    res.json({ message: 'Employee deleted' });
  } catch (error) {
    res.status(500).json({ message: 'Failed to delete employee' });
  }
});

export default router;
