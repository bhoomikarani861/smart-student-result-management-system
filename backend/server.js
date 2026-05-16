const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 5005;

app.use(cors());
app.use(express.json());

// Auth Middleware
const authMiddleware = (req, res, next) => {
  const authHeader = req.header('Authorization');
  if (!authHeader) return res.status(401).json({ error: 'Access denied. No token provided.' });
  
  const token = authHeader.replace('Bearer ', '');
  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET);
    req.user = verified;
    next();
  } catch (err) {
    res.status(400).json({ error: 'Invalid token.' });
  }
};

// Seed initial admin
const seedAdmin = async () => {
  try {
    const adminExists = await prisma.admin.findUnique({ where: { username: 'admin' } });
    if (!adminExists) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await prisma.admin.create({
        data: { username: 'admin', password: hashedPassword }
      });
      console.log('Admin seeded: admin / admin123');
    }
  } catch (err) {
    console.error('Database not initialized or Prisma error:', err.message);
  }
};
seedAdmin();

// Login Route
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    const admin = await prisma.admin.findUnique({ where: { username } });
    if (!admin) return res.status(400).json({ error: 'Invalid credentials' });
    
    const validPass = await bcrypt.compare(password, admin.password);
    if (!validPass) return res.status(400).json({ error: 'Invalid credentials' });
    
    const token = jwt.sign({ id: admin.id }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, username: admin.username });
  } catch (err) {
    res.status(500).json({ error: 'Server error' });
  }
});

// Students CRUD
app.get('/api/students', authMiddleware, async (req, res) => {
  try {
    const students = await prisma.student.findMany({ include: { marks: true } });
    res.json(students);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

app.post('/api/students', authMiddleware, async (req, res) => {
  const { usn, name, semester, percentage, grade, status, marks } = req.body;
  try {
    const student = await prisma.student.create({
      data: {
        usn, name, semester, percentage, grade, status,
        marks: { create: marks }
      },
      include: { marks: true }
    });
    res.json(student);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: 'Failed to create student. USN might already exist.' });
  }
});

app.put('/api/students/:id', authMiddleware, async (req, res) => {
  const { usn, name, semester, percentage, grade, status, marks } = req.body;
  const id = parseInt(req.params.id);
  try {
    // Delete old marks
    await prisma.mark.deleteMany({ where: { studentId: id } });
    
    // Update student and recreate marks
    const student = await prisma.student.update({
      where: { id },
      data: {
        usn, name, semester, percentage, grade, status,
        marks: { create: marks }
      },
      include: { marks: true }
    });
    res.json(student);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: 'Failed to update student' });
  }
});

app.delete('/api/students/:id', authMiddleware, async (req, res) => {
  try {
    await prisma.student.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Student deleted' });
  } catch (error) {
    res.status(400).json({ error: 'Failed to delete student' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
