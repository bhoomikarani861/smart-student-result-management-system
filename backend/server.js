const express = require('express');
const cors = require('cors');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { z } = require('zod');
require('dotenv').config();

const prisma = new PrismaClient();
const app = express();
const PORT = process.env.PORT || 5005;

// Middleware
app.use(helmet());
app.use(cors());
app.use(express.json());

// Rate Limiting for login
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 5, // Limit each IP to 5 login requests per window
  message: { error: 'Too many login attempts, please try again after 15 minutes' }
});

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
app.post('/api/login', loginLimiter, async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const admin = await prisma.admin.findUnique({ where: { username } });
    if (!admin) return res.status(400).json({ error: 'Invalid credentials' });
    
    const validPass = await bcrypt.compare(password, admin.password);
    if (!validPass) return res.status(400).json({ error: 'Invalid credentials' });
    
    const token = jwt.sign({ id: admin.id, role: 'admin' }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, username: admin.username });
  } catch (err) {
    next(err);
  }
});

// Student Login Route
app.post('/api/student-login', loginLimiter, async (req, res, next) => {
  try {
    const { usn, password } = req.body;
    const student = await prisma.student.findUnique({ where: { usn } });
    if (!student) return res.status(400).json({ error: 'Invalid credentials' });
    
    // Simple text match since we aren't hashing student default passwords in this demo
    if (student.password !== password) return res.status(400).json({ error: 'Invalid credentials' });
    
    const token = jwt.sign({ id: student.id, role: 'student', usn: student.usn }, process.env.JWT_SECRET, { expiresIn: '1d' });
    res.json({ token, name: student.name, usn: student.usn });
  } catch (err) {
    next(err);
  }
});

// Validation Schema
const studentSchema = z.object({
  usn: z.string().min(3),
  name: z.string().min(3),
  semester: z.string(),
  percentage: z.number().min(0).max(100),
  grade: z.string(),
  status: z.string(),
  marks: z.array(z.object({
    subject: z.string(),
    mark: z.number().min(0).max(100),
    grade: z.string()
  })).nonempty()
});

// Students CRUD
app.get('/api/students', authMiddleware, async (req, res, next) => {
  try {
    // Fetch students with their results and marks
    const students = await prisma.student.findMany({ 
      include: { 
        results: {
          include: { marks: true },
          orderBy: { semester: 'asc' }
        }
      },
      orderBy: { createdAt: 'desc' }
    });
    
    // Map data to expected frontend format (flatten the latest result)
    // If frontend needs all results, it can access student.results
    const formattedStudents = students.map(student => {
      // Find latest result by just taking the last one for now, or just send all
      return student;
    });

    res.json(formattedStudents);
  } catch (err) {
    next(err);
  }
});

app.post('/api/students', authMiddleware, async (req, res, next) => {
  try {
    const validatedData = studentSchema.parse(req.body);
    const { usn, name, semester, percentage, grade, status, marks } = validatedData;
    
    // Check if student exists
    let student = await prisma.student.findUnique({ where: { usn } });
    
    if (!student) {
      student = await prisma.student.create({
        data: { usn, name }
      });
    } else if (student.name !== name) {
      // Optionally update name if it changed
      student = await prisma.student.update({
        where: { usn },
        data: { name }
      });
    }

    // Check if result for this semester already exists
    const existingResult = await prisma.result.findUnique({
      where: {
        studentId_semester: {
          studentId: student.id,
          semester
        }
      }
    });

    if (existingResult) {
      return res.status(400).json({ error: `Result for semester ${semester} already exists for this USN.` });
    }

    // Create result and marks
    const result = await prisma.result.create({
      data: {
        semester,
        percentage,
        grade,
        status,
        studentId: student.id,
        marks: { create: marks }
      },
      include: { marks: true }
    });

    res.json({ student, result });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    next(error);
  }
});

app.post('/api/students/bulk', authMiddleware, async (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  try {
    const studentsData = req.body.students; // Array of student objects
    let count = 0;
    
    for (const data of studentsData) {
      // Basic validation
      if (!data.usn || !data.name || !data.semester) continue;
      
      let student = await prisma.student.findUnique({ where: { usn: data.usn } });
      if (!student) {
        student = await prisma.student.create({ data: { usn: data.usn, name: data.name } });
      }

      const existingResult = await prisma.result.findUnique({
        where: { studentId_semester: { studentId: student.id, semester: data.semester.toString() } }
      });

      if (!existingResult) {
        await prisma.result.create({
          data: {
            semester: data.semester.toString(),
            percentage: Number(data.percentage),
            grade: data.grade,
            status: data.status,
            studentId: student.id,
            marks: { create: data.marks || [] }
          }
        });
        count++;
      }
    }
    res.json({ message: `Successfully imported ${count} results.` });
  } catch (err) {
    next(err);
  }
});

app.put('/api/students/:id', authMiddleware, async (req, res, next) => {
  try {
    const validatedData = studentSchema.parse(req.body);
    const { usn, name, semester, percentage, grade, status, marks } = validatedData;
    const studentId = parseInt(req.params.id);

    // Update student basic info
    await prisma.student.update({
      where: { id: studentId },
      data: { usn, name }
    });

    // Find result for this semester
    let result = await prisma.result.findUnique({
      where: {
        studentId_semester: {
          studentId,
          semester
        }
      }
    });

    if (result) {
      // Delete old marks
      await prisma.mark.deleteMany({ where: { resultId: result.id } });
      
      // Update result and recreate marks
      result = await prisma.result.update({
        where: { id: result.id },
        data: {
          percentage, grade, status,
          marks: { create: marks }
        },
        include: { marks: true }
      });
    } else {
      // Create new result if changing semester
      result = await prisma.result.create({
        data: {
          semester, percentage, grade, status, studentId,
          marks: { create: marks }
        },
        include: { marks: true }
      });
    }

    res.json({ message: 'Student updated successfully' });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: error.errors });
    }
    next(error);
  }
});

app.delete('/api/students/:id', authMiddleware, async (req, res, next) => {
  try {
    await prisma.student.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ message: 'Student deleted' });
  } catch (error) {
    next(error);
  }
});

// Admin Password Update
app.post('/api/admin/password', authMiddleware, async (req, res, next) => {
  if (req.user.role !== 'admin') return res.status(403).json({ error: 'Forbidden' });
  try {
    const { oldPassword, newPassword } = req.body;
    const admin = await prisma.admin.findUnique({ where: { id: req.user.id } });
    
    const validPass = await bcrypt.compare(oldPassword, admin.password);
    if (!validPass) return res.status(400).json({ error: 'Incorrect old password.' });
    
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    await prisma.admin.update({
      where: { id: admin.id },
      data: { password: hashedPassword }
    });
    
    res.json({ message: 'Password updated successfully' });
  } catch (err) {
    next(err);
  }
});

// Root Route
app.get('/', (req, res) => {
  res.send('Backend API is running! Please access the frontend at http://localhost:5173');
});

// Centralized Error Handling Middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Something went wrong!', details: err.message });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
