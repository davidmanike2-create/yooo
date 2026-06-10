import express from 'express';
import { all } from '../db.js';

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const departments = await all('SELECT DepartementCode, DepartementName, GrossSalary, Deductions FROM Department ORDER BY DepartementCode');
    res.json(departments);
  } catch (error) {
    res.status(500).json({ message: 'Could not fetch departments' });
  }
});

export default router;
