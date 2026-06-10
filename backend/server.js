import express from 'express';
import cors from 'cors';
import { initDb } from './db.js';
import authRouter from './routes/auth.js';
import employeeRouter from './routes/employees.js';
import reportRouter from './routes/report.js';
import departmentRouter from './routes/department.js';
import authMiddleware from './middleware/auth.js';

const app = express();
const PORT = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/', (req, res) => {
  res.json({ message: 'EPMS backend is ready' });
});

app.use('/api/auth', authRouter);
app.use('/api/employees', authMiddleware, employeeRouter);
app.use('/api/report', authMiddleware, reportRouter);
app.use('/api/departments', authMiddleware, departmentRouter);

initDb()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`EPMS backend listening on http://localhost:${PORT}`);
    });
  })
  .catch((error) => {
    console.error('Failed to initialize database', error);
    process.exit(1);
  });
