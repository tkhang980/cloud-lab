const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const Student = require('./model/Student');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

// Câu 22: Tạo API GET /api/hello
app.get('/api/hello', (req, res) => {
  res.json({ message: 'Backend dang hoat dong!' });
});

app.get('/api/students', async (req, res) => {
  try {
    const students = await Student.find().sort({ createdAt: -1 });
    res.json(students);
  } catch (error) {
    const status = mongoose.connection.readyState === 1 ? 500 : 503;
    const message = status === 503
      ? 'MongoDB chua ket noi. Hay kiem tra MONGODB_URI.'
      : 'Khong the lay danh sach sinh vien';
    res.status(status).json({ message });
  }
});

app.post('/api/students', async (req, res) => {
  try {
    const newStudent = await Student.create(req.body);
    res.status(201).json(newStudent);
  } catch (error) {
    const status = mongoose.connection.readyState === 1 ? 400 : 503;
    const message = status === 503
      ? 'MongoDB chua ket noi. Hay kiem tra MONGODB_URI.'
      : 'Du lieu sinh vien khong hop le';
    res.status(status).json({ message });
  }
});

app.put('/api/students/:id', async (req, res) => {
  try {
    const updatedStudent = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      { returnDocument: 'after', runValidators: true }
    );
    if (!updatedStudent) {
      return res.status(404).json({ message: 'Khong tim thay sinh vien' });
    }
    res.json(updatedStudent);
  } catch (error) {
    res.status(400).json({ message: 'Khong the cap nhat sinh vien' });
  }
});

app.delete('/api/students/:id', async (req, res) => {
  try {
    const deletedStudent = await Student.findByIdAndDelete(req.params.id);
    if (!deletedStudent) {
      return res.status(404).json({ message: 'Khong tim thay sinh vien' });
    }
    res.json({ message: 'Xoa sinh vien thanh cong' });
  } catch (error) {
    res.status(400).json({ message: 'Khong the xoa sinh vien' });
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch((error) => console.error('MongoDB connection failed:', error.message));