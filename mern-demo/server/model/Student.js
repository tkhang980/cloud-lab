const mongoose = require('mongoose');
const StudentSchema = new mongoose.Schema({
  studentId: { type: String, required: true, trim: true },
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, lowercase: true }
}, { timestamps: true });
module.exports = mongoose.model('Student', StudentSchema);