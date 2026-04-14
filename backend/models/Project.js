const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String },
  location: { type: String, required: true },
  client: { type: String, required: true },
  budget: { type: Number, required: true },
  spent: { type: Number, default: 0 },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  status: {
    type: String,
    enum: ['planning', 'in-progress', 'on-hold', 'completed', 'cancelled'],
    default: 'planning'
  },
  progress: { type: Number, default: 0, min: 0, max: 100 },
  manager: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  workers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Worker' }],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Project', projectSchema);
