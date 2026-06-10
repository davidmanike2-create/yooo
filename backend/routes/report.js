import express from 'express';
import { all } from '../db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const records = await all(`
      SELECT
        e.EmpFirstName || ' ' || e.EmpLastName AS EmployeeName,
        e.Position,
        d.DepartementName AS Department,
        s.NetSalary,
        s.PayDate
      FROM Salary s
      JOIN Employee e ON s.EmployeeID = e.ID
      JOIN Department d ON e.DepartementCode = d.DepartementCode
      ORDER BY s.PayDate DESC, EmployeeName
    `);

    const totals = await all(`
      SELECT
        d.DepartementName AS Department,
        SUM(s.NetSalary) AS TotalPaid
      FROM Salary s
      JOIN Employee e ON s.EmployeeID = e.ID
      JOIN Department d ON e.DepartementCode = d.DepartementCode
      GROUP BY d.DepartementName
      ORDER BY d.DepartementName
    `);

    res.json({ records, totals });
  } catch (error) {
    res.status(500).json({ message: 'Could not generate payroll report' });
  }
});

export default router;
