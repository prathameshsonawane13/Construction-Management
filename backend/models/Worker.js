const mongoose = require('mongoose');

const workerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, sparse: true },
  phone: { type: String, required: true },
  trade: {
    type: String,
    enum: ['mason', 'carpenter', 'electrician', 'plumber', 'painter', 'welder', 'laborer', 'engineer', 'supervisor', 'other'],
    required: true
  },
  dailyRate: { type: Number, required: true },
  status: { type: String, enum: ['available', 'assigned', 'on-leave'], default: 'available' },
  currentProject: { type: mongoose.Schema.Types.ObjectId, ref: 'Project', default: null },
  joinDate: { type: Date, default: Date.now },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Worker', workerSchema);
