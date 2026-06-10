import express from 'express';
import jwt from 'jsonwebtoken';
import { get } from '../db.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'epms-secret-key';
const TOKEN_EXPIRY = '8h';

router.post('/login', async (req, res) => {
  const { username, password } = req.body;
  if (!username || !password) {
    return res.status(400).json({ message: 'Username and password are required' });
  }

  try {
    const user = await get('SELECT * FROM Users WHERE UserName = ? AND Password = ?', [username, password]);
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = jwt.sign({ id: user.ID, username: user.UserName }, JWT_SECRET, { expiresIn: TOKEN_EXPIRY });
    res.json({ token });
  } catch (error) {
    res.status(500).json({ message: 'Login failed' });
  }
});

export default router;
